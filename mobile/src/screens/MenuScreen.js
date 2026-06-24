import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';

const CATEGORIES = [
  { id: 'cocktails', label: 'Cocktails' },
  { id: 'food', label: 'Food' },
  { id: 'brunch', label: 'Brunch' },
];

export default function MenuScreen() {
  const { colors, location, cart, cartCount, cartTotal, addToCart, clearCart, push, showToast } = useApp();
  const [category, setCategory] = useState('cocktails');
  const [menu, setMenu] = useState(null);
  const [placing, setPlacing] = useState(false);
  const hh = location?.happy_hour || {};

  useEffect(() => {
    let alive = true;
    api.menu(location.id).then((r) => { if (alive) setMenu(r); }).catch(() => {});
    return () => { alive = false; };
  }, [location.id]);

  const items = (menu?.items || []).filter((i) => i.category === category);

  const onAdd = (item) => {
    addToCart(item);
    showToast('🥃', `${item.name} added`, 'Tap Place order to check out');
  };

  const placeOrder = async () => {
    if (placing || !cart.length) return;
    setPlacing(true);
    try {
      const { order } = await api.placeOrder({ location_id: location.id, items: cart.map((i) => ({ slug: i.slug, qty: i.qty })) });
      clearCart();
      push('order', { order });
    } catch (e) {
      showToast('⚠️', 'Could not place order', e.message);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: cartCount ? 110 : 28 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 18 }}>
          <Text style={[styles.title, { color: colors.ink }]}>The Menu</Text>
          <Text style={[styles.sub, { color: colors.muted }]}>{location.city} · Southern kitchen & craft bar</Text>
        </View>

        {hh.active && (
          <View style={[styles.hhNote, { backgroundColor: colors.chip, borderColor: colors.amber }]}>
            <View style={[styles.hhDot, { backgroundColor: colors.red }]} />
            <Text style={[styles.hhNoteText, { color: colors.ink2 }]}>
              Happy hour active until {hh.endLabel} — discounts applied automatically
            </Text>
          </View>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 18, gap: 8, paddingVertical: 14 }}>
          {CATEGORIES.map((c) => {
            const sel = category === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => setCategory(c.id)}
                style={[styles.chip, { backgroundColor: sel ? colors.amber : colors.surface, borderColor: sel ? colors.amber : colors.line }]}
              >
                <Text style={[styles.chipText, { color: sel ? colors.onAmber : colors.ink }]}>{c.label.toUpperCase()}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={{ paddingHorizontal: 18 }}>
          {items.map((item) => (
            <View key={item.slug} style={[styles.row, { borderBottomColor: colors.line }]}>
              <View style={[styles.thumb, { backgroundColor: colors.chip }]}>
                <Text style={{ fontSize: 26 }}>{item.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={[styles.name, { color: colors.ink }]}>{item.name}</Text>
                  {item.hh_now && (
                    <View style={[styles.hhBadge, { backgroundColor: colors.red }]}>
                      <Text style={styles.hhBadgeText}>HH</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.desc, { color: colors.muted }]}>{item.descr}</Text>
                <View style={styles.priceRow}>
                  <Text style={[styles.price, { color: colors.ink }]}>${item.price_now}</Text>
                  {item.hh_now && <Text style={[styles.orig, { color: colors.muted }]}>${item.price}</Text>}
                </View>
              </View>
              <Pressable onPress={() => onAdd(item)} style={[styles.addBtn, { backgroundColor: colors.amber }]}>
                <Text style={[styles.addText, { color: colors.onAmber }]}>+</Text>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>

      {cartCount > 0 && (
        <View style={[styles.cartBar, { backgroundColor: colors.surface, borderTopColor: colors.line }]}>
          <View>
            <Text style={[styles.cartCount, { color: colors.muted }]}>{cartCount} item{cartCount > 1 ? 's' : ''} · {location.city}</Text>
            <Text style={[styles.cartTotal, { color: colors.ink }]}>${cartTotal.toFixed(2)}</Text>
          </View>
          <Pressable onPress={placeOrder} style={[styles.cartBtn, { backgroundColor: colors.ink }]}>
            <Text style={[styles.cartBtnText, { color: colors.bg }]}>{placing ? 'PLACING…' : 'PLACE ORDER →'}</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.display, fontSize: 30 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  hhNote: { flexDirection: 'row', alignItems: 'center', gap: 9, marginHorizontal: 18, marginTop: 14, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', paddingVertical: 11, paddingHorizontal: 14 },
  hhDot: { width: 7, height: 7, borderRadius: 4 },
  hhNoteText: { fontFamily: FONTS.bodySemi, fontSize: 12.5, flex: 1 },
  chip: { borderWidth: 1, borderRadius: 22, paddingVertical: 8, paddingHorizontal: 15 },
  chipText: { fontFamily: FONTS.heading, fontSize: 12.5, letterSpacing: 0.5 },
  row: { flexDirection: 'row', gap: 13, paddingVertical: 14, borderBottomWidth: 1, alignItems: 'center' },
  thumb: { width: 60, height: 60, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  name: { fontFamily: FONTS.bodyXBold, fontSize: 14.5 },
  hhBadge: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  hhBadgeText: { fontFamily: FONTS.heading, fontSize: 9, letterSpacing: 0.5, color: '#fff' },
  desc: { fontFamily: FONTS.body, fontSize: 12, marginTop: 3, lineHeight: 16 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 7 },
  price: { fontFamily: FONTS.bodyXBold, fontSize: 14 },
  orig: { fontFamily: FONTS.body, fontSize: 12, textDecorationLine: 'line-through' },
  addBtn: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  addText: { fontSize: 24, fontFamily: FONTS.bodyBold, lineHeight: 26 },
  cartBar: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopWidth: 1, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cartCount: { fontFamily: FONTS.body, fontSize: 12 },
  cartTotal: { fontFamily: FONTS.display, fontSize: 22 },
  cartBtn: { borderRadius: 13, paddingVertical: 14, paddingHorizontal: 22 },
  cartBtnText: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 1 },
});
