import jwt from 'jsonwebtoken';
import { config } from './config.js';

const QR_TTL_SECONDS = 15 * 60; // matches the "expires in 15:00" on the order screen

// A signed, expiring token encoded into the order's pickup QR code. The
// bartender view sends it back to mark the order picked up; the signature and
// expiry are what make the pickup tamper-resistant (a JD talking point).
export function signQrToken(orderId) {
  return jwt.sign({ oid: orderId, typ: 'qr' }, config.appSecret, { expiresIn: QR_TTL_SECONDS });
}

export function verifyQrToken(token) {
  const payload = jwt.verify(token, config.appSecret);
  if (payload.typ !== 'qr') throw new Error('not a pickup token');
  return payload.oid;
}

// Short, human-readable code shown under the QR (cosmetic — verification uses
// the signed token above).
export function shortCode(publicId) {
  return `WR-${String(publicId).padStart(4, '0')}`;
}

// Reservations & table-service bookings get a persistent (30-day) pass token —
// not a 15-minute pickup token. `typ` is 'reservation' or 'booking'.
export function signPassToken(typ, id) {
  return jwt.sign({ pid: id, typ }, config.appSecret, { expiresIn: '30d' });
}

// Prefixed short code for a pass, e.g. passCode('R', 7) -> "WR-R0007".
export function passCode(prefix, id) {
  return `WR-${prefix}${String(id).padStart(4, '0')}`;
}
