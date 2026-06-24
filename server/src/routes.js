import express from 'express';
import { requireAuth, signSession } from './auth.js';
import { ensureDemoUser } from './seed.js';
import { db } from './db.js';
import { verifyQrToken } from './qr.js';
import * as domain from './services/domain.js';
import { placeOrder, getOrder, advanceOrder, scanPickup, listOrders } from './services/orders.js';
import { runChat } from './services/chat.js';

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    birthday: u.birthday,
    age_verified: !!u.age_verified,
    home_location: u.home_location,
    member_since: u.member_since,
  };
}

export function buildRouter() {
  const r = express.Router();

  r.get('/health', (_req, res) => res.json({ ok: true }));

  // ─── Auth ───
  // Demo "magic link / code": any email or phone signs you in as the guest.
  r.post('/auth/login', (req, res) => {
    const userId = ensureDemoUser();
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    res.json({ token: signSession(user.id), user: publicUser(user) });
  });

  r.get('/auth/me', requireAuth, (req, res) => res.json({ user: publicUser(req.user) }));

  // ─── Locations ───
  r.get('/locations', (_req, res) => res.json({ locations: domain.listLocations() }));
  r.get('/locations/:id', (req, res) => {
    const loc = domain.getLocation(req.params.id);
    if (!loc) return res.status(404).json({ error: 'Unknown location' });
    res.json({ location: loc });
  });

  // ─── Menu / happy hour ───
  r.get('/locations/:id/menu', (req, res) => {
    const menu = domain.getMenu(req.params.id, req.query.category);
    if (!menu) return res.status(404).json({ error: 'Unknown location' });
    res.json(menu);
  });
  r.get('/locations/:id/happy-hour', (req, res) => {
    const hh = domain.getHappyHour(req.params.id);
    if (!hh) return res.status(404).json({ error: 'Unknown location' });
    res.json(hh);
  });

  // ─── Events ───
  r.get('/locations/:id/events', requireAuth, (req, res) => {
    res.json({ events: domain.getEvents(req.params.id, req.user.id) });
  });
  r.post('/events/:eventId/book', requireAuth, (req, res) => {
    const { arrival_time, party_size, notes } = req.body || {};
    res.json(domain.bookTableService(req.user.id, Number(req.params.eventId), {
      arrivalTime: arrival_time, partySize: party_size, notes,
    }));
  });
  r.post('/events/:eventId/book/cancel', requireAuth, (req, res) => {
    res.json(domain.cancelTableBooking(req.user.id, Number(req.params.eventId)));
  });

  // ─── VIP ───
  r.get('/locations/:id/vip', (req, res) => {
    const vip = domain.getVipInfo(req.params.id);
    if (!vip) return res.status(404).json({ error: 'Unknown location' });
    res.json(vip);
  });
  r.post('/vip/request', requireAuth, (req, res) => {
    const {
      location_id, first_name, last_name, email, phone, dob,
      arrival_time, date, party_size, occasion,
    } = req.body || {};
    res.json(domain.requestVip({
      userId: req.user.id, locationId: location_id,
      firstName: first_name, lastName: last_name, email, phone, dob,
      arrivalTime: arrival_time, date, partySize: party_size, occasion,
    }));
  });
  // The guest's VIP table requests as QR passes (status: pending).
  r.get('/vip/requests', requireAuth, (req, res) => res.json({ requests: domain.listVipRequests(req.user.id) }));

  // ─── Reservations ───
  r.get('/locations/:id/reservations/availability', (req, res) => {
    const { date, time, party_size } = req.query;
    res.json(domain.checkAvailability({ locationId: req.params.id, date, time, partySize: party_size ? Number(party_size) : undefined }));
  });
  r.post('/reservations', requireAuth, (req, res) => {
    const { location_id, date, time, party_size, name, notes } = req.body || {};
    res.json(domain.createReservation({ userId: req.user.id, locationId: location_id, date, time, partySize: party_size, name, notes }));
  });
  r.get('/reservations', requireAuth, (req, res) => res.json({ reservations: domain.listReservations(req.user.id) }));
  // Table-service bookings as QR passes (one list across all events).
  r.get('/bookings', requireAuth, (req, res) => res.json({ bookings: domain.listTableBookings(req.user.id) }));
  r.post('/reservations/:id/cancel', requireAuth, (req, res) => {
    res.json(domain.cancelReservation({ userId: req.user.id, id: Number(req.params.id) }));
  });

  // ─── Orders (with the status engine) ───
  r.post('/orders', requireAuth, (req, res) => {
    try {
      const { location_id, items, payment_method } = req.body || {};
      const order = placeOrder({ userId: req.user.id, locationId: location_id, items, paymentMethod: payment_method });
      res.json({ order });
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });
  r.get('/orders', requireAuth, (req, res) => res.json({ orders: listOrders(req.user.id) }));
  r.get('/orders/:publicId', requireAuth, (req, res) => {
    const order = getOrder({ publicId: req.params.publicId, userId: req.user.id });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ order });
  });
  r.post('/orders/:publicId/advance', requireAuth, (req, res) => {
    const order = advanceOrder({ publicId: req.params.publicId, userId: req.user.id });
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json({ order });
  });
  // Bartender view: the signed QR token is the authorization to mark pickup.
  r.post('/orders/scan', requireAuth, (req, res) => {
    try {
      const orderId = verifyQrToken((req.body || {}).token);
      const order = scanPickup({ orderId });
      if (!order) return res.status(404).json({ error: 'Order not found' });
      res.json({ order });
    } catch {
      res.status(400).json({ error: 'Invalid or expired pickup token' });
    }
  });

  // ─── Rewards (offers + invites + comms; no points) ───
  r.get('/rewards', requireAuth, (req, res) => res.json(domain.getRewards(req.user.id)));
  r.post('/rewards/offers/:offerId/redeem', requireAuth, (req, res) => res.json(domain.redeemOffer(req.user.id, req.params.offerId)));
  r.post('/rewards/invites/:inviteId/rsvp', requireAuth, (req, res) => res.json(domain.rsvpInvite(req.user.id, req.params.inviteId)));
  r.put('/rewards/comms', requireAuth, (req, res) => {
    const { email, sms } = req.body || {};
    res.json(domain.updateComms(req.user.id, { email, sms }));
  });

  // ─── Private events ───
  r.post('/private-events', requireAuth, (req, res) => {
    const { location_id, event_type, date, headcount, budget, contact } = req.body || {};
    res.json(domain.submitPrivateInquiry({ userId: req.user.id, locationId: location_id, eventType: event_type, date, headcount, budget, contact }));
  });
  // The guest's private-event inquiries as QR passes (status: pending).
  r.get('/private-events', requireAuth, (req, res) => res.json({ inquiries: domain.listPrivateInquiries(req.user.id) }));

  // ─── AI chat ───
  r.post('/chat', requireAuth, async (req, res) => {
    try {
      const { messages, location_id } = req.body || {};
      const history = Array.isArray(messages) ? messages : [];
      const locationId = location_id || req.user.home_location || 'scottsdale';
      const result = await runChat({ user: req.user, history, locationId });
      res.json(result);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return r;
}
