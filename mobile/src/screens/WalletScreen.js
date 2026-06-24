import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { Icon } from '../components/icons.js';
import { FONTS } from '../theme.js';

const SEGMENTS = [
  { key: 'orders', label: 'Orders' },
  { key: 'reservations', label: 'Reservations' },
];

const ORDER_STATUS = {
  placed: 'Order placed',
  preparing: 'Being made',
  ready: 'Ready for pickup',
  picked_up: 'Picked up',
};

const KIND_META = {
  dining: { badge: 'DINING', icon: 'calendar' },
  table: { badge: 'TABLE SERVICE', icon: 'bottle' },
  vip: { badge: 'VIP TABLE', icon: 'bottle' },
  private: { badge: 'PRIVATE EVENT', icon: 'party' },
};
const RES_STATUS = { pending: 'Pending', confirmed: 'Confirmed', requested: 'Requested', cancelled: 'Cancelled' };

function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function WalletScreen() {
  const { colors, params, push } = useApp();
  const [tab, setTab] = useState(params?.tab === 'reservations' ? 'reservations' : 'orders');
  const [orders, setOrders] = useState(null);
  const [passes, setPasses] = useState(null);

  useEffect(() => {
    let alive = true;
    api.orders().then((r) => { if (alive) setOrders(r.orders || []); }).catch(() => { if (alive) setOrders([]); });
    Promise.all([
      api.reservations().then((r) => r.reservations || []).catch(() => []),
      api.bookings().then((r) => r.bookings || []).catch(() => []),
      api.vipRequests().then((r) => r.requests || []).catch(() => []),
      api.privateEvents().then((r) => r.inquiries || []).catch(() => []),
    ]).then((groups) => {
      if (!alive) return;
      const merged = groups.flat().sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));
      setPasses(merged);
    });
    return () => { alive = false; };
  }, []);

  const statusColor = (s) => (s === 'placed' ? colors.muted : s === 'preparing' ? colors.amber : colors.green);

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 18, paddingTop: 4 }}>
        <Text style={[styles.title, { color: colors.ink }]}>My Orders</Text>
        <Text style={[styles.sub, { color: colors.muted }]}>Orders & reservations · show the QR at the venue</Text>

        {/* segmented control */}
        <View style={[styles.segments, { backgroundColor: colors.surface2, borderColor: colors.line }]}>
          {SEGMENTS.map((s) => {
            const sel = tab === s.key;
            return (
              <Pressable key={s.key} onPress={() => setTab(s.key)} style={[styles.segment, sel && { backgroundColor: colors.amber }]}>
                <Text style={[styles.segmentText, { color: sel ? colors.onAmber : colors.ink2 }]}>{s.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 14, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        {tab === 'orders' && (
          orders == null ? (
            <ActivityIndicator color={colors.amber} style={{ marginTop: 30 }} />
          ) : orders.length === 0 ? (
            <Empty colors={colors} icon="cocktail" text="No orders yet" sub="Order drinks or food and your pickup QR shows up here." />
          ) : (
            orders.map((o) => (
              <Pressable key={o.id} onPress={() => push('order', { order: o })} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
                <View style={[styles.iconTile, { backgroundColor: colors.chip }]}>
                  <Icon name="receipt" size={20} color={colors.amber} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: colors.ink }]}>Order #{o.id}</Text>
                  <Text style={[styles.cardLine, { color: colors.muted }]} numberOfLines={1}>
                    {(o.items || []).map((i) => `${i.qty}× ${i.name}`).join(', ') || `${o.item_count} items`}
                  </Text>
                  <View style={styles.metaRow}>
                    <View style={[styles.dot, { backgroundColor: statusColor(o.status) }]} />
                    <Text style={[styles.meta, { color: colors.ink2 }]}>{ORDER_STATUS[o.status] || o.status}</Text>
                    <Text style={[styles.meta, { color: colors.muted }]}>· ${o.total} · {fmtDate(o.created_at)}</Text>
                  </View>
                </View>
                <Text style={[styles.code, { color: colors.muted }]}>{o.short_code}</Text>
              </Pressable>
            ))
          )
        )}

        {tab === 'reservations' && (
          passes == null ? (
            <ActivityIndicator color={colors.amber} style={{ marginTop: 30 }} />
          ) : passes.length === 0 ? (
            <Empty colors={colors} icon="calendar" text="No reservations yet" sub="Book a dining table or event table service to see your pass here." />
          ) : (
            passes.map((p) => {
              const meta = KIND_META[p.kind] || KIND_META.dining;
              const cancelled = p.status === 'cancelled';
              const when = p.day || p.date || 'Date TBD';
              const time = p.arrival_time || p.time;
              const sColor = p.status === 'confirmed' ? colors.green : cancelled ? colors.muted : colors.amber;
              return (
                <Pressable key={`${p.kind}-${p.id}`} onPress={() => push('reservation', { pass: p })} style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line, opacity: cancelled ? 0.55 : 1 }]}>
                  <View style={[styles.iconTile, { backgroundColor: colors.chip }]}>
                    <Icon name={meta.icon} size={20} color={colors.amber} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.kindRow}>
                      <View style={[styles.kindBadge, { backgroundColor: colors.chip }]}>
                        <Text style={[styles.kindText, { color: colors.ink2 }]}>{meta.badge}</Text>
                      </View>
                    </View>
                    <Text style={[styles.cardTitle, { color: colors.ink }]} numberOfLines={1}>{p.title}</Text>
                    <Text style={[styles.cardLine, { color: colors.muted }]} numberOfLines={1}>
                      {p.city} · {when}{time ? ` · ${time}` : ''}{p.party_size ? ` · party of ${p.party_size}` : ''}
                    </Text>
                    <View style={styles.metaRow}>
                      <View style={[styles.dot, { backgroundColor: sColor }]} />
                      <Text style={[styles.meta, { color: colors.ink2 }]}>{RES_STATUS[p.status] || p.status}</Text>
                    </View>
                  </View>
                  <Text style={[styles.code, { color: colors.muted }]}>{p.code}</Text>
                </Pressable>
              );
            })
          )
        )}
      </ScrollView>
    </View>
  );
}

