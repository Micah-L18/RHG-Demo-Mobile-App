import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, '..', 'data');
mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = join(DATA_DIR, 'whiskey-row.db');

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Schema — created once, idempotent.
export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT NOT NULL,
      email         TEXT UNIQUE,
      phone         TEXT,
      birthday      TEXT,            -- MM-DD
      age_verified  INTEGER DEFAULT 0,
      home_location TEXT,
      member_since  TEXT,
      email_opt     INTEGER DEFAULT 1,
      sms_opt       INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS locations (
      id         TEXT PRIMARY KEY,
      city       TEXT NOT NULL,
      state      TEXT NOT NULL,
      short      TEXT,
      tagline    TEXT,
      has_dining INTEGER DEFAULT 1,
      hh_start   TEXT,
      hh_end     TEXT
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      location_id TEXT NOT NULL REFERENCES locations(id),
      category    TEXT NOT NULL,   -- cocktails | beer | wine | whiskey | food | brunch
      slug        TEXT NOT NULL,
      name        TEXT NOT NULL,
      icon        TEXT,            -- icon name resolved by the app's icon set
      descr       TEXT,
      price       REAL NOT NULL,
      hh_price    REAL             -- happy-hour price, null if not discounted
    );

    CREATE TABLE IF NOT EXISTS events (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      location_id TEXT NOT NULL REFERENCES locations(id),
      slug        TEXT NOT NULL,
      title       TEXT NOT NULL,
      day         TEXT,
      time        TEXT,
      descr       TEXT,
      free        INTEGER DEFAULT 0,
      image       TEXT             -- flyer/poster image URL, null = use gradient
    );

    CREATE TABLE IF NOT EXISTS offers (
      id     TEXT PRIMARY KEY,
      name   TEXT NOT NULL,
      icon   TEXT,
      detail TEXT
    );

    CREATE TABLE IF NOT EXISTS invites (
      id         TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      icon       TEXT,
      when_label TEXT,
      detail     TEXT
    );

    CREATE TABLE IF NOT EXISTS orders (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      public_id    TEXT NOT NULL UNIQUE,   -- the short #1234 shown to the guest
      user_id      INTEGER NOT NULL REFERENCES users(id),
      location_id  TEXT NOT NULL REFERENCES locations(id),
      status         TEXT NOT NULL DEFAULT 'placed',
      total          REAL NOT NULL,
      happy_hour     INTEGER DEFAULT 0,
      payment_method TEXT,                  -- apple_pay | card | ...
      qr_token       TEXT NOT NULL,
      created_at     TEXT NOT NULL,
      picked_up_at   TEXT
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id),
      slug     TEXT NOT NULL,
      name     TEXT NOT NULL,
      unit     REAL NOT NULL,
      qty      INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reservations (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL REFERENCES users(id),
      location_id TEXT NOT NULL REFERENCES locations(id),
      date        TEXT NOT NULL,
      time        TEXT NOT NULL,
      party_size  INTEGER NOT NULL,
      name        TEXT,
      notes       TEXT,
      status      TEXT NOT NULL DEFAULT 'confirmed',
      created_at  TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS vip_requests (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      INTEGER NOT NULL REFERENCES users(id),
      location_id  TEXT NOT NULL REFERENCES locations(id),
      package_id   TEXT NOT NULL,
      first_name   TEXT,
      last_name    TEXT,
      email        TEXT,
      phone        TEXT,
      dob          TEXT,                 -- date of birth (age check)
      arrival_time TEXT,                 -- planned arrival, e.g. "9:30 PM"
      date         TEXT,
      party_size   INTEGER,              -- requested total guests
      occasion     TEXT,
      status       TEXT NOT NULL DEFAULT 'requested',
      created_at   TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS event_bookings (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id      INTEGER NOT NULL REFERENCES users(id),
      event_id     INTEGER NOT NULL REFERENCES events(id),
      arrival_time TEXT NOT NULL,        -- planned arrival, e.g. "9:30 PM"
      party_size   INTEGER NOT NULL,     -- total guests
      notes        TEXT,                 -- optional reservation details
      status       TEXT NOT NULL DEFAULT 'requested',
      created_at   TEXT NOT NULL,
      UNIQUE(user_id, event_id)
    );

    CREATE TABLE IF NOT EXISTS redemptions (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id),
      offer_id   TEXT NOT NULL REFERENCES offers(id),
      created_at TEXT NOT NULL,
      UNIQUE(user_id, offer_id)
    );

    CREATE TABLE IF NOT EXISTS invite_rsvps (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL REFERENCES users(id),
      invite_id  TEXT NOT NULL REFERENCES invites(id),
      created_at TEXT NOT NULL,
      UNIQUE(user_id, invite_id)
    );

    CREATE TABLE IF NOT EXISTS private_event_inquiries (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id     INTEGER NOT NULL REFERENCES users(id),
      location_id TEXT NOT NULL REFERENCES locations(id),
      event_type  TEXT NOT NULL,
      date        TEXT,
      headcount   INTEGER,
      budget      TEXT,
      contact     TEXT,
      status      TEXT NOT NULL DEFAULT 'submitted',
      created_at  TEXT NOT NULL
    );
  `);

  // Lightweight idempotent migrations for columns added after first release.
  // (CREATE TABLE IF NOT EXISTS above won't add columns to a pre-existing DB.)
  ensureColumn('orders', 'payment_method', 'TEXT');
  ensureColumn('events', 'image', 'TEXT');
  // VIP booking form now captures guest contact + arrival details.
  for (const col of ['first_name', 'last_name', 'email', 'phone', 'dob', 'arrival_time']) {
    ensureColumn('vip_requests', col, 'TEXT');
  }

  // VIP moved from tiered packages to a single offering — drop the obsolete table
  // so its leftover rows don't block the reseed wipe via their locations FK.
  db.exec('DROP TABLE IF EXISTS vip_packages');
}

// Add a column to an existing table only if it isn't there yet.
function ensureColumn(table, column, decl) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.some((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${decl}`);
  }
}
