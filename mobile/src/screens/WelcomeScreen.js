import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { Icon } from '../components/icons.js';
import { FONTS } from '../theme.js';

export default function WelcomeScreen() {
  const { colors, login } = useApp();
  const insets = useSafeAreaInsets();
  const [phone, setPhone] = useState('(480) 555-0117');
  const [busy, setBusy] = useState(false);

  const go = async () => {
    if (busy) return;
    setBusy(true);
    try { await login(); } catch (e) { setBusy(false); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#2a1a0f' }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} bounces={false}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: '#2a1a0f' }]} />
        <View style={[styles.hero, { paddingTop: insets.top + 90 }]}>
          <Text style={styles.kicker}>DIERKS BENTLEY'S</Text>
          <Text style={styles.title}>WHISKEY{'\n'}ROW</Text>
          <View style={styles.eddRow}>
            <View style={styles.eddLine} />
            <Text style={styles.edd}>EAT · DRINK · DANCE</Text>
            <View style={styles.eddLine} />
          </View>
        </View>

        <View style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 30 }]}>
          <Text style={[styles.sheetTitle, { color: colors.ink }]}>START YOUR NIGHT</Text>
          <Text style={[styles.sheetBody, { color: colors.ink2 }]}>
            Sign in to order drinks, book tables, and unlock Riot Rewards across all four venues.
          </Text>

          <Text style={[styles.fieldLabel, { color: colors.muted }]}>MOBILE NUMBER</Text>
          <View style={styles.phoneRow}>
            <View style={[styles.cc, { backgroundColor: colors.surface2, borderColor: colors.line }]}>
              <Text style={[styles.ccText, { color: colors.ink }]}>+1</Text>
            </View>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={[styles.phoneInput, { backgroundColor: colors.surface2, borderColor: colors.line, color: colors.ink }]}
              placeholderTextColor={colors.muted}
            />
          </View>

          <Pressable onPress={go} style={({ pressed }) => [styles.primaryBtn, { backgroundColor: colors.amber, opacity: pressed || busy ? 0.85 : 1 }]}>
            <Text style={[styles.primaryText, { color: colors.onAmber }]}>{busy ? 'SIGNING IN…' : 'SEND ME A CODE'}</Text>
          </Pressable>

          <View style={styles.orRow}>
            <View style={[styles.orLine, { backgroundColor: colors.line }]} />
            <Text style={[styles.orText, { color: colors.muted }]}>or</Text>
            <View style={[styles.orLine, { backgroundColor: colors.line }]} />
          </View>

          <Pressable onPress={go} style={[styles.secondaryBtn, { borderColor: colors.line }]}>
            <Text style={[styles.secondaryText, { color: colors.ink }]}>Continue with email magic link</Text>
          </Pressable>

          <View style={styles.gateRow}>
            <View style={[styles.gateChip, { backgroundColor: colors.chip, borderColor: colors.line }]}>
              <Icon name="badge" size={14} color={colors.ink2} />
              <Text style={[styles.gateText, { color: colors.ink2 }]}>21+ · ID verified at the door</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 24, paddingBottom: 40, alignItems: 'center' },
  kicker: { fontFamily: FONTS.headingMed, letterSpacing: 5, fontSize: 13, color: '#F4EBDB', opacity: 0.85 },
  title: { fontFamily: FONTS.display, fontSize: 62, lineHeight: 58, letterSpacing: 1, color: '#F4EBDB', textAlign: 'center', marginTop: 6, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 24, textShadowOffset: { width: 0, height: 4 } },
  eddRow: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 14 },
  eddLine: { width: 26, height: 1, backgroundColor: '#E6A23C' },
  edd: { fontFamily: FONTS.headingMed, letterSpacing: 3, fontSize: 11, color: '#F4EBDB', opacity: 0.8 },
  sheet: { borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingHorizontal: 26, paddingTop: 30 },
  sheetTitle: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 22 },
  sheetBody: { fontFamily: FONTS.body, fontSize: 14, marginTop: 7, marginBottom: 20, lineHeight: 20 },
  fieldLabel: { fontFamily: FONTS.headingMed, fontSize: 11, letterSpacing: 1.5, marginBottom: 8 },
  phoneRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  cc: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 0, paddingHorizontal: 13 },
  ccText: { fontFamily: FONTS.bodyBold, fontSize: 14 },
  phoneInput: { flex: 1, borderWidth: 1, borderRadius: 0, paddingHorizontal: 15, paddingVertical: 14, fontFamily: FONTS.bodySemi, fontSize: 15 },
  primaryBtn: { borderRadius: 0, paddingVertical: 16, alignItems: 'center', shadowColor: '#A75D1E', shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 4 },
  primaryText: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 15 },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 18 },
  orLine: { flex: 1, height: 1 },
  orText: { fontFamily: FONTS.body, fontSize: 12 },
  secondaryBtn: { borderWidth: 1, borderRadius: 0, paddingVertical: 14, alignItems: 'center' },
  secondaryText: { fontFamily: FONTS.bodyBold, fontSize: 14 },
  gateRow: { alignItems: 'center', marginTop: 18 },
  gateChip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderRadius: 0, paddingVertical: 5, paddingHorizontal: 10 },
  gateText: { fontFamily: FONTS.bodyBold, fontSize: 12 },
});
