# Whiskey Row — AI-Assisted Guest Experience (Demo)

A full-stack demo for **Dierks Bentley's Whiskey Row** (a Riot Hospitality Group brand): a mobile guest app where an authenticated, location-aware **Claude AI host** can drive every venue service — order drinks, check happy hour, book tables, browse VIP bottle service, find live music, capture private-event leads, and manage Riot Rewards — through tool calling.

- **Mobile:** React Native (Expo) — matches the Whiskey Row design system (amber/cream, Anton/Oswald/Hanken Grotesk), light + dark themes.
- **Backend:** Node + Express + SQLite (`better-sqlite3`).
- **AI:** Claude with a full tool registry (auth-scoped + location-aware). Falls back to a deterministic host so the demo runs with **zero config**.
- **Real-time:** WebSocket order-status updates + signed/expiring QR pickup tokens.

> One deliberate change from the original spec: **there is no points system.** Riot Rewards is offers + members-only invites + comms preferences (birthday gift, email/SMS), matching how the program actually works.

---

## Architecture

```
React Native (Expo)                Node + Express                 SQLite
┌──────────────────┐   REST/WS    ┌────────────────────┐        ┌──────────┐
│  10 screens       │ ───────────▶ │  /api/* routes      │ ─────▶ │ whiskey- │
│  AI chat UI       │              │  status engine + ws │        │ row.db   │
│  QR + live status │ ◀─────────── │  signed QR tokens   │        └──────────┘
└──────────────────┘   order      └─────────┬──────────┘
                       updates                │ tool_use
                                    ┌──────────▼───────────┐
                                    │  Claude (tool router) │ auth-scoped,
                                    │  + mock fallback      │ location-aware
                                    └──────────┬───────────┘
                   menu · happyhour · order · reservation · vip · events · private · rewards
```

The chat endpoint runs a multi-step agent loop: `tool_use → execute → tool_result → … → final answer`. Tools always act as the logged-in user and resolve to their home location, so the AI can't act across accounts and is always location-scoped.

---

## Feature modules

| # | Module | What's built | Claude tools |
|---|--------|--------------|--------------|
| 1 | **Auth & Profile** | Session login (demo magic-link), 21+ age gate, home location, profile | (chat is authenticated; every tool is identity-scoped) |
| 2 | **Menus + Happy Hour** | Per-location menu, live "is it happy hour now?" with auto-applied pricing | `get_menu`, `get_happy_hour` |
| 3 | **Drink Ordering** ⭐ | Cart → order → live status (`placed→preparing→ready→picked_up`) over WebSocket → signed **QR** → bartender scan | `order_drinks`, `get_order_status` |
| 4 | **Reservations** | Availability + create/cancel; Nashville correctly redirects to VIP | `check_reservation_availability`, `create_reservation`, `cancel_reservation` |
| 5 | **VIP Bottle Service** | Tiered packages (Wrangler/Bentley Booth/Headliner); request flow; "Table Service" naming in Nashville | `get_vip_packages`, `request_vip_table` |
| 6 | **Events & Live Music** | Per-location lineup + RSVP | `get_events`, `rsvp_event` |
| 7 | **Private Events** | Slot-filling lead capture (type/date/headcount/budget/contact) | `submit_private_event_inquiry` |
| 8 | **Riot Rewards** | Offers (redeem), members-only invites (RSVP), comms toggles — **no points** | `get_rewards`, `redeem_reward` |
| 9 | **AI Chat** | App-wide host with the full registry, tool chips, and navigation actions | *all of the above* |

Everything is **location-scoped**: 4 locations (Scottsdale AZ, Gilbert AZ, Nashville TN, Denver CO) with per-location menus, events, happy-hour windows, and feature availability.

---

## Quick start

### 1. Backend

```bash
cd server
cp .env.example .env        # optional — defaults work out of the box
npm install
npm start                   # http://localhost:4000  (WS at /ws)
```

The database is seeded automatically on first boot. Re-seed any time with `npm run seed`.

### 2. Mobile app

```bash
cd mobile
npm install
npm start                   # then press i / a, or scan the QR with Expo Go
```

**Point the app at your server** — edit `mobile/src/config.js` (or set `EXPO_PUBLIC_API_HOST`):
- iOS simulator / web → `localhost` works
- Android emulator → `10.0.2.2`
- Physical phone (Expo Go) → your computer's LAN IP (e.g. `192.168.1.42`)

Log in with any phone/email (it's a demo — you're signed in as the seeded guest, Cody Reyes).

### 3. AI chat (optional)

Without a key, chat uses a **deterministic host that still calls the real tools** (orders actually get placed, RSVPs toggle, etc.). To use Claude:

