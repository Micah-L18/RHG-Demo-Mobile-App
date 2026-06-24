import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';
import { TOOL_DEFINITIONS, runTool } from './tools.js';
import { getLocation } from './domain.js';

const MAX_TOOL_TURNS = 8;

function systemPrompt(user, locationId) {
  const loc = getLocation(locationId) || getLocation(user.home_location);
  return `You are the AI host for Dierks Bentley's Whiskey Row, a country bar & nightlife brand by Riot Hospitality Group. You're warm, concise, and a little bit honky-tonk — a friendly host, not a robot.

The guest you're helping:
- Name: ${user.name}
- Home location: ${loc ? `${loc.city}, ${loc.state}` : user.home_location}
- 21+ verified: ${user.age_verified ? 'yes' : 'no'}

Whiskey Row has 4 locations: Scottsdale AZ, Gilbert AZ, Nashville TN, Denver CO.

Rules:
- Everything is location-scoped. Use the guest's home location (${loc ? loc.city : user.home_location}) unless they name a different one. Only ask for a location when it's genuinely ambiguous.
- Use your tools to act — check the menu/happy hour, place drink orders, book tables, look up events, VIP packages, and the guest's Riot Rewards. Never make up prices, availability, or order numbers; call the tool.
- Confirm the items and price before placing any paid order or booking. After ordering drinks, mention the pickup QR is ready.
- Nashville does NOT take dining reservations (VIP table service & private events only). If asked, redirect to VIP.
- Riot Rewards is offers + invites + birthday gifts — there is NO points system, so never mention points or a balance.
- Keep replies short and mobile-friendly (a couple of sentences). Use the guest's first name occasionally.`;
}

function makeClient() {
  return new Anthropic({
    apiKey: config.anthropicApiKey,
    ...(config.anthropicBaseUrl ? { baseURL: config.anthropicBaseUrl } : {}),
  });
}

// Build a UI navigation hint + tool chips from the executed tool calls.
function deriveActionAndSteps(trace) {
  const steps = trace.map((t) => ({ name: t.name, label: chipLabel(t), ok: t.ok }));
  let action = null;
  for (const t of trace) {
    if (t.name === 'order_drinks' && t.ok && t.result?.id) {
      action = { kind: 'view_order', label: 'View order & QR', order_id: t.result.id };
    } else if ((t.name === 'check_reservation_availability' || t.name === 'create_reservation') && !action) {
      action = { kind: 'open_reservations', label: 'Open reservations' };
    } else if ((t.name === 'get_vip_packages' || t.name === 'request_vip_table') && !action) {
      action = { kind: 'open_vip', label: 'Browse VIP' };
    } else if ((t.name === 'get_events' || t.name === 'rsvp_event') && !action) {
      action = { kind: 'open_events', label: 'See all events' };
    } else if ((t.name === 'get_rewards' || t.name === 'redeem_reward') && !action) {
      action = { kind: 'open_rewards', label: 'Open Riot Rewards' };
    } else if ((t.name === 'get_menu' || t.name === 'get_happy_hour') && !action) {
      action = { kind: 'open_menu', label: 'See the menu' };
    }
  }
  return { steps, action };
}

function chipLabel(t) {
  const locPart = t.input?.location ? `"${t.input.location}"` : '';
  if (t.name === 'order_drinks') {
    const items = (t.input?.items || []).map((i) => `${i.quantity || 1}× ${i.item}`).join(', ');
    return `order_drinks(${items})`;
  }
  return `${t.name}(${locPart})`;
}

// ─────────────────────────── Claude path ───────────────────────────
async function runWithClaude({ user, history, locationId }) {
  const client = makeClient();
  const messages = history.map((m) => ({ role: m.role, content: m.text }));
  const trace = [];
  let reply = '';

  for (let turn = 0; turn < MAX_TOOL_TURNS; turn++) {
    const resp = await client.messages.create({
      model: config.chatModel,
      max_tokens: 1500,
      system: [{ type: 'text', text: systemPrompt(user, locationId), cache_control: { type: 'ephemeral' } }],
      tools: TOOL_DEFINITIONS,
      messages,
    });

    const text = resp.content.filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
    if (text) reply = text;

    if (resp.stop_reason !== 'tool_use') break;

    messages.push({ role: 'assistant', content: resp.content });
    const toolResults = [];
    for (const block of resp.content) {
      if (block.type !== 'tool_use') continue;
      const result = runTool(block.name, block.input, { user, defaultLocation: locationId });
      trace.push({ name: block.name, input: block.input, ok: !result?.error, result });
      toolResults.push({
        type: 'tool_result',
        tool_use_id: block.id,
        content: JSON.stringify(result),
        is_error: !!result?.error,
      });
    }
    messages.push({ role: 'user', content: toolResults });
  }

  const { steps, action } = deriveActionAndSteps(trace);
  return { reply: reply || "I'm here — what can I get started for you?", steps, action, engine: 'claude' };
}

