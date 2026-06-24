import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setToken } from '../api.js';
import { PALETTES } from '../theme.js';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);
export const useTheme = () => {
  const { colors, theme } = useApp();
  return { colors, theme };
};

const TOKEN_KEY = 'wr.token';
const THEME_KEY = 'wr.theme';
const CHAT_KEY = 'wr.chat';

export function AppProvider({ children }) {
  const [booting, setBooting] = useState(true);
  const [token, setTok] = useState(null);
  const [user, setUser] = useState(null);
  const [locations, setLocations] = useState([]);
  const [locationId, setLocationId] = useState('scottsdale');
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState('dark');
  const [locSheetOpen, setLocSheetOpen] = useState(false);

  // AI chat log — persisted so the conversation survives tab switches & restarts
  const [chatMessages, setChatMessages] = useState([]);

  // order confirmation gate — every order (chat or menu) passes through here
  const [orderDraft, setOrderDraft] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const onPlacedRef = useRef(null);

  // booking confirmation gate — AI-staged bookings (dining / table / vip / private)
  const [bookingDraft, setBookingDraft] = useState(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const onBookedRef = useRef(null);

  // lightweight navigation
  const [screen, setScreen] = useState('home');
  const [params, setParams] = useState({});
  const historyRef = useRef([]);

  const toastTimer = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_KEY);
        if (savedTheme) setTheme(savedTheme);
        const savedChat = await AsyncStorage.getItem(CHAT_KEY);
        if (savedChat) {
          try { setChatMessages(JSON.parse(savedChat)); } catch { /* ignore corrupt log */ }
        }
        const locs = await api.locations().then((r) => r.locations).catch(() => []);
        if (locs.length) setLocations(locs);
        const saved = await AsyncStorage.getItem(TOKEN_KEY);
        if (saved) {
          setToken(saved);
          setTok(saved);
          const me = await api.me().then((r) => r.user).catch(() => null);
          if (me) {
            setUser(me);
            if (me.home_location) setLocationId(me.home_location);
          } else {
            await AsyncStorage.removeItem(TOKEN_KEY);
            setTok(null);
            setToken(null);
          }
        }
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  // persist the chat log on every change (skip during boot so we don't clobber
  // the saved log with the initial empty state before it has loaded)
  useEffect(() => {
    if (booting) return;
    AsyncStorage.setItem(CHAT_KEY, JSON.stringify(chatMessages)).catch(() => {});
  }, [chatMessages, booting]);

  const clearChat = useCallback(() => {
    setChatMessages([]);
    AsyncStorage.removeItem(CHAT_KEY).catch(() => {});
  }, []);

  const showToast = useCallback((icon, title, sub) => {
    setToast({ icon, title, sub });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3600);
  }, []);

  const login = useCallback(async () => {
    const { token: tok, user: u } = await api.login({});
    await AsyncStorage.setItem(TOKEN_KEY, tok);
    setToken(tok);
    setTok(tok);
    setUser(u);
    if (u.home_location) setLocationId(u.home_location);
    historyRef.current = [];
    setScreen('home');
    setParams({});
    if (!locations.length) {
      api.locations().then((r) => setLocations(r.locations)).catch(() => {});
    }
  }, [locations.length]);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setTok(null);
    setUser(null);
    setCart([]);
    setChatMessages([]);
    await AsyncStorage.removeItem(CHAT_KEY);
    historyRef.current = [];
    setScreen('home');
  }, []);

  // navigation: go() = root/tab (clears stack); push() = stacked; back() = pop
  const go = useCallback((next, p = {}) => {
    historyRef.current = [];
    setScreen(next);
    setParams(p);
  }, []);
  const push = useCallback((next, p = {}) => {
    historyRef.current.push({ screen, params });
    setScreen(next);
    setParams(p);
  }, [screen, params]);
  const back = useCallback(() => {
    const prev = historyRef.current.pop();
    if (prev) { setScreen(prev.screen); setParams(prev.params); }
    else { setScreen('home'); setParams({}); }
  }, []);

  const setLocation = useCallback((id) => setLocationId(id), []);

  const addToCart = useCallback((item) => {
    setCart((c) => {
      const ex = c.find((i) => i.slug === item.slug);
      if (ex) return c.map((i) => (i.slug === item.slug ? { ...i, qty: i.qty + 1 } : i));
      return [...c, { slug: item.slug, name: item.name, unit: item.price_now ?? item.price, qty: 1 }];
    });
  }, []);
  const clearCart = useCallback(() => setCart([]), []);

  // Open the confirm modal for a priced draft. onPlaced(order) fires after the
  // guest confirms and the order is actually placed on the server.
  const requestOrderConfirm = useCallback((draft, onPlaced) => {
    onPlacedRef.current = onPlaced || null;
    setOrderDraft(draft);
  }, []);

  const closeOrderConfirm = useCallback(() => {
    setOrderDraft(null);
    setPlacingOrder(false);
    onPlacedRef.current = null;
  }, []);

  const confirmOrder = useCallback(async (paymentMethod = 'apple_pay') => {
    if (!orderDraft || placingOrder) return null;
    setPlacingOrder(true);
    try {
      const { order } = await api.placeOrder({
        location_id: orderDraft.location_id,
        items: orderDraft.items.map((i) => ({ slug: i.slug, qty: i.qty })),
        payment_method: paymentMethod,
      });
      const cb = onPlacedRef.current;
      onPlacedRef.current = null;
      setOrderDraft(null);
      setPlacingOrder(false);
      cb?.(order);
      return order;
    } catch (e) {
      setPlacingOrder(false);
      showToast('warning', 'Could not place order', e.message);
      return null;
    }
  }, [orderDraft, placingOrder, showToast]);

  // Open the booking confirm sheet for an AI-staged draft. onBooked(draft, result)
  // fires after the guest confirms and the booking is actually created.
  const requestBookingConfirm = useCallback((draft, onBooked) => {
    onBookedRef.current = onBooked || null;
    setBookingDraft(draft);
  }, []);

  const closeBookingConfirm = useCallback(() => {
    setBookingDraft(null);
    setBookingBusy(false);
    onBookedRef.current = null;
  }, []);

  const confirmBooking = useCallback(async () => {
    if (!bookingDraft || bookingBusy) return null;
    setBookingBusy(true);
    try {
      const d = bookingDraft;
      let res;
      if (d.booking_kind === 'dining') res = await api.createReservation(d.commit);
      else if (d.booking_kind === 'table') res = await api.bookTableService(d.commit.event_id, d.commit);
      else if (d.booking_kind === 'vip') res = await api.requestVip(d.commit);
      else if (d.booking_kind === 'private') res = await api.privateEvent(d.commit);
      else throw new Error('Unknown booking type');

      if (res && res.ok === false) {
        setBookingBusy(false);
        showToast('warning', 'Could not book', res.error || 'Please try again');
        return null;
      }
      const cb = onBookedRef.current;
      onBookedRef.current = null;
      setBookingDraft(null);
      setBookingBusy(false);
      cb?.(d, res);
      return res;
    } catch (e) {
      setBookingBusy(false);
      showToast('warning', 'Could not book', e.message);
      return null;
    }
  }, [bookingDraft, bookingBusy, showToast]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'light' ? 'dark' : 'light';
      AsyncStorage.setItem(THEME_KEY, next);
      return next;
    });
  }, []);

  const colors = PALETTES[theme];
  const location = useMemo(
    () => locations.find((l) => l.id === locationId) || locations[0] || { id: locationId, city: 'Scottsdale', state: 'AZ', has_dining: true, happy_hour: { active: true, endLabel: '6:00 PM' } },
    [locations, locationId]
  );
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.unit * i.qty, 0);

  const value = {
    booting,
    authed: !!token,
    token,
    user,
    locations,
    locationId,
    location,
    setLocation,
    cart,
    cartCount,
    cartTotal,
    addToCart,
    clearCart,
    orderDraft,
    placingOrder,
    requestOrderConfirm,
    confirmOrder,
    closeOrderConfirm,
    bookingDraft,
    bookingBusy,
    requestBookingConfirm,
    confirmBooking,
    closeBookingConfirm,
    chatMessages,
    setChatMessages,
    clearChat,
    toast,
    showToast,
    locSheetOpen,
    openLocations: () => setLocSheetOpen(true),
    closeLocations: () => setLocSheetOpen(false),
    theme,
    colors,
    toggleTheme,
    screen,
    params,
    go,
    push,
    back,
    login,
    logout,
    refreshUser: () => api.me().then((r) => setUser(r.user)).catch(() => {}),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
