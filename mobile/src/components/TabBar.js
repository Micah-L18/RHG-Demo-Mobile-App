import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { Icon } from './icons.js';
import { FONTS } from '../theme.js';

const TABS = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'menu', label: 'Menu', icon: 'cocktail' },
  { key: 'chat', label: 'AI', icon: 'aichat', center: true },
  { key: 'events', label: 'Events', icon: 'music' },
  { key: 'wallet', label: 'Orders', icon: 'ticket' },
];

// Which tab lights up for the current screen.
const ACTIVE_FOR = {
  home: 'home',
  menu: 'menu',
  order: 'menu',
  chat: 'chat',
  events: 'events',
  wallet: 'wallet',
  reservation: 'wallet',
  rewards: '',
  vip: 'home',
  private: 'home',
  profile: '',
};

export default function TabBar() {
  const { colors, screen, go } = useApp();
  const insets = useSafeAreaInsets();
  const activeKey = ACTIVE_FOR[screen] ?? '';

  return (
    <View
      style={[
        styles.bar,
        { backgroundColor: colors.surface, borderTopColor: colors.line, paddingBottom: Math.max(insets.bottom, 8) + 4 },
      ]}
    >
      {TABS.map((t) => {
        const active = t.key === activeKey;
        const color = active ? colors.amber : colors.muted;
        if (t.center) {
          return (
            <Pressable key={t.key} style={styles.tab} onPress={() => go(t.key)}>
              <View style={[styles.centerBtn, { backgroundColor: colors.amber }]}>
                <Icon name={t.icon} size={24} color="#fff" />
              </View>
            </Pressable>
          );
        }
        return (
          <Pressable key={t.key} style={styles.tab} onPress={() => go(t.key)}>
            <Icon name={t.icon} size={22} color={color} />
            <Text style={[styles.label, { color }]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 9,
    paddingHorizontal: 12,
  },
  tab: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  label: { fontFamily: FONTS.heading, fontSize: 9.5, letterSpacing: 0.5, textTransform: 'uppercase' },
  centerBtn: {
    width: 46,
    height: 46,
    borderRadius: 0,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -14,
    shadowColor: '#A75D1E',
    shadowOpacity: 0.5,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
});
