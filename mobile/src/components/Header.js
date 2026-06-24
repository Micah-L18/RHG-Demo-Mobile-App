import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { FONTS } from '../theme.js';
import { Pin } from './icons.js';
import WhiskeyRowLogo from './WhiskeyRowLogo.js';

export default function Header() {
  const { colors, location, user, go } = useApp();
  const insets = useSafeAreaInsets();
  const initial = (user?.name || 'C').trim().charAt(0).toUpperCase();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 8, backgroundColor: colors.bg }]}>
      {/* Single-venue demo — the chip is just a label, not a switcher. */}
      <View style={styles.side}>
        <View style={[styles.locChip, { backgroundColor: colors.surface, borderColor: colors.line }]}>
          <Pin size={11} color={colors.amber} />
          <Text style={[styles.locText, { color: colors.ink }]}>{location?.city}</Text>
        </View>
      </View>

      <Pressable onPress={() => go('home')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Home">
        <WhiskeyRowLogo height={30} color={colors.ink} />
      </Pressable>

      <View style={[styles.side, styles.sideRight]}>
        <Pressable
          onPress={() => go('profile')}
          style={[styles.avatar, { borderColor: colors.amber, backgroundColor: colors.surface2 }]}
        >
          <Text style={[styles.avatarText, { color: colors.ink }]}>{initial}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  // Equal-width sides so the logo sits dead-center regardless of side widths.
  side: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  sideRight: { justifyContent: 'flex-end' },
  locChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderRadius: 0,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  locText: { fontFamily: FONTS.bodyXBold, fontSize: 11 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 0,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.headingBold, fontSize: 15 },
});
