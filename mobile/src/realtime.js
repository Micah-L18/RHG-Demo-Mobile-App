import { useEffect, useRef, useState } from 'react';
import { WS_BASE } from './config.js';
import { getToken } from './api.js';

// Subscribe to live status for one order over WebSocket. Falls back gracefully
// if the socket can't connect (the screen still has its initial order + polling
// via demo controls).
export function useOrderStatus(initialOrder) {
  const [order, setOrder] = useState(initialOrder);
  const wsRef = useRef(null);

  useEffect(() => {
    setOrder(initialOrder);
  }, [initialOrder?.order_id]);

  useEffect(() => {
    if (!initialOrder?.order_id) return undefined;
    const token = getToken();
    let ws;
    try {
      ws = new WebSocket(`${WS_BASE}?token=${encodeURIComponent(token)}`);
    } catch {
      return undefined;
    }
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(JSON.stringify({ type: 'subscribe', orderId: initialOrder.order_id }));
    };
    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === 'order' && String(msg.order.order_id) === String(initialOrder.order_id)) {
          setOrder(msg.order);
        }
      } catch {
        /* ignore malformed frames */
      }
    };
    ws.onerror = () => {};

    return () => {
      try { ws.close(); } catch { /* noop */ }
    };
  }, [initialOrder?.order_id]);

  return [order, setOrder];
}
