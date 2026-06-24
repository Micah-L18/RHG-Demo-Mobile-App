import { db } from '../db.js';
import { signQrToken, shortCode } from '../qr.js';
import { publishOrder } from '../realtime.js';
import { happyHourInfo } from './happyhour.js';

const STATUS_FLOW = ['placed', 'preparing', 'ready', 'picked_up'];

// Demo auto-advance timings (the guest also has manual controls).
const PREP_MS = 6000;
const READY_MS = 15000;

// orderId -> [timeouts]
const timers = new Map();

const nowIso = () => new Date().toISOString();

function getLocation(id) {
  return db.prepare('SELECT * FROM locations WHERE id = ?').get(id);
}

export function serializeOrder(order) {
  const items = db.prepare('SELECT slug, name, unit, qty FROM order_items WHERE order_id = ?').all(order.id);
  return {
    id: order.public_id,
    order_id: order.id,
    location_id: order.location_id,
    status: order.status,
    total: order.total,
    happy_hour: !!order.happy_hour,
    payment_method: order.payment_method || null,
    item_count: items.reduce((s, i) => s + i.qty, 0),
    items,
    qr_token: order.qr_token,
    short_code: shortCode(order.public_id),
    created_at: order.created_at,
    picked_up: !!order.picked_up_at,
  };
}

function loadOrderRow({ orderId, publicId }) {
  if (orderId != null) return db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  return db.prepare('SELECT * FROM orders WHERE public_id = ?').get(publicId);
}

function uniquePublicId() {
  for (let i = 0; i < 50; i++) {
    const id = String(Math.floor(1000 + Math.random() * 9000));
    const taken = db.prepare('SELECT 1 FROM orders WHERE public_id = ?').get(id);
    if (!taken) return id;
  }
  return String(Date.now()).slice(-4);
}

// Resolve free-form line items to priced menu rows (happy-hour aware) without
// touching the database. Shared by quoteOrder (preview) and placeOrder (commit).
function priceItems({ loc, locationId, items }) {
  if (!Array.isArray(items) || items.length === 0) throw new Error('No items in order');
  const hh = happyHourInfo(loc);
  const resolved = [];
  let total = 0;
  let usedHappyHour = false;

  for (const line of items) {
    const qty = Math.max(1, Number(line.qty) || 1);
    const menuItem = db.prepare(
      'SELECT * FROM menu_items WHERE location_id = ? AND slug = ?'
    ).get(locationId, line.slug);
    if (!menuItem) throw new Error(`Item not on the ${loc.city} menu: ${line.slug}`);

    const hhEligible = hh.active && menuItem.hh_price != null;
    const unit = hhEligible ? menuItem.hh_price : menuItem.price;
    if (hhEligible) usedHappyHour = true;
    total += unit * qty;
    resolved.push({ slug: menuItem.slug, name: menuItem.name, unit, qty });
  }

  return { resolved, total: Number(total.toFixed(2)), usedHappyHour };
}

// Price an order WITHOUT placing it — used to stage a confirmation the guest
// approves before anything hits their tab. Mirrors placeOrder's pricing exactly.
// items: [{ slug, qty }]
export function quoteOrder({ locationId, items }) {
  const loc = getLocation(locationId);
  if (!loc) throw new Error(`Unknown location: ${locationId}`);
  const { resolved, total, usedHappyHour } = priceItems({ loc, locationId, items });
  return {
    pending: true,
    location_id: locationId,
    location_city: loc.city,
    items: resolved,
    item_count: resolved.reduce((s, i) => s + i.qty, 0),
    total,
    happy_hour: usedHappyHour,
  };
}

// items: [{ slug, qty }]. Prices resolve from the menu, happy-hour aware.
// paymentMethod is how the guest paid (e.g. 'apple_pay', 'card').
const PAYMENT_METHODS = ['apple_pay', 'card'];

export function placeOrder({ userId, locationId, items, paymentMethod }) {
  const loc = getLocation(locationId);
  if (!loc) throw new Error(`Unknown location: ${locationId}`);

  const { resolved, total, usedHappyHour } = priceItems({ loc, locationId, items });
  const payment = PAYMENT_METHODS.includes(paymentMethod) ? paymentMethod : 'apple_pay';

  const publicId = uniquePublicId();
  const created = nowIso();

  const tx = db.transaction(() => {
    const info = db.prepare(`
      INSERT INTO orders (public_id, user_id, location_id, status, total, happy_hour, payment_method, qr_token, created_at)
      VALUES (?, ?, ?, 'placed', ?, ?, ?, '', ?)
    `).run(publicId, userId, locationId, Number(total.toFixed(2)), usedHappyHour ? 1 : 0, payment, created);
    const orderId = info.lastInsertRowid;

    const token = signQrToken(orderId);
    db.prepare('UPDATE orders SET qr_token = ? WHERE id = ?').run(token, orderId);

    const insItem = db.prepare('INSERT INTO order_items (order_id, slug, name, unit, qty) VALUES (?, ?, ?, ?, ?)');
    for (const r of resolved) insItem.run(orderId, r.slug, r.name, r.unit, r.qty);

    return orderId;
  });

  const orderId = tx();
  startStatusTimers(orderId);
  return serializeOrder(loadOrderRow({ orderId }));
}

function setStatus(orderId, status) {
  const patch = { status };
  if (status === 'picked_up') {
    db.prepare('UPDATE orders SET status = ?, picked_up_at = ? WHERE id = ?').run(status, nowIso(), orderId);
  } else {
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, orderId);
  }
  const order = serializeOrder(loadOrderRow({ orderId }));
  publishOrder(orderId, order);
  return order;
}

function startStatusTimers(orderId) {
  clearTimers(orderId);
  const t1 = setTimeout(() => {
    const row = loadOrderRow({ orderId });
    if (row && row.status === 'placed') setStatus(orderId, 'preparing');
  }, PREP_MS);
  const t2 = setTimeout(() => {
    const row = loadOrderRow({ orderId });
    if (row && (row.status === 'placed' || row.status === 'preparing')) setStatus(orderId, 'ready');
  }, READY_MS);
  timers.set(orderId, [t1, t2]);
}

function clearTimers(orderId) {
  const t = timers.get(orderId);
  if (t) t.forEach(clearTimeout);
  timers.delete(orderId);
}

export function getOrder({ orderId, publicId, userId }) {
  const row = loadOrderRow({ orderId, publicId });
  if (!row) return null;
  if (userId != null && row.user_id !== userId) return null;
  return serializeOrder(row);
}

export function advanceOrder({ publicId, userId }) {
  const row = loadOrderRow({ publicId });
  if (!row || row.user_id !== userId) return null;
  const idx = STATUS_FLOW.indexOf(row.status);
  if (idx >= STATUS_FLOW.length - 1) return serializeOrder(row);
  const next = STATUS_FLOW[idx + 1];
  if (next === 'picked_up') clearTimers(row.id);
  return setStatus(row.id, next);
}

// Bartender view scans the signed QR token to confirm pickup.
export function scanPickup({ orderId, userId }) {
  const row = loadOrderRow({ orderId });
  if (!row) return null;
  if (userId != null && row.user_id !== userId) return null;
  clearTimers(row.id);
  return setStatus(row.id, 'picked_up');
}

export function listOrders(userId) {
  const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 20').all(userId);
  return rows.map(serializeOrder);
}