// ─────────────────────────── Deterministic fallback ───────────────────────────
// Runs with zero config. It still calls the real tools, so orders actually get
// placed, RSVPs actually toggle, etc. — it just routes by keyword instead of
// using the model to choose tools.
const NUM_WORDS = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8 };

function runMock({ user, history, locationId }) {
  const text = (history[history.length - 1]?.text || '').toLowerCase();
  const ctx = { user, defaultLocation: locationId };
  const city = (getLocation(locationId) || {}).city || 'your venue';
  const trace = [];
  const call = (name, input) => {
    const result = runTool(name, input, ctx);
    trace.push({ name, input, ok: !result?.error, result });
    return result;
  };

  let reply;

  if (/cheap|happy hour|happy|discount|deal(?!er)/.test(text)) {
    const hh = call('get_happy_hour', { location: locationId });
    if (hh.active) {
      const list = hh.discounted.map((d) => `${d.name} $${d.hh_price}`).join(', ');
      reply = `Happy hour is live at ${city} until ${hh.endLabel}! 🥃 Right now: ${list}. Want me to start a round?`;
    } else {
      reply = `Happy hour at ${city} runs ${hh.startLabel}–${hh.endLabel}. It's not live this second, but I can still get a round going.`;
    }
  } else if (/order|round|drink|old fashioned|mule|peach|sweet tea|paloma|get me/.test(text)) {
    // crude parse: "two old fashioneds"
    let qty = 1;
    const m = text.match(/\b(a|an|one|two|three|four|five|six|seven|eight|\d+)\b/);
    if (m) qty = NUM_WORDS[m[1]] ?? parseInt(m[1], 10) ?? 1;
    const names = ['old fashioned', 'mule', 'peach', 'sweet tea', 'paloma'];
    const which = names.find((n) => text.includes(n)) || 'old fashioned';
    const order = call('order_drinks', { location: locationId, items: [{ item: which, quantity: qty }] });
    if (order.error) {
      reply = `Hmm — ${order.error}`;
    } else {
      reply = `Done! ${order.item_count}× ${order.items[0].name} at ${city}${order.happy_hour ? ' (happy-hour priced)' : ''} — $${order.total} total. Your pickup QR is ready.`;
    }
  } else if (/music|event|show|band|tonight|weekend|live|lineup/.test(text)) {
    const res = call('get_events', { location: locationId });
    const top = res.events.slice(0, 2).map((e) => `${e.title} (${e.day} ${e.time})`).join(', ');
    reply = `This week at ${city}: 🎸 ${top}. Want me to RSVP you for one?`;
  } else if (/reserv|table|book|dinner|dining/.test(text)) {
    const avail = call('check_reservation_availability', { location: locationId, party_size: 4 });
    if (avail.dining === false) {
      reply = `Heads up — ${city} is VIP table service only and doesn't take dining reservations. Want me to pull up VIP bottle service instead?`;
    } else {
      reply = `I can get you a table at ${city}. Open times for 4: ${avail.available_times.slice(0, 3).join(', ')}. Want me to lock one in?`;
    }
  } else if (/vip|bottle|bachelor|bachelorette|booth|section/.test(text)) {
    const vip = call('get_vip_packages', { location: locationId });
    const tiers = vip.packages.map((p) => `${p.name} ($${p.minimum} min, up to ${p.capacity})`).join(', ');
    reply = `For a bigger night at ${city} we've got ${tiers}. Celebrating something special?`;
  } else if (/offer|reward|birthday|free|perk|eclub|club/.test(text)) {
    const rw = call('get_rewards', {});
    const offers = rw.offers.map((o) => o.name).join(', ');
    reply = `You've got ${rw.offers.length} offers ready: ${offers}. Want me to save one to your wallet?`;
  } else {
    reply = `Howdy ${user.name.split(' ')[0]}! I'm your Whiskey Row host for ${city}. I can check what's on happy hour, order drinks to your tab with a pickup QR, book a table, find live music, or pull up your Riot Rewards. What are you in the mood for?`;
  }

  const { steps, action } = deriveActionAndSteps(trace);
  return { reply, steps, action, engine: 'mock' };
}

export async function runChat({ user, history, locationId }) {
  if (config.anthropicApiKey) {
    try {
      return await runWithClaude({ user, history, locationId });
    } catch (err) {
      // Never break the demo on an API hiccup — fall back to the deterministic host.
      console.error('[chat] Claude error, falling back to mock:', err.message);
      return { ...runMock({ user, history, locationId }), engine: 'mock-fallback', note: err.message };
    }
  }
  return runMock({ user, history, locationId });
}
