import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { FONTS } from '../theme.js';
import { Pin, Chevron } from './icons.js';

export default function Header() {
  const { colors, location, user, openLocations, go } = useApp();
  const insets = useSafeAreaInsets();
  const initial = (user?.name || 'C').trim().charAt(0).toUpperCase();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 8, backgroundColor: colors.bg }]}>
      <Pressable
        onPress={openLocations}
        style={[styles.locChip, { backgroundColor: colors.surface, borderColor: colors.line }]}
      >
        <Pin color={colors.amber} />
        <Text style={[styles.locText, { color: colors.ink }]}>{location?.city}</Text>
        <Chevron dir="down" size={11} color={colors.muted} />
      </Pressable>

      <Text style={[styles.brand, { color: colors.muted }]}>WHISKEY ROW</Text>

      <Pressable
        onPress={() => go('profile')}
        style={[styles.avatar, { borderColor: colors.amber, backgroundColor: colors.surface2 }]}
      >
        <Text style={[styles.avatarText, { color: colors.ink }]}>{initial}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  locChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 22,
    paddingVertical: 7,
    paddingHorizontal: 13,
  },
  locText: { fontFamily: FONTS.bodyXBold, fontSize: 13.5 },
  brand: { fontFamily: FONTS.heading, letterSpacing: 3, fontSize: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.headingBold, fontSize: 15 },
});
