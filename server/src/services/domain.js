import { db } from '../db.js';
import { happyHourInfo } from './happyhour.js';

const nowIso = () => new Date().toISOString();

// ─────────────────────────── Locations ───────────────────────────
export function listLocations() {
  return db.prepare('SELECT * FROM locations ORDER BY city').all().map(serializeLocation);
}
export function getLocation(id) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(id);
  return loc ? serializeLocation(loc) : null;
}
function serializeLocation(loc) {
  return {
    id: loc.id,
    city: loc.city,
    state: loc.state,
    short: loc.short,
    tagline: loc.tagline,
    has_dining: !!loc.has_dining,
    happy_hour: happyHourInfo(loc),
  };
}

// ─────────────────────────── Menu / Happy hour ───────────────────────────
export function getMenu(locationId, category) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!loc) return null;
  const hh = happyHourInfo(loc);
  let rows;
  if (category) {
    rows = db.prepare('SELECT * FROM menu_items WHERE location_id = ? AND category = ? ORDER BY id').all(locationId, category);
  } else {
    rows = db.prepare('SELECT * FROM menu_items WHERE location_id = ? ORDER BY id').all(locationId);
  }
  return { location: serializeLocation(loc), happy_hour: hh, items: rows.map((r) => serializeMenuItem(r, hh)) };
}

function serializeMenuItem(r, hh) {
  const hhNow = hh.active && r.hh_price != null;
  return {
    slug: r.slug,
    category: r.category,
    name: r.name,
    emoji: r.emoji,
    descr: r.descr,
    price: r.price,
    hh_price: r.hh_price,
    hh_now: hhNow,
    price_now: hhNow ? r.hh_price : r.price,
  };
}

export function getHappyHour(locationId) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!loc) return null;
  const hh = happyHourInfo(loc);
  const discounted = db
    .prepare('SELECT * FROM menu_items WHERE location_id = ? AND hh_price IS NOT NULL ORDER BY hh_price')
    .all(locationId)
    .map((r) => ({ slug: r.slug, name: r.name, emoji: r.emoji, price: r.price, hh_price: r.hh_price }));
  return { location_id: locationId, city: loc.city, ...hh, discounted };
}

// ─────────────────────────── Events ───────────────────────────
export function getEvents(locationId, userId) {
  const rows = db.prepare('SELECT * FROM events WHERE location_id = ? ORDER BY id').all(locationId);
  const rsvped = new Set(
    db.prepare(`
      SELECT e.id FROM rsvps r JOIN events e ON e.id = r.event_id
      WHERE r.user_id = ? AND e.location_id = ?
    `).all(userId, locationId).map((x) => x.id)
  );
  return rows.map((e) => ({
    id: e.id,
    slug: e.slug,
    title: e.title,
    day: e.day,
    time: e.time,
    descr: e.descr,
    free: !!e.free,
    rsvped: rsvped.has(e.id),
  }));
}

export function rsvpEvent(userId, eventId) {
  const ev = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!ev) return { ok: false, error: 'Unknown event' };
  const existing = db.prepare('SELECT id FROM rsvps WHERE user_id = ? AND event_id = ?').get(userId, eventId);
  if (existing) {
    db.prepare('DELETE FROM rsvps WHERE id = ?').run(existing.id);
    return { ok: true, rsvped: false, event: ev.title };
  }
  db.prepare('INSERT INTO rsvps (user_id, event_id, created_at) VALUES (?, ?, ?)').run(userId, eventId, nowIso());
  return { ok: true, rsvped: true, event: ev.title };
}

// ─────────────────────────── VIP ───────────────────────────
export function getVipPackages(locationId) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!loc) return null;
  const rows = db.prepare('SELECT * FROM vip_packages WHERE location_id = ? ORDER BY minimum').all(locationId);
  return {
    location_id: locationId,
    city: loc.city,
    // Nashville brands this as "VIP Table Service"
    title: locationId === 'nashville' ? 'VIP Table Service' : 'VIP Bottle Service',
    packages: rows.map((p) => ({
      id: p.slug,
      name: p.name,
      minimum: p.minimum,
      capacity: p.capacity,
      perks: JSON.parse(p.perks_json),
    })),
  };
}

export function requestVip({ userId, locationId, packageId, date, partySize, occasion }) {
  const pkg = db.prepare('SELECT * FROM vip_packages WHERE location_id = ? AND slug = ?').get(locationId, packageId);
  if (!pkg) return { ok: false, error: 'Unknown VIP package for that location' };
  const info = db.prepare(`
    INSERT INTO vip_requests (user_id, location_id, package_id, date, party_size, occasion, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(userId, locationId, packageId, date || null, partySize || null, occasion || null, nowIso());
  return {
    ok: true,
    request_id: info.lastInsertRowid,
    package: pkg.name,
    minimum: pkg.minimum,
    occasion: occasion || null,
    party_size: partySize || null,
    message: 'Our VIP host will text you to confirm & take a deposit.',
  };
}

// ─────────────────────────── Reservations ───────────────────────────
const RES_TIMES = ['6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'];

function slotTaken(locationId, date, time, partySize) {
  // Deterministic pseudo-availability so a couple of slots feel "full".
  const key = `${locationId}|${date}|${time}|${partySize}`;
  let h = 0;
  for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 5 === 0; // ~20% of slots full
}

export function checkAvailability({ locationId, date, time, partySize = 4 }) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!loc) return { ok: false, error: 'Unknown location' };
  if (!loc.has_dining) {
    return {
      ok: true,
      dining: false,
      city: loc.city,
      message: `${loc.city} is VIP table service only and doesn't take dining reservations.`,
    };
  }
  const times = time ? [time] : RES_TIMES;
  const slots = times.map((t) => ({ time: t, available: !slotTaken(locationId, date || 'any', t, partySize) }));
  return {
    ok: true,
    dining: true,
    city: loc.city,
    date: date || null,
    party_size: partySize,
    slots,
    available_times: slots.filter((s) => s.available).map((s) => s.time),
  };
}

