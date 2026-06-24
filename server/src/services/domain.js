import { db } from '../db.js';
import { happyHourInfo } from './happyhour.js';
import { signPassToken, passCode } from '../qr.js';
import { VIP_CONTENT } from '../data/seed-data.js';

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
    icon: r.icon,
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
    .map((r) => ({ slug: r.slug, name: r.name, icon: r.icon, price: r.price, hh_price: r.hh_price }));
  return { location_id: locationId, city: loc.city, ...hh, discounted };
}

// ─────────────────────────── Events ───────────────────────────
export function getEvents(locationId, userId) {
  const rows = db.prepare('SELECT * FROM events WHERE location_id = ? ORDER BY id').all(locationId);
  const bookings = new Map(
    db.prepare(`
      SELECT b.event_id, b.arrival_time, b.party_size, b.notes, b.status
      FROM event_bookings b JOIN events e ON e.id = b.event_id
      WHERE b.user_id = ? AND e.location_id = ?
    `).all(userId, locationId).map((b) => [b.event_id, b])
  );
  return rows.map((e) => {
    const b = bookings.get(e.id);
    return {
      id: e.id,
      slug: e.slug,
      title: e.title,
      day: e.day,
      time: e.time,
      descr: e.descr,
      free: !!e.free,
      image: e.image || null,
      booking: b
        ? { arrival_time: b.arrival_time, party_size: b.party_size, notes: b.notes || '', status: b.status }
        : null,
    };
  });
}

// Book (or update) table service for an event. Arrival time and guest count are
// required; reservation details are optional. One booking per guest per event.
export function bookTableService(userId, eventId, { arrivalTime, partySize, notes } = {}) {
  const ev = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!ev) return { ok: false, error: 'Unknown event' };

  const arrival = (arrivalTime ?? ev.time ?? '').toString().trim();
  const size = Number(partySize);
  const detail = (notes ?? '').toString().trim() || null;
  if (!arrival) return { ok: false, error: 'Planned arrival time is required' };
  if (!Number.isFinite(size) || size < 1) return { ok: false, error: 'Total guests is required' };

  db.prepare(`
    INSERT INTO event_bookings (user_id, event_id, arrival_time, party_size, notes, status, created_at)
    VALUES (@user_id, @event_id, @arrival_time, @party_size, @notes, 'requested', @created_at)
    ON CONFLICT(user_id, event_id) DO UPDATE SET
      arrival_time = excluded.arrival_time,
      party_size   = excluded.party_size,
      notes        = excluded.notes
  `).run({ user_id: userId, event_id: eventId, arrival_time: arrival, party_size: size, notes: detail, created_at: nowIso() });

  return {
    ok: true,
    booked: true,
    event: ev.title,
    booking: { arrival_time: arrival, party_size: size, notes: detail || '', status: 'requested' },
  };
}

// A single event (any location) with its city — used to stage table-service bookings.
export function getEventById(eventId) {
  const e = db.prepare(`
    SELECT e.*, l.city FROM events e JOIN locations l ON l.id = e.location_id WHERE e.id = ?
  `).get(eventId);
  if (!e) return null;
  return { id: e.id, title: e.title, day: e.day, time: e.time, image: e.image || null, location_id: e.location_id, city: e.city };
}

export function cancelTableBooking(userId, eventId) {
  const ev = db.prepare('SELECT * FROM events WHERE id = ?').get(eventId);
  if (!ev) return { ok: false, error: 'Unknown event' };
  db.prepare('DELETE FROM event_bookings WHERE user_id = ? AND event_id = ?').run(userId, eventId);
  return { ok: true, booked: false, event: ev.title };
}

// ─────────────────────────── VIP ───────────────────────────
// Single bottle-service offering (tables from a $600 minimum) — mirrors the live
// venue page. Content is static (VIP_CONTENT); only the headline/intro vary by city.
export function getVipInfo(locationId) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!loc) return null;
  // Nashville brands this as "VIP Table Service"
  const label = locationId === 'nashville' ? 'VIP Table Service' : 'VIP Bottle Service';
  return {
    location_id: locationId,
    city: loc.city,
    title: label,
    headline: `${loc.city} ${label}`.toUpperCase(),
    intro: `Ready for a night of dancing, drinks, and VIP treatment? When you book Whiskey Row's ${label} in ${loc.city}, you get more than just a table — you get the whole experience. With top-shelf liquor, open dance floors, and live music on the weekends, it's the perfect place to celebrate birthdays, bachelor or bachelorette parties, or any special occasion.`,
    starting_at: VIP_CONTENT.startingAt,
    pricing_note: VIP_CONTENT.pricingNote,
    includes: VIP_CONTENT.includes,
    occasions: VIP_CONTENT.occasions,
    booking: VIP_CONTENT.booking,
    note: VIP_CONTENT.note,
  };
}

