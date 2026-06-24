import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext.js';
import { useOrderStatus } from '../realtime.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';
import { Chevron } from '../components/icons.js';

const STATUS = {
  placed: { label: 'Order placed', eta: '~5 min', step: 0 },
  preparing: { label: 'Bartender is making it', eta: '~3 min', step: 1 },
  ready: { label: 'Ready for pickup!', eta: 'Now', step: 2 },
  picked_up: { label: 'Picked up', eta: 'Done', step: 3 },
};
const STEPS = [['📝', 'Placed'], ['🥃', 'Making'], ['🔔', 'Ready'], ['✅', 'Got it']];

export default function OrderScreen() {
  const { colors, location, params, go, showToast } = useApp();
  const [order, setOrder] = useOrderStatus(params.order);
  const prevStatus = useRef(params.order?.status);

  useEffect(() => {
    if (!order) return;
    if (order.status !== prevStatus.current) {
      if (order.status === 'ready') showToast('🔔', 'Your order is ready!', `Order #${order.id} · show your QR at the bar`);
      if (order.status === 'picked_up') showToast('✅', 'Picked up — enjoy!', 'Cheers from your Whiskey Row host 🥃');
      prevStatus.current = order.status;
    }
  }, [order, showToast]);

  if (!order) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ color: colors.muted, fontFamily: FONTS.body }}>No active order.</Text>
        <Pressable onPress={() => go('menu')} style={{ marginTop: 12 }}>
          <Text style={{ color: colors.amber, fontFamily: FONTS.bodyBold }}>Browse the menu →</Text>
        </Pressable>
      </View>
    );
  }

  const s = STATUS[order.status] || STATUS.placed;
  const statusColor = order.status === 'placed' ? colors.muted : order.status === 'preparing' ? colors.amber : colors.green;
  const progress = `${(s.step / 3) * 100}%`;

  const advance = async () => {
    try { const { order: o } = await api.advanceOrder(order.id); setOrder(o); } catch (e) { showToast('⚠️', 'Could not advance', e.message); }
  };
  const scan = async () => {
    try { const { order: o } = await api.scanOrder(order.qr_token); setOrder(o); } catch (e) { showToast('⚠️', 'Scan failed', e.message); }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <Pressable onPress={() => go('menu')} style={styles.back}>
        <Chevron dir="left" size={16} color={colors.amber} />
        <Text style={[styles.backText, { color: colors.amber }]}>Back to menu</Text>
      </Pressable>

      <Text style={[styles.title, { color: colors.ink }]}>Order #{order.id}</Text>
      <Text style={[styles.sub, { color: colors.muted }]}>{location.city} bar · {order.item_count} items · ${order.total}</Text>

      {/* status tracker */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <View style={styles.statusRow}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusLabel, { color: colors.ink }]}>{s.label}</Text>
          <Text style={[styles.eta, { color: colors.muted }]}>{s.eta}</Text>
        </View>
        <View style={[styles.track, { backgroundColor: colors.chip }]}>
          <LinearGradient colors={[colors.amber, colors.red]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.trackFill, { width: progress }]} />
        </View>
        <View style={styles.stepsRow}>
          {STEPS.map(([icon, label], i) => (
            <View key={label} style={styles.step}>
              <Text style={{ fontSize: 16, opacity: i <= s.step ? 1 : 0.4 }}>{icon}</Text>
              <Text style={[styles.stepLabel, { color: i <= s.step ? colors.ink : colors.muted }]}>{label.toUpperCase()}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* QR */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line, alignItems: 'center' }]}>
        <Text style={[styles.qrKicker, { color: colors.muted }]}>SHOW AT THE BAR TO PICK UP</Text>
        <View style={styles.qrBox}>
          <QRCode value={order.qr_token} size={170} color="#140d07" backgroundColor="#ffffff" />
          {order.picked_up && (
            <View style={styles.pickedOverlay}>
              <View style={[styles.check, { backgroundColor: colors.green }]}><Text style={{ color: '#fff', fontSize: 30 }}>✓</Text></View>
              <Text style={[styles.pickedText, { color: colors.green }]}>PICKED UP</Text>
            </View>
          )}
        </View>
        <Text style={[styles.token, { color: colors.muted }]}>TOKEN {order.short_code} · expires in 15:00</Text>
      </View>

      {/* demo controls */}
      <Text style={[styles.demoLabel, { color: colors.muted }]}>DEMO CONTROLS</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable onPress={advance} disabled={order.picked_up} style={[styles.demoBtn, { backgroundColor: colors.surface, borderColor: colors.line, opacity: order.picked_up ? 0.5 : 1 }]}>
          <Text style={[styles.demoBtnText, { color: colors.ink }]}>Advance status ⏭</Text>
        </Pressable>
        <Pressable onPress={scan} disabled={order.picked_up} style={[styles.demoBtnDark, { backgroundColor: colors.ink, opacity: order.picked_up ? 0.5 : 1 }]}>
          <Text style={[styles.demoBtnText, { color: colors.bg }]}>📷 Bartender scan</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  backText: { fontFamily: FONTS.bodyBold, fontSize: 13 },
  title: { fontFamily: FONTS.display, fontSize: 28 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  card: { marginTop: 16, borderWidth: 1, borderRadius: 20, padding: 18 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  statusLabel: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 1, textTransform: 'uppercase' },
  eta: { fontFamily: FONTS.body, fontSize: 12, marginLeft: 'auto' },
  track: { height: 7, borderRadius: 6, marginTop: 14, overflow: 'hidden' },
  trackFill: { height: '100%', borderRadius: 6 },
  stepsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  step: { flex: 1, alignItems: 'center' },
  stepLabel: { fontFamily: FONTS.heading, fontSize: 9, letterSpacing: 0.5, marginTop: 3 },
  qrKicker: { fontFamily: FONTS.heading, letterSpacing: 1.5, fontSize: 12 },
  qrBox: { width: 198, height: 198, backgroundColor: '#fff', borderRadius: 16, padding: 14, marginTop: 14, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } },
  pickedOverlay: { position: 'absolute', top: 14, left: 14, right: 14, bottom: 14, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  check: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center' },
  pickedText: { fontFamily: FONTS.heading, letterSpacing: 1, marginTop: 10, fontSize: 14 },
  token: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 11.5, marginTop: 12 },
  demoLabel: { fontFamily: FONTS.heading, fontSize: 10, letterSpacing: 1.5, marginTop: 16, marginBottom: 8 },
  demoBtn: { flex: 1, borderWidth: 1, borderRadius: 13, paddingVertical: 13, alignItems: 'center' },
  demoBtnDark: { flex: 1, borderRadius: 13, paddingVertical: 13, alignItems: 'center' },
  demoBtnText: { fontFamily: FONTS.bodyBold, fontSize: 13 },
});
