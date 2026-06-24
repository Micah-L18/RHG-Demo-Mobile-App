import jwt from 'jsonwebtoken';
import { config } from './config.js';
import { db } from './db.js';

export function signSession(userId) {
  return jwt.sign({ sub: userId, typ: 'session' }, config.appSecret, { expiresIn: '30d' });
}

export function getUserById(id) {
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

// Express middleware — requires a valid session token, attaches req.user.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing session token' });
  try {
    const payload = jwt.verify(token, config.appSecret);
    if (payload.typ !== 'session') throw new Error('wrong token type');
    const user = getUserById(payload.sub);
    if (!user) return res.status(401).json({ error: 'Unknown user' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
}

// Verify a token string the same way (used by the WebSocket handshake).
export function verifySession(token) {
  const payload = jwt.verify(token, config.appSecret);
  if (payload.typ !== 'session') throw new Error('wrong token type');
  const user = getUserById(payload.sub);
  if (!user) throw new Error('unknown user');
  return user;
}
