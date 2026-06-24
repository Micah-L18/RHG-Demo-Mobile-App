import { WebSocketServer } from 'ws';
import { verifySession } from './auth.js';

// orderId -> Set<WebSocket> of clients watching that order's live status.
const subscriptions = new Map();

let wss = null;

export function initRealtime(httpServer) {
  wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws, req) => {
    // Authenticate the socket from the token query param.
    try {
      const url = new URL(req.url, 'http://localhost');
      const token = url.searchParams.get('token');
      ws._user = verifySession(token);
    } catch {
      ws.close(4001, 'unauthorized');
      return;
    }

    ws._orders = new Set();

    ws.on('message', (raw) => {
      let msg;
      try { msg = JSON.parse(raw.toString()); } catch { return; }
      if (msg.type === 'subscribe' && msg.orderId != null) {
        subscribe(ws, String(msg.orderId));
      } else if (msg.type === 'unsubscribe' && msg.orderId != null) {
        unsubscribe(ws, String(msg.orderId));
      }
    });

    ws.on('close', () => {
      for (const orderId of ws._orders) {
        subscriptions.get(orderId)?.delete(ws);
      }
    });

    ws.send(JSON.stringify({ type: 'hello', user: ws._user.name }));
  });

  return wss;
}

function subscribe(ws, orderId) {
  if (!subscriptions.has(orderId)) subscriptions.set(orderId, new Set());
  subscriptions.get(orderId).add(ws);
  ws._orders.add(orderId);
}

function unsubscribe(ws, orderId) {
  subscriptions.get(orderId)?.delete(ws);
  ws._orders.delete(orderId);
}

// Push an order update to everyone watching it.
export function publishOrder(orderId, order) {
  const subs = subscriptions.get(String(orderId));
  if (!subs) return;
  const data = JSON.stringify({ type: 'order', order });
  for (const ws of subs) {
    if (ws.readyState === ws.OPEN) ws.send(data);
  }
}
