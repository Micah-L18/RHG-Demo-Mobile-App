import { db, initSchema } from './db.js';
import {
  LOCATIONS, MENU, EVENTS, OFFERS, INVITES, VIP_PACKAGES, DEMO_USER,
} from './data/seed-data.js';

// Populate reference data. Safe to call on every boot — it only seeds when the
// reference tables are empty (or always, when `reset` is true).
export function seedReferenceData({ reset = false } = {}) {
  initSchema();

  const already = db.prepare('SELECT COUNT(*) AS n FROM locations').get().n;
  if (already > 0 && !reset) {
    ensureDemoUser();
    return;
  }

  const wipe = db.transaction(() => {
    for (const t of ['menu_items', 'events', 'vip_packages', 'offers', 'invites', 'locations']) {
      db.prepare(`DELETE FROM ${t}`).run();
    }
  });
  if (reset) wipe();

  const insertLoc = db.prepare(`
    INSERT OR REPLACE INTO locations (id, city, state, short, tagline, has_dining, hh_start, hh_end)
    VALUES (@id, @city, @state, @short, @tagline, @has_dining, @hh_start, @hh_end)
  `);
  const insertMenu = db.prepare(`
    INSERT INTO menu_items (location_id, category, slug, name, emoji, descr, price, hh_price)
    VALUES (@location_id, @category, @slug, @name, @emoji, @descr, @price, @hh_price)
  `);
  const insertEvent = db.prepare(`
    INSERT INTO events (location_id, slug, title, day, time, descr, free)
    VALUES (@location_id, @slug, @title, @day, @time, @descr, @free)
  `);
  const insertVip = db.prepare(`
    INSERT INTO vip_packages (location_id, slug, name, minimum, capacity, perks_json)
    VALUES (@location_id, @slug, @name, @minimum, @capacity, @perks_json)
  `);
  const insertOffer = db.prepare(`INSERT OR REPLACE INTO offers (id, name, icon, detail) VALUES (@id, @name, @icon, @detail)`);
  const insertInvite = db.prepare(`INSERT OR REPLACE INTO invites (id, name, icon, when_label, detail) VALUES (@id, @name, @icon, @when_label, @detail)`);

  const seed = db.transaction(() => {
    for (const loc of LOCATIONS) {
      insertLoc.run(loc);

      for (const [category, items] of Object.entries(MENU)) {
        for (const it of items) {
          insertMenu.run({
            location_id: loc.id,
            category,
            slug: it.id,
            name: it.name,
            emoji: it.emoji,
            descr: it.desc,
            price: it.price,
            hh_price: it.hh,
          });
        }
      }

      for (const ev of EVENTS) {
        insertEvent.run({
          location_id: loc.id,
          slug: ev.id,
          title: ev.title,
          day: ev.day,
          time: ev.time,
          descr: ev.desc,
          free: ev.free,
        });
      }

      for (const pk of VIP_PACKAGES) {
        insertVip.run({
          location_id: loc.id,
          slug: pk.id,
          name: pk.name,
          minimum: pk.minimum,
          capacity: pk.capacity,
          perks_json: JSON.stringify(pk.perks),
        });
      }
    }

    for (const o of OFFERS) insertOffer.run(o);
    for (const iv of INVITES) {
      insertInvite.run({ id: iv.id, name: iv.name, icon: iv.icon, when_label: iv.when, detail: iv.detail });
    }
  });
  seed();

  ensureDemoUser();
}

// The single demo guest (Cody Reyes). Returned by /api/auth/login.
export function ensureDemoUser() {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(DEMO_USER.email);
  if (existing) return existing.id;
  const info = db.prepare(`
    INSERT INTO users (name, email, phone, birthday, age_verified, home_location, member_since, email_opt, sms_opt)
    VALUES (@name, @email, @phone, @birthday, @age_verified, @home_location, @member_since, @email_opt, @sms_opt)
  `).run(DEMO_USER);
  return info.lastInsertRowid;
}

// Allow `npm run seed` / `node src/seed.js --reset`.
if (import.meta.url === `file://${process.argv[1]}`) {
  const reset = process.argv.includes('--reset');
  seedReferenceData({ reset });
  const n = db.prepare('SELECT COUNT(*) AS n FROM locations').get().n;
  console.log(`Seeded. ${n} locations, demo user ready.${reset ? ' (reset)' : ''}`);
}