function Empty({ colors, icon, text, sub }) {
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <Icon name={icon} size={26} color={colors.muted} />
      </View>
      <Text style={[styles.emptyText, { color: colors.ink }]}>{text}</Text>
      <Text style={[styles.emptySub, { color: colors.muted }]}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.display, fontSize: 30 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  segments: { flexDirection: 'row', borderWidth: 1, borderRadius: 0, padding: 4, marginTop: 16, gap: 4 },
  segment: { flex: 1, paddingVertical: 9, borderRadius: 0, alignItems: 'center' },
  segmentText: { fontFamily: FONTS.heading, fontSize: 13, letterSpacing: 0.5 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 13, borderWidth: 1, borderRadius: 0, padding: 13, marginBottom: 11 },
  iconTile: { width: 44, height: 44, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontFamily: FONTS.bodyXBold, fontSize: 14.5 },
  cardLine: { fontFamily: FONTS.body, fontSize: 12, marginTop: 2 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  dot: { width: 7, height: 7, borderRadius: 0 },
  meta: { fontFamily: FONTS.bodySemi, fontSize: 11.5 },
  code: { fontFamily: FONTS.heading, fontSize: 11, letterSpacing: 0.5 },
  kindRow: { flexDirection: 'row', marginBottom: 4 },
  kindBadge: { borderRadius: 0, paddingHorizontal: 6, paddingVertical: 2 },
  kindText: { fontFamily: FONTS.heading, fontSize: 8.5, letterSpacing: 0.8 },
  empty: { alignItems: 'center', marginTop: 50, paddingHorizontal: 30 },
  emptyIcon: { width: 60, height: 60, borderRadius: 0, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyText: { fontFamily: FONTS.heading, fontSize: 16, letterSpacing: 0.5 },
  emptySub: { fontFamily: FONTS.body, fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
});
