import React from 'react';
import Svg, { Path, Circle, Rect, Line } from 'react-native-svg';

// Clean, single-weight line icons (24×24, rounded joins) used across the app in
// place of emoji. Stroke/fill inherit from the root <Svg>, so each icon just
// declares geometry. Use <Icon name="…" size color /> for data-driven icons
// (menu items, offers, toasts) or import a component directly.

const INK = '#241710';

function S({ size = 22, color = INK, sw = 1.8, fill = 'none', children }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="square" strokeLinejoin="miter">
      {children}
    </Svg>
  );
}

// ─────────────────────────── Navigation / UI ───────────────────────────
export const Chevron = ({ dir = 'right', size = 18, color = '#917A5C' }) => {
  const paths = { right: 'M9 6l6 6-6 6z', left: 'M15 6l-6 6 6 6z', down: 'M7 10l5 5 5-5z', up: 'M7 14l5-5 5 5z' };
  return <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}><Path d={paths[dir]} /></Svg>;
};

export const Pin = (p) => (
  <S {...p}><Path d="M12 21s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12z" /><Circle cx="12" cy="9" r="2.6" /></S>
);
const Home = (p) => (<S {...p}><Path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" /><Path d="M9.5 21v-6h5v6" /></S>);
const Music = (p) => (<S {...p}><Path d="M9 18V6l9-1.6V16" /><Circle cx="6.5" cy="18" r="2.5" /><Circle cx="15.5" cy="16" r="2.5" /></S>);
const Gift = (p) => (<S {...p}><Rect x="4" y="10" width="16" height="10.5" rx="0" /><Rect x="3" y="7" width="18" height="3.5" rx="0" /><Line x1="12" y1="7" x2="12" y2="20.5" /><Path d="M12 7C12 7 11 3.6 9 4.1 7.4 4.5 8.6 7 12 7z" /><Path d="M12 7C12 7 13 3.6 15 4.1 16.6 4.5 15.4 7 12 7z" /></S>);
const Calendar = (p) => (<S {...p}><Rect x="4" y="5" width="16" height="16" rx="0" /><Line x1="4" y1="9.5" x2="20" y2="9.5" /><Line x1="8" y1="3" x2="8" y2="6.5" /><Line x1="16" y1="3" x2="16" y2="6.5" /></S>);
const Bottle = (p) => (<S {...p}><Path d="M10 2.5h4V5l1 3v12a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V8l1-3z" /><Line x1="10" y1="5" x2="14" y2="5" /><Rect x="9.4" y="12.5" width="5.2" height="4.2" rx="0" /></S>);
const Book = (p) => (<S {...p}><Path d="M5 5c2-.5 5-.5 7 1 2-1.5 5-1.5 7-1v13c-2-.5-5-.5-7 1-2-1.5-5-1.5-7-1z" /><Line x1="12" y1="6" x2="12" y2="19" /></S>);
const Receipt = (p) => (<S {...p}><Path d="M6 3h12v18l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3L6 21z" /><Line x1="9" y1="8" x2="15" y2="8" /><Line x1="9" y1="11.5" x2="15" y2="11.5" /><Line x1="9" y1="15" x2="13" y2="15" /></S>);
const Party = ({ color = INK, ...p }) => (<S color={color} {...p}><Path d="M3 21l6-12 6 6z" /><Path d="M9 9l2 2M12 6.5l1.5 1.5" /><Circle cx="18" cy="4" r="1" fill={color} /><Circle cx="20" cy="9" r="1" fill={color} /><Circle cx="15" cy="3.5" r="1" fill={color} /></S>);
const Moon = ({ color = INK, ...p }) => (<S color={color} {...p}><Path fill={color} d="M20 13.8A7.5 7.5 0 1 1 10.2 4 6 6 0 0 0 20 13.8z" /></S>);
const Bell = (p) => (<S {...p}><Path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z" /><Path d="M10 18a2 2 0 0 0 4 0" /></S>);
const Message = (p) => (<S {...p}><Path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 4v-4H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" /></S>);
const Mail = (p) => (<S {...p}><Rect x="3" y="5" width="18" height="14" rx="0" /><Path d="M4 7l8 6 8-6" /></S>);
const Check = (p) => (<S {...p}><Path d="M5 12.5l5 5 9-11" /></S>);
const Close = (p) => (<S {...p}><Path d="M6 6l12 12M18 6L6 18" /></S>);
const Gear = (p) => (<S {...p}><Circle cx="12" cy="12" r="3.2" /><Path d="M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.2 5.2 7 7M17 17l1.8 1.8M18.8 5.2 17 7M7 17l-1.8 1.8" /></S>);
const Star = ({ color = INK, ...p }) => (<S color={color} {...p}><Path fill={color} d="M12 3l2.6 5.6 6.1.8-4.4 4.2 1.1 6L12 16.7 6.6 19.6l1.1-6L3.3 9.4l6.1-.8z" /></S>);
const Badge = (p) => (<S {...p}><Path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" /><Path d="M9 11.5l2.2 2.2L15.5 9" /></S>);
const Card = (p) => (<S {...p}><Rect x="3" y="5" width="18" height="14" rx="0" /><Line x1="3" y1="9.5" x2="21" y2="9.5" /><Line x1="6.5" y1="14" x2="11" y2="14" /></S>);
const Warning = ({ color = INK, ...p }) => (<S color={color} {...p}><Path d="M12 4l9.5 16H2.5z" /><Line x1="12" y1="10" x2="12" y2="14.5" /><Circle cx="12" cy="17.2" r="0.9" fill={color} /></S>);
const Camera = (p) => (<S {...p}><Path d="M4 8h3.5L9 6h6l1.5 2H20a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" /><Circle cx="12" cy="13" r="3.4" /></S>);
const Cake = ({ color = INK, ...p }) => (<S color={color} {...p}><Path d="M4 21h16v-7a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z" /><Path d="M4 14c1.3 1.5 2.7 1.5 4 0 1.3 1.5 2.7 1.5 4 0 1.3 1.5 2.7 1.5 4 0" /><Line x1="12" y1="6" x2="12" y2="12" /><Circle cx="12" cy="4.4" r="1.1" fill={color} /></S>);
const Clipboard = (p) => (<S {...p}><Rect x="5" y="4" width="14" height="17" rx="0" /><Rect x="9" y="2.5" width="6" height="3" rx="0" /><Line x1="8.5" y1="10" x2="15.5" y2="10" /><Line x1="8.5" y1="13.5" x2="15.5" y2="13.5" /><Line x1="8.5" y1="17" x2="13" y2="17" /></S>);
const Boot = (p) => (<S {...p}><Path d="M9 3h3v9l5 2a3 3 0 0 1 2 2.8V20H9z" /><Path d="M9 20H6a1 1 0 0 1-1-1v-2h4" /><Line x1="12" y1="13.5" x2="9" y2="13.5" /></S>);
const Send = (p) => (<S {...p}><Path d="M12 5v14" /><Path d="M6 11l6-6 6 6" /></S>);
const Search = (p) => (<S {...p}><Circle cx="11" cy="11" r="6.5" /><Path d="M16 16l4.8 4.8" /></S>);
const Ticket = (p) => (<S {...p}><Path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2 2 2 0 0 0 0 4 2 2 0 0 1 0 4 2 2 0 0 1-2 2H6a2 2 0 0 1-2-2 2 2 0 0 0 0-4 2 2 0 0 1 0-4z" /><Line x1="14" y1="5.5" x2="14" y2="18.5" strokeDasharray="1.6 2" /></S>);
const Hat = (p) => (<S {...p}><Path d="M7 13c0-5 1.6-7 5-7s5 2 5 7" /><Path d="M3.5 13.5C6 15.2 9 16 12 16s6-.8 8.5-2.5c0 0-1.5-.5-3.5-.5H7c-2 0-3.5.5-3.5.5z" /></S>);
// AI chat: a hard-edged speech bubble with a four-point "spark" — the modern
// shorthand for AI, drawn with sharp corners to match the squared UI.
const AiChat = ({ size = 22, color = INK }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="square" strokeLinejoin="miter">
    <Path d="M3 4h18v12H8l-4 4v-4H3z" />
    <Path d="M12 6 L13.3 9.2 L16.5 10.5 L13.3 11.8 L12 15 L10.7 11.8 L7.5 10.5 L10.7 9.2 Z" fill={color} stroke="none" />
  </Svg>
);

// ─────────────────────────── Drinks ───────────────────────────
const Highball = (p) => (<S {...p}><Path d="M8 3h8l-1 17a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z" /><Line x1="8.4" y1="8" x2="15.6" y2="8" /></S>);
const Rocks = (p) => (<S {...p}><Path d="M6 8h12l-1 11a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z" /><Line x1="6.5" y1="12.5" x2="17.5" y2="12.5" /></S>);
const Cocktail = (p) => (<S {...p}><Path d="M4 5h16" /><Path d="M4 5l8 8 8-8" /><Path d="M12 13v7" /><Path d="M8 20h8" /></S>);
const Beer = (p) => (<S {...p}><Path d="M6 8h9v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z" /><Path d="M15 10h2.5a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H15" /><Path d="M6 8c0-2 2-3 4.5-3S15 6 15 8" /></S>);
const Can = (p) => (<S {...p}><Rect x="8" y="4" width="8" height="16" rx="0" /><Line x1="8.4" y1="7.5" x2="15.6" y2="7.5" /></S>);
const Wine = (p) => (<S {...p}><Path d="M8 4h8c0 5-2.5 7-4 7s-4-2-4-7z" /><Path d="M12 11v8" /><Path d="M8.5 20h7" /></S>);
const Champagne = ({ color = INK, ...p }) => (<S color={color} {...p}><Path d="M9.5 3h5l-1 9a1.5 1.5 0 0 1-3 0z" /><Path d="M12 13.5V20" /><Path d="M9.5 20h5" /><Circle cx="17" cy="6" r="0.8" fill={color} /><Circle cx="18.5" cy="9.5" r="0.8" fill={color} /></S>);
const Coffee = (p) => (<S {...p}><Path d="M5 8h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" /><Path d="M16 9h2.5a2.5 2.5 0 0 1 0 5H16" /><Path d="M8.5 3c.8.8-.8 1.6 0 2.5M12 3c.8.8-.8 1.6 0 2.5" /></S>);

// ─────────────────────────── Food ───────────────────────────
const Cheese = ({ color = INK, ...p }) => (<S color={color} {...p}><Path d="M3 16L18 8l2 8z" /><Circle cx="9" cy="14" r="0.9" fill={color} /><Circle cx="14" cy="13" r="0.9" fill={color} /></S>);
const Bowl = (p) => (<S {...p}><Path d="M3 11h18a9 9 0 0 1-18 0z" /><Path d="M8.5 8c0-1.3 1-1.8 1-3M12 7.5c0-1.3 1-1.8 1-3" /></S>);
const Pretzel = (p) => (<S {...p}><Path d="M7 17C3 13 5 7.5 9 9.5c2 1 2 1 3 2 1-1 1-1 3-2 4-2 6 3.5 2 7.5" /><Path d="M9 9.5l6 7.5M15 9.5l-6 7.5" /></S>);
const Drumstick = (p) => (<S {...p}><Path d="M14 4a5 5 0 0 0-5.2 7.6L6 14.4a1.9 1.9 0 1 0 1.6 1.6l2.8-2.8A5 5 0 0 0 14 4z" /><Path d="M5.5 16.2L4 17.7" /></S>);
const Burger = (p) => (<S {...p}><Path d="M5 10a7 6 0 0 1 14 0z" /><Line x1="5" y1="13" x2="19" y2="13" /><Path d="M5.5 13h13a6.5 4 0 0 1-13 0z" /></S>);
const Fish = ({ color = INK, ...p }) => (<S color={color} {...p}><Path d="M3 12C7 6 15 6 18 12 15 18 7 18 3 12z" /><Path d="M18 12l4-4v8z" /><Circle cx="8" cy="11" r="0.9" fill={color} /></S>);
const Steak = (p) => (<S {...p}><Path d="M5 10C5 6 12 5 15.5 7 19.5 9.3 20 15 16 17 11 19.3 5 16 5 12z" /><Path d="M16 7l2-2" /><Path d="M9 11c2 1.5 4 1.5 6 .5" /></S>);
const Sandwich = (p) => (<S {...p}><Path d="M3 8l9-4 9 4-9 4z" /><Path d="M5 11l7 3 7-3" /></S>);
const Wrap = (p) => (<S {...p}><Path d="M6 17L17 5a3 3 0 0 1 4 2L10 19a3 3 0 0 1-4-2z" /><Path d="M9 9l3 1M12 13l3 1" /></S>);
const Salad = (p) => (<S {...p}><Path d="M3.5 12h17a8.5 7 0 0 1-17 0z" /><Circle cx="8.5" cy="9.5" r="2.2" /><Circle cx="12.5" cy="8.5" r="2.4" /><Circle cx="16" cy="9.5" r="2.2" /></S>);
const Fries = (p) => (<S {...p}><Path d="M7 9h10l-1.3 10a1 1 0 0 1-1 .9H9.3a1 1 0 0 1-1-.9z" /><Path d="M8 9V5M11 9V4M14 9V4.5M16.4 9V5.5" /><Line x1="7.4" y1="12.5" x2="16.6" y2="12.5" /></S>);
const Dessert = ({ color = INK, ...p }) => (<S color={color} {...p}><Path d="M5 20L12 7l7 13z" /><Path d="M8.2 14h7.6" /><Circle cx="12" cy="8.8" r="1.2" fill={color} /></S>);
const Egg = ({ color = INK, ...p }) => (<S color={color} {...p}><Path d="M9 5C5.5 5 4.5 9 6.3 11 4.5 13 6.3 16.5 9 15.7 11 18.5 16 17.6 16 14c3.7-.8 3-5.6 0-5.6C16 4.6 11.2 3.4 9 5z" /><Circle cx="11.5" cy="11.8" r="2.6" fill={color} /></S>);
const Waffle = (p) => (<S {...p}><Rect x="5" y="5" width="14" height="14" rx="0" /><Line x1="5" y1="9.7" x2="19" y2="9.7" /><Line x1="5" y1="14.3" x2="19" y2="14.3" /><Line x1="9.7" y1="5" x2="9.7" y2="19" /><Line x1="14.3" y1="5" x2="14.3" y2="19" /></S>);
const Toast = (p) => (<S {...p}><Path d="M6 9a3 3 0 0 1-1-3c0-2 3-3 7-3s7 1 7 3a3 3 0 0 1-1 3v10a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z" /></S>);

const REGISTRY = {
  // ui
  home: Home, music: Music, gift: Gift, calendar: Calendar, bottle: Bottle, book: Book,
  receipt: Receipt, party: Party, moon: Moon, bell: Bell, message: Message, mail: Mail,
  check: Check, close: Close, gear: Gear, star: Star, badge: Badge, card: Card,
  warning: Warning, camera: Camera, cake: Cake, clipboard: Clipboard, boot: Boot,
  send: Send, ticket: Ticket, hat: Hat, pin: Pin, search: Search, aichat: AiChat,
  // drinks
  highball: Highball, rocks: Rocks, cocktail: Cocktail, beer: Beer, can: Can, wine: Wine,
  champagne: Champagne, coffee: Coffee,
  // food
  cheese: Cheese, bowl: Bowl, pretzel: Pretzel, drumstick: Drumstick, burger: Burger,
  fish: Fish, steak: Steak, sandwich: Sandwich, wrap: Wrap, salad: Salad, fries: Fries,
  dessert: Dessert, egg: Egg, waffle: Waffle, toast: Toast,
};

// Resolve an icon by name. Falls back to a neutral glass so a missing/unknown
// name never crashes the UI.
export function Icon({ name, size = 22, color = INK }) {
  const Cmp = REGISTRY[name] || Rocks;
  return <Cmp size={size} color={color} />;
}
