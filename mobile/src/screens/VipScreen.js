import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';

const HEROES = [
  ['#9c5a30', '#c98a3e'],
  ['#A75D1E', '#E0B24A'],
  ['#8C2C1D', '#E0B24A'],
];

export default function VipScreen() {
  const { colors, location, push, showToast } = useApp();
  const [data, setData] = useState(null);
  const [requested, setRequested] = useState(null);

  useEffect(() => {
    let alive = true;
    api.vip(location.id).then((r) => { if (alive) setData(r); }).catch(() => {});
    return () => { alive = false; };
  }, [location.id]);

  const packages = data?.packages || [];

  const onRequest = async (pkg) => {
    try {
      const res = await api.requestVip({ location_id: location.id, package_id: pkg.id, party_size: 8 });
      setRequested({ package: res.package, party_size: res.party_size });
      showToast('🍾', 'Request received', 'Our VIP host will text you to confirm');
    } catch (e) {
      showToast('⚠️', 'Could not request', e.message);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.ink }]}>{data?.title || 'VIP Bottle Service'}</Text>
        <Text style={[styles.sub, { color: colors.muted }]}>{location.city} · reserved tables & bottles</Text>

        {requested ? (
          <View style={[styles.requestCard, { borderColor: colors.amber, backgroundColor: colors.surface }]}>
            <Text style={{ fontSize: 34 }}>🍾</Text>
            <Text style={[styles.requestTitle, { color: colors.ink }]}>REQUEST RECEIVED</Text>
            <Text style={[styles.requestText, { color: colors.ink2 }]}>
              {requested.package} · party of {requested.party_size ?? '—'}{'\n'}Our VIP host will text you to confirm & take a deposit.
            </Text>
            <Pressable onPress={() => setRequested(null)} style={[styles.outlineBtn, { borderColor: colors.line }]}>
              <Text style={[styles.outlineBtnText, { color: colors.ink }]}>Browse packages</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 14, marginTop: 18 }}>
            {packages.map((pkg, i) => (
              <View
                key={pkg.id}
                style={[styles.pkgCard, { borderColor: i === 1 ? colors.amber : colors.line, backgroundColor: colors.surface }]}
              >
                <LinearGradient
                  colors={HEROES[i % HEROES.length]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.hero}
                />
                <View style={{ padding: 16 }}>
                  <View style={styles.pkgTopRow}>
                    <Text style={[styles.pkgName, { color: colors.ink }]}>{pkg.name.toUpperCase()}</Text>
                    <Text style={[styles.pkgMin, { color: colors.amber }]}>${pkg.minimum.toLocaleString()}</Text>
                  </View>
                  <Text style={[styles.pkgCap, { color: colors.muted }]}>table minimum · up to {pkg.capacity} guests</Text>
                  <View style={{ marginTop: 11, gap: 6 }}>
                    {pkg.perks.map((perk) => (
                      <View key={perk} style={styles.perkRow}>
                        <Text style={{ color: colors.amber }}>✦</Text>
                        <Text style={[styles.perkText, { color: colors.ink2 }]}>{perk}</Text>
                      </View>
                    ))}
                  </View>
                  <Pressable onPress={() => onRequest(pkg)} style={[styles.requestBtn, { backgroundColor: colors.ink }]}>
                    <Text style={[styles.requestBtnText, { color: colors.bg }]}>REQUEST THIS TABLE</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        <Pressable onPress={() => push('private')} style={[styles.inquireRow, { borderColor: colors.line }]}>
          <Text style={[styles.inquireText, { color: colors.ink }]}>Hosting a private event? Inquire →</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.display, fontSize: 28 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },

  requestCard: { marginTop: 18, borderWidth: 1, borderRadius: 18, padding: 20, alignItems: 'center' },
  requestTitle: { fontFamily: FONTS.heading, fontSize: 18, marginTop: 8 },
  requestText: { fontFamily: FONTS.body, fontSize: 13.5, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  outlineBtn: { borderWidth: 1, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 20, marginTop: 14 },
  outlineBtnText: { fontFamily: FONTS.bodyBold, fontSize: 13 },

  pkgCard: { borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
  hero: { height: 96 },
  pkgTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  pkgName: { fontFamily: FONTS.heading, fontSize: 18, letterSpacing: 0.5 },
  pkgMin: { fontFamily: FONTS.display, fontSize: 20 },
  pkgCap: { fontFamily: FONTS.body, fontSize: 12, marginTop: 1 },
  perkRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  perkText: { fontFamily: FONTS.body, fontSize: 13 },
  requestBtn: { marginTop: 14, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  requestBtnText: { fontFamily: FONTS.heading, fontSize: 13, letterSpacing: 1 },

  inquireRow: { marginTop: 22, borderWidth: 1, borderRadius: 14, padding: 14 },
  inquireText: { fontFamily: FONTS.bodyBold, fontSize: 13.5, textAlign: 'center' },
});