```bash
# in server/.env
ANTHROPIC_API_KEY=sk-ant-...
CHAT_MODEL=claude-opus-4-8     # or claude-sonnet-4-6 for lower cost
```

---

## Run with Docker

Deploy the whole demo (API + a static web build of the app) with one command:

```bash
cp .env.example .env        # optional — defaults work; add ANTHROPIC_API_KEY for Claude
docker compose up --build
```

- **App:** http://localhost:8081
- **API:** http://localhost:4000  (health at `/api/health`, WebSocket at `/ws`)

The database is seeded automatically and persists in the `whiskeyrow-data` volume
across restarts. Re-seed with `docker compose exec server npm run seed`.

Notes:
- `ANTHROPIC_API_KEY` is read at **runtime** — set it in `.env` and run
  `docker compose up -d` to enable Claude (no rebuild needed).
- The web app's API URL is baked at **build time** from `EXPO_PUBLIC_API_HOST` /
  `EXPO_PUBLIC_API_PORT`; for a remote host set those and `docker compose build web`.
- Native iOS/Android still run via Expo (see below) — only the web build is containerized.

---

## The 60-second demo

1. **Open the AI chat**, type *"Order me two Old Fashioneds."*
2. The host checks happy hour, places the order (happy-hour priced), and offers **"View order & QR →"**.
3. The order screen shows a **live status tracker** + a **QR code** (encodes a signed, 15-min token).
4. Tap **Advance status** → status flips to *Ready* and a **push-style notification** fires.
5. Tap **Bartender scan** → the signed QR is verified and the order flips to **Picked up**.

End-to-end this touches real-time, mobile, notifications, security, and AI tool orchestration.

---

## Senior-engineer details worth noting

- **Signed, expiring QR pickup tokens** (JWT, 15-min TTL) — the signature *is* the bartender's authorization (anti-fraud).
- **Identity-scoped tools** — the AI acts only as the logged-in guest; every tool call carries `user.id`.
- **Location-aware everything** — tools default to the guest's home location and respect per-location rules (no Nashville dining, happy-hour windows, "VIP Table Service" branding).
- **21+ age gate** on the account (nightlife compliance touch).
- **Prompt caching** — the static system prompt + tool registry sit behind a `cache_control` breakpoint to cut cost/latency on multi-turn chats.
- **Graceful AI fallback** — a Claude error never breaks the demo; it falls back to the deterministic host.
- **Model choice** — Opus for multi-tool orchestration (configurable to Sonnet); thinking left off for snappy chat latency.

---

## API surface (selected)

```
POST /api/auth/login                         → { token, user }
GET  /api/locations                          → all venues (+ live happy-hour)
GET  /api/locations/:id/menu?category=        → menu (happy-hour pricing applied)
GET  /api/locations/:id/happy-hour            → window + discounted items + active?
POST /api/orders                              → place order (returns signed QR)
GET  /api/orders/:publicId                    → status
POST /api/orders/:publicId/advance            → demo: advance status
POST /api/orders/scan { token }               → bartender: verify QR → picked_up
GET  /api/locations/:id/events                → events (+ rsvped)
POST /api/events/:id/rsvp                      → toggle RSVP
GET  /api/locations/:id/vip                    → VIP packages
POST /api/vip/request                          → VIP table request
GET  /api/locations/:id/reservations/availability
POST /api/reservations                         → book a table
GET  /api/rewards                              → offers + invites + comms (no points)
POST /api/rewards/offers/:id/redeem
POST /api/private-events                        → private-event inquiry
POST /api/chat { messages, location_id }       → { reply, steps, action }
WS   /ws?token=…   { subscribe: orderId }      → live order updates
```

---

## Project layout

```
server/                Express + SQLite API
  src/
    routes.js          all REST endpoints
    realtime.js        WebSocket order-status broadcast
    services/
      orders.js        order status engine (+ signed QR)
      domain.js        menu, events, vip, reservations, rewards, private
      happyhour.js     per-location happy-hour logic
      tools.js         Claude tool registry (auth-scoped, location-aware)
      chat.js          Claude agent loop + deterministic fallback
    data/seed-data.js  Whiskey Row catalog (locations, menu, events, …)

mobile/                Expo React Native app
  src/
    theme.js           design tokens (palettes + Google fonts)
    api.js             REST client
    realtime.js        WebSocket hook for live order status
    context/AppContext.js   auth + location + cart + navigation + toast
    components/        Header, TabBar, Toast, LocationSheet, icons
    screens/           Welcome, Home, Menu, Order, Chat, Events,
                       Rewards, Reservations, VIP, PrivateEvents, Profile
```
