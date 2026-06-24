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

export function AppProvider({ children }) {
  const [booting, setBooting] = useState(true);
  const [token, setTok] = useState(null);
  const [user, setUser] = useState(null);
  const [locations, setLocations] = useState([]);
  const [locationId, setLocationId] = useState('scottsdale');
  const [cart, setCart] = useState([]);
  const [toast, setToast] = useState(null);
  const [theme, setTheme] = useState('light');
  const [locSheetOpen, setLocSheetOpen] = useState(false);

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
