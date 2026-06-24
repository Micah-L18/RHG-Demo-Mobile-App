// The Claude tool registry. Every tool runs as the authenticated user and
// resolves to their home location when one isn't specified — so the AI can
// never act across accounts and is always location-aware.

import * as domain from './domain.js';
import { placeOrder, getOrder } from './orders.js';

const LOCATION_IDS = ['scottsdale', 'gilbert', 'nashville', 'denver'];

function resolveLocationId(value, ctx) {
  if (!value) return ctx.user.home_location || 'scottsdale';
  const v = String(value).toLowerCase().trim();
  if (LOCATION_IDS.includes(v)) return v;
  const byCity = LOCATION_IDS.find((id) => id === v || id.startsWith(v) || v.startsWith(id));
  if (byCity) return byCity;
  // city names
  const map = { scottsdale: 'scottsdale', gilbert: 'gilbert', nashville: 'nashville', denver: 'denver' };
  for (const [k, id] of Object.entries(map)) if (v.includes(k)) return id;
  return null;
}

function loc(value, ctx) {
  const id = resolveLocationId(value, ctx);
  if (!id) throw new Error(`I don't recognize that location. We're in Scottsdale, Gilbert, Nashville, and Denver.`);
  return id;
}

// Map a free-text item reference to a menu slug for the given location.
function resolveItemSlug(ref, locationId) {
  const menu = domain.getMenu(locationId);
  if (!menu) return null;
  const v = String(ref).toLowerCase().trim();
  // exact slug
  let hit = menu.items.find((i) => i.slug === v);
  if (hit) return hit.slug;
  // exact / contains name
  hit = menu.items.find((i) => i.name.toLowerCase() === v)
    || menu.items.find((i) => i.name.toLowerCase().includes(v))
    || menu.items.find((i) => v.includes(i.name.toLowerCase()));
  return hit ? hit.slug : null;
}