export function requestVip({
  userId, locationId, firstName, lastName, email, phone, dob,
  arrivalTime, date, partySize, occasion,
}) {
  const loc = db.prepare('SELECT * FROM locations WHERE id = ?').get(locationId);
  if (!loc) return { ok: false, error: 'Unknown location' };
  const info = db.prepare(`
    INSERT INTO vip_requests
      (user_id, location_id, package_id, first_name, last_name, email, phone, dob, arrival_time, date, party_size, occasion, created_at)
    VALUES (@user_id, @location_id, 'vip_table', @first_name, @last_name, @email, @phone, @dob, @arrival_time, @date, @party_size, @occasion, @created_at)
  `).run({
    user_id: userId,
    location_id: locationId,
    first_name: firstName || null,
    last_name: lastName || null,
    email: email || null,
    phone: phone || null,
    dob: dob || null,
    arrival_time: arrivalTime || null,
    date: date || null,
    party_size: partySize || null,
    occasion: occasion || null,
    created_at: nowIso(),
  });
  return {
    ok: true,
    request_id: info.lastInsertRowid,
    starting_at: VIP_CONTENT.startingAt,
    arrival_time: arrivalTime || null,
    party_size: partySize || null,
    occasion: occasion || null,
    message: 'Our VIP host will be in touch to confirm your booking & take a deposit.',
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
    kind: 'dining',
    title: 'Dining Reservation',
    location_id: r.location_id,
    city: r.city,
    date: r.date,
    time: r.time,
    party_size: r.party_size,
    notes: r.notes || '',
    status: r.status,
    created_at: r.created_at,
    qr_token: signPassToken('reservation', r.id),
    code: passCode('R', r.id),
  }));
}

// The guest's table-service bookings across all events, as QR-ready passes.
export function listTableBookings(userId) {
  return db.prepare(`
    SELECT b.*, e.title, e.day, e.time AS show_time, e.image, e.location_id, l.city
    FROM event_bookings b
    JOIN events e ON e.id = b.event_id
    JOIN locations l ON l.id = e.location_id
    WHERE b.user_id = ? ORDER BY b.id DESC
  `).all(userId).map((b) => ({
    id: b.id,
    kind: 'table',
    event_id: b.event_id,
    title: b.title,
    day: b.day,
    show_time: b.show_time,
    arrival_time: b.arrival_time,
    party_size: b.party_size,
    notes: b.notes || '',
    status: b.status,
    image: b.image || null,
    location_id: b.location_id,
    city: b.city,
    created_at: b.created_at,
    qr_token: signPassToken('booking', b.id),
    code: passCode('T', b.id),
  }));
}

// VIP table requests as QR-ready passes (host confirms — shown as "pending").
export function listVipRequests(userId) {
  return db.prepare(`
    SELECT v.*, l.city FROM vip_requests v JOIN locations l ON l.id = v.location_id
    WHERE v.user_id = ? ORDER BY v.id DESC
  `).all(userId).map((v) => ({
    id: v.id,
    kind: 'vip',
    title: 'VIP Bottle Service',
    location_id: v.location_id,
    city: v.city,
    date: v.date,
    arrival_time: v.arrival_time,
    party_size: v.party_size,
    occasion: v.occasion || '',
    notes: v.occasion || '',
    status: 'pending',
    created_at: v.created_at,
    qr_token: signPassToken('vip', v.id),
    code: passCode('V', v.id),
  }));
}

// Private-event inquiries as QR-ready passes (events team follows up — "pending").
export function listPrivateInquiries(userId) {
  return db.prepare(`
    SELECT p.*, l.city FROM private_event_inquiries p JOIN locations l ON l.id = p.location_id
    WHERE p.user_id = ? ORDER BY p.id DESC
  `).all(userId).map((p) => ({
    id: p.id,
    kind: 'private',
    title: `${p.event_type} · Private Event`,
    event_type: p.event_type,
    location_id: p.location_id,
    city: p.city,
    date: p.date,
    party_size: p.headcount,
    budget: p.budget || '',
    contact: p.contact || '',
    status: 'pending',
    created_at: p.created_at,
    qr_token: signPassToken('private', p.id),
    code: passCode('P', p.id),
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