export function createReservation({ userId, locationId, date, time, partySize, name, notes }) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!loc) return { ok: false, error: 'Unknown location' };
  if (!loc.has_dining) {
    return { ok: false, error: `${loc.city} doesn't take dining reservations — try VIP table service.` };
  }
  const info = db.prepare(`
    INSERT INTO reservations (user_id, location_id, date, time, party_size, name, notes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, locationId, date, time, partySize, name || null, notes || null, nowIso());
  return {
    ok: true,
    reservation_id: info.lastInsertRowid,
    city: loc.city,
    date,
    time,
    party_size: partySize,
  };
}

export function listReservations(userId) {
  return db.prepare(`
    SELECT r.*, l.city FROM reservations r JOIN locations l ON l.id = r.location_id
    WHERE r.user_id = ? ORDER BY r.id DESC
  `).all(userId).map((r) => ({
    id: r.id,
    location_id: r.location_id,
    city: r.city,
    date: r.date,
    time: r.time,
    party_size: r.party_size,
    status: r.status,
  }));
}

export function cancelReservation({ userId, id }) {
  const res = db.prepare('SELECT * FROM reservations WHERE id = ? AND user_id = ?').get(id, userId);
  if (!res) return { ok: false, error: 'Reservation not found' };
  db.prepare("UPDATE reservations SET status = 'cancelled' WHERE id = ?").run(id);
  return { ok: true, reservation_id: id };
}

// ─────────────────────────── Rewards (no points) ───────────────────────────
export function getRewards(userId) {
  const offers = db.prepare('SELECT * FROM offers ORDER BY id').all();
  const redeemed = new Set(db.prepare('SELECT offer_id FROM redemptions WHERE user_id = ?').all(userId).map((x) => x.offer_id));
  const invites = db.prepare('SELECT * FROM invites ORDER BY id').all();
  const invRsvp = new Set(db.prepare('SELECT invite_id FROM invite_rsvps WHERE user_id = ?').all(userId).map((x) => x.invite_id));
  const user = db.prepare('SELECT email_opt, sms_opt, member_since FROM users WHERE id = ?').get(userId);
  return {
    member_since: user?.member_since || null,
    offers: offers.map((o) => ({ id: o.id, name: o.name, icon: o.icon, detail: o.detail, redeemed: redeemed.has(o.id) })),
    invites: invites.map((iv) => ({ id: iv.id, name: iv.name, icon: iv.icon, when: iv.when_label, detail: iv.detail, rsvped: invRsvp.has(iv.id) })),
    comms: { email: !!user?.email_opt, sms: !!user?.sms_opt },
  };
}

export function redeemOffer(userId, offerId) {
  const offer = db.prepare('SELECT * FROM offers WHERE id = ?').get(offerId);
  if (!offer) return { ok: false, error: 'Unknown offer' };
  db.prepare('INSERT OR IGNORE INTO redemptions (user_id, offer_id, created_at) VALUES (?, ?, ?)').run(userId, offerId, nowIso());
  return { ok: true, offer: offer.name, message: `Saved "${offer.name}" to your wallet — show it at the bar.` };
}

export function rsvpInvite(userId, inviteId) {
  const inv = db.prepare('SELECT * FROM invites WHERE id = ?').get(inviteId);
  if (!inv) return { ok: false, error: 'Unknown invite' };
  const existing = db.prepare('SELECT id FROM invite_rsvps WHERE user_id = ? AND invite_id = ?').get(userId, inviteId);
  if (existing) {
    db.prepare('DELETE FROM invite_rsvps WHERE id = ?').run(existing.id);
    return { ok: true, rsvped: false, invite: inv.name };
  }
  db.prepare('INSERT INTO invite_rsvps (user_id, invite_id, created_at) VALUES (?, ?, ?)').run(userId, inviteId, nowIso());
  return { ok: true, rsvped: true, invite: inv.name };
}

export function updateComms(userId, { email, sms }) {
  const cur = db.prepare('SELECT email_opt, sms_opt FROM users WHERE id = ?').get(userId);
  const emailOpt = email == null ? cur.email_opt : email ? 1 : 0;
  const smsOpt = sms == null ? cur.sms_opt : sms ? 1 : 0;
  db.prepare('UPDATE users SET email_opt = ?, sms_opt = ? WHERE id = ?').run(emailOpt, smsOpt, userId);
  return { ok: true, comms: { email: !!emailOpt, sms: !!smsOpt } };
}

// ─────────────────────────── Private events ───────────────────────────
export function submitPrivateInquiry({ userId, locationId, eventType, date, headcount, budget, contact }) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!loc) return { ok: false, error: 'Unknown location' };
  const info = db.prepare(`
    INSERT INTO private_event_inquiries (user_id, location_id, event_type, date, headcount, budget, contact, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(userId, locationId, eventType, date || null, headcount || null, budget || null, contact || null, nowIso());
  return {
    ok: true,
    inquiry_id: info.lastInsertRowid,
    city: loc.city,
    event_type: eventType,
    message: 'Got it — our events team will follow up to plan the details.',
  };
}
