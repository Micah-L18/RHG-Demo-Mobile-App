import { Platform } from 'react-native';

// Demo payment methods. Apple Pay is the featured (default) method; the saved
// card is here so the confirm sheet shows a real method *selection*. This is a
// simulated wallet — no real charge is made — but it mirrors how a production
// integration (e.g. Stripe + PassKit) would slot in: pick a method, authorize,
// then place the order.
export const PAYMENT_METHODS = [
  { id: 'apple_pay', label: 'Apple Pay', detail: 'Touch ID / Face ID', kind: 'apple' },
  { id: 'card', label: 'Visa', detail: '•••• 4242', kind: 'card' },
];

export const DEFAULT_PAYMENT = 'apple_pay';

export function getPaymentMethod(id) {
  return PAYMENT_METHODS.find((m) => m.id === id) || PAYMENT_METHODS[0];
}

// One-line label for receipts/order screens, e.g. "Apple Pay" or "Visa •••• 4242".
export function paymentLabel(id) {
  const m = PAYMENT_METHODS.find((x) => x.id === id);
  if (!m) return 'Card';
  return m.kind === 'card' ? `${m.label} ${m.detail}` : m.label;
}

// The Apple Pay wordmark for the pay button. The Apple logo glyph (U+F8FF) only
// renders on Apple platforms, so fall back to plain text elsewhere to avoid a
// missing-glyph box.
export const APPLE_GLYPH = '';
export function applePayWordmark() {
  return Platform.OS === 'ios' ? `${APPLE_GLYPH} Pay` : 'Apple Pay';
}

// Small mark for the method-row icon tile: the Apple logo on iOS, a safe text
// fallback elsewhere (the loaded Google fonts don't carry U+F8FF).
export function applePayIcon() {
  return Platform.OS === 'ios' ? APPLE_GLYPH : 'Pay';
}
