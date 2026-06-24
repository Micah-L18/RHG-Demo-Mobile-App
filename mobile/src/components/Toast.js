import React, { useEffect, useRef } from 'react';
import { Animated, View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { Icon } from './icons.js';
import { FONTS } from '../theme.js';

export default function Toast() {
  const { toast, colors } = useApp();
  const insets = useSafeAreaInsets();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: toast ? 1 : 0,
      duration: toast ? 360 : 240,
      useNativeDriver: true,
    }).start();
  }, [toast, anim]);

  if (!toast) return null;

  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [-140, 0] });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.wrap,
        { top: insets.top + 50, opacity: anim, transform: [{ translateY }] },
      ]}
    >
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line, borderLeftColor: colors.amber }]}>
        <View style={[styles.icon, { backgroundColor: colors.amber }]}>
          <Icon name={toast.icon} size={20} color={colors.onAmber} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.ink }]}>{toast.title}</Text>
          {!!toast.sub && <Text style={[styles.sub, { color: colors.ink2 }]}>{toast.sub}</Text>}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 12, right: 12, zIndex: 100 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 0,
    padding: 13,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  icon: { width: 38, height: 38, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: FONTS.bodyXBold, fontSize: 14 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 1 },
});