export const TOOLS = [
  {
    definition: {
      name: 'get_menu',
      description: "Get the food, cocktail, and brunch menu for a Whiskey Row location, with happy-hour pricing applied when it's live. Use this to answer questions about what's available or what something costs.",
      input_schema: {
        type: 'object',
        properties: {
          location: { type: 'string', description: 'Location: scottsdale, gilbert, nashville, or denver. Defaults to the guest\'s home location.' },
          category: { type: 'string', enum: ['cocktails', 'food', 'brunch'], description: 'Optional category filter.' },
        },
      },
    },
    run: (input, ctx) => domain.getMenu(loc(input.location, ctx), input.category),
  },
  {
    definition: {
      name: 'get_happy_hour',
      description: "Check today's happy-hour window for a location and whether it's active right now, plus the discounted cocktails and their happy-hour prices.",
      input_schema: {
        type: 'object',
        properties: { location: { type: 'string', description: 'Location id or city. Defaults to the guest\'s home location.' } },
      },
    },
    run: (input, ctx) => domain.getHappyHour(loc(input.location, ctx)),
  },
  {
    definition: {
      name: 'order_drinks',
      description: "Place a drink/food order to the guest's tab at a location. Happy-hour pricing is applied automatically. Returns the order id and a pickup QR token. Confirm the items and price with the guest before calling this.",
      input_schema: {
        type: 'object',
        properties: {
          location: { type: 'string', description: 'Location id or city. Defaults to home location.' },
          items: {
            type: 'array',
            description: 'Items to order.',
            items: {
              type: 'object',
              properties: {
                item: { type: 'string', description: 'Menu item name or slug, e.g. "Old Fashioned" or "oldfash".' },
                quantity: { type: 'integer', minimum: 1, default: 1 },
              },
              required: ['item'],
            },
          },
        },
        required: ['items'],
      },
    },
    run: (input, ctx) => {
      const locationId = loc(input.location, ctx);
      const items = (input.items || []).map((line) => {
        const slug = resolveItemSlug(line.item, locationId);
        if (!slug) throw new Error(`"${line.item}" isn't on the menu here.`);
        return { slug, qty: line.quantity || 1 };
      });
      return placeOrder({ userId: ctx.user.id, locationId, items });
    },
  },
  {
    definition: {
      name: 'get_order_status',
      description: 'Get the current status of one of the guest\'s orders by its order id (the number shown on the order screen).',
      input_schema: {
        type: 'object',
        properties: { order_id: { type: 'string', description: 'The order id, e.g. "1234".' } },
        required: ['order_id'],
      },
    },
    run: (input, ctx) => {
      const order = getOrder({ publicId: String(input.order_id), userId: ctx.user.id });
      if (!order) throw new Error('No order with that id on your tab.');
      return order;
    },
  },
  {
    definition: {
      name: 'check_reservation_availability',
      description: 'Check dining-table availability at a location for a date/time/party size. Note Nashville does not take dining reservations (VIP table service only).',
      input_schema: {
        type: 'object',
        properties: {
          location: { type: 'string' },
          date: { type: 'string', description: 'Desired date, free text is fine (e.g. "Friday", "FRI 26").' },
          time: { type: 'string', description: 'Optional specific time like "7:30 PM".' },
          party_size: { type: 'integer', minimum: 1, default: 4 },
        },
      },
    },
    run: (input, ctx) => domain.checkAvailability({ locationId: loc(input.location, ctx), date: input.date, time: input.time, partySize: input.party_size }),
  },
  {
    definition: {
      name: 'create_reservation',
      description: "Book a dining table for the guest. Confirm the details first. Don't use this for Nashville (no dining reservations there).",
      input_schema: {
        type: 'object',
        properties: {
          location: { type: 'string' },
          date: { type: 'string' },
          time: { type: 'string' },
          party_size: { type: 'integer', minimum: 1 },
          name: { type: 'string' },
          notes: { type: 'string' },
        },
        required: ['date', 'time', 'party_size'],
      },
    },
    run: (input, ctx) => domain.createReservation({
      userId: ctx.user.id, locationId: loc(input.location, ctx),
      date: input.date, time: input.time, partySize: input.party_size,
      name: input.name || ctx.user.name, notes: input.notes,
    }),
  },
  {
    definition: {
      name: 'cancel_reservation',
      description: "Cancel one of the guest's dining reservations by id.",
      input_schema: { type: 'object', properties: { reservation_id: { type: 'integer' } }, required: ['reservation_id'] },
    },
    run: (input, ctx) => domain.cancelReservation({ userId: ctx.user.id, id: input.reservation_id }),
  },
  {
    definition: {
      name: 'get_vip_packages',
      description: 'List VIP bottle-service table packages (tiers, table minimums, included bottles, capacity) for a location.',
      input_schema: { type: 'object', properties: { location: { type: 'string' } } },
    },
    run: (input, ctx) => domain.getVipPackages(loc(input.location, ctx)),
  },
  {
    definition: {
      name: 'request_vip_table',
      description: 'Submit a VIP table / bottle-service request (treated as an inquiry a host confirms). Capture the occasion when the guest mentions one (e.g. bachelorette, birthday).',
      input_schema: {
        type: 'object',
        properties: {
          location: { type: 'string' },
          package_id: { type: 'string', description: 'Package id: v1 (Wrangler), v2 (Bentley Booth), v3 (Headliner).' },
          date: { type: 'string' },
          party_size: { type: 'integer' },
          occasion: { type: 'string' },
        },
        required: ['package_id'],
      },
    },
    run: (input, ctx) => domain.requestVip({
      userId: ctx.user.id, locationId: loc(input.location, ctx),
      packageId: input.package_id, date: input.date, partySize: input.party_size, occasion: input.occasion,
    }),
  },
  {
    definition: {
      name: 'get_events',
      description: 'List upcoming events and live music for a location.',
      input_schema: { type: 'object', properties: { location: { type: 'string' }, date_range: { type: 'string' } } },
    },
    run: (input, ctx) => ({ location_id: loc(input.location, ctx), events: domain.getEvents(loc(input.location, ctx), ctx.user.id) }),
  },
  {
    definition: {
      name: 'rsvp_event',
      description: "RSVP the guest to an event by its event_id (from get_events). Toggles RSVP on/off.",
      input_schema: { type: 'object', properties: { event_id: { type: 'integer' } }, required: ['event_id'] },
    },
    run: (input, ctx) => domain.rsvpEvent(ctx.user.id, input.event_id),
  },
  {
    definition: {
      name: 'submit_private_event_inquiry',
      description: 'Submit a private-event lead (birthday, corporate buyout, bachelor/bachelorette). Collect what you can conversationally; event_type is required.',
      input_schema: {
        type: 'object',
        properties: {
          location: { type: 'string' },
          event_type: { type: 'string', description: 'e.g. birthday, corporate buyout, bachelorette' },
          date: { type: 'string' },
          headcount: { type: 'integer' },
          budget: { type: 'string' },
          contact: { type: 'string', description: 'Phone or email; defaults to the guest\'s on file.' },
        },
        required: ['event_type'],
      },
    },
    run: (input, ctx) => domain.submitPrivateInquiry({
      userId: ctx.user.id, locationId: loc(input.location, ctx),
      eventType: input.event_type, date: input.date, headcount: input.headcount,
      budget: input.budget, contact: input.contact || ctx.user.phone || ctx.user.email,
    }),
  },
  {
    definition: {
      name: 'get_rewards',
      description: "Get the guest's Riot Rewards: available member offers, members-only event invites, and their email/SMS contact preferences. (There is no points balance — this program is offers and invites.)",
      input_schema: { type: 'object', properties: {} },
    },
    run: (_input, ctx) => domain.getRewards(ctx.user.id),
  },
  {
    definition: {
      name: 'redeem_reward',
      description: "Redeem/save one of the guest's member offers to their wallet by offer id (from get_rewards).",
      input_schema: { type: 'object', properties: { offer_id: { type: 'string' } }, required: ['offer_id'] },
    },
    run: (input, ctx) => domain.redeemOffer(ctx.user.id, input.offer_id),
  },
];

export const TOOL_DEFINITIONS = TOOLS.map((t) => t.definition);
const TOOL_MAP = new Map(TOOLS.map((t) => [t.definition.name, t]));

export function runTool(name, input, ctx) {
  const tool = TOOL_MAP.get(name);
  if (!tool) return { error: `Unknown tool: ${name}` };
  try {
    return tool.run(input || {}, ctx);
  } catch (err) {
    return { error: err.message || String(err) };
  }
}
