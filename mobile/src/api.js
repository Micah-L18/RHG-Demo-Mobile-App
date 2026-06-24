import { API_BASE } from './config.js';

let token = null;
export function setToken(t) { token = t; }
export function getToken() { return token; }

async function request(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new Error(`Network error — is the server running at ${API_BASE}?`);
  }
  const text = await res.text();
  const data = text ? JSON.parse(text) : {};
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  // auth
  login: (payload) => request('/auth/login', { method: 'POST', body: payload || {} }),
  me: () => request('/auth/me'),

  // locations + menu
  locations: () => request('/locations'),
  menu: (loc, category) => request(`/locations/${loc}/menu${category ? `?category=${category}` : ''}`),
  happyHour: (loc) => request(`/locations/${loc}/happy-hour`),

  // events
  events: (loc) => request(`/locations/${loc}/events`),
  bookTableService: (eventId, body) => request(`/events/${eventId}/book`, { method: 'POST', body }),
  cancelTableBooking: (eventId) => request(`/events/${eventId}/book/cancel`, { method: 'POST' }),

  // vip
  vip: (loc) => request(`/locations/${loc}/vip`),
  requestVip: (body) => request('/vip/request', { method: 'POST', body }),
  vipRequests: () => request('/vip/requests'),

  // reservations
  availability: (loc, params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/locations/${loc}/reservations/availability${q ? `?${q}` : ''}`);
  },
  createReservation: (body) => request('/reservations', { method: 'POST', body }),
  reservations: () => request('/reservations'),
  bookings: () => request('/bookings'),
  cancelReservation: (id) => request(`/reservations/${id}/cancel`, { method: 'POST' }),

  // orders
  placeOrder: (body) => request('/orders', { method: 'POST', body }),
  orders: () => request('/orders'),
  order: (publicId) => request(`/orders/${publicId}`),
  advanceOrder: (publicId) => request(`/orders/${publicId}/advance`, { method: 'POST' }),
  scanOrder: (qrToken) => request('/orders/scan', { method: 'POST', body: { token: qrToken } }),

  // rewards
  rewards: () => request('/rewards'),
  redeemOffer: (offerId) => request(`/rewards/offers/${offerId}/redeem`, { method: 'POST' }),
  rsvpInvite: (inviteId) => request(`/rewards/invites/${inviteId}/rsvp`, { method: 'POST' }),
  updateComms: (body) => request('/rewards/comms', { method: 'PUT', body }),

  // private events
  privateEvent: (body) => request('/private-events', { method: 'POST', body }),
  privateEvents: () => request('/private-events'),

  // chat
  chat: (body) => request('/chat', { method: 'POST', body }),
};
