import React, { useEffect, useRef, useState } from 'react';
import { Modal, View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { Icon } from './icons.js';
import { FONTS } from '../theme.js';
import { PAYMENT_METHODS, DEFAULT_PAYMENT, applePayWordmark, applePayIcon } from '../payments.js';

// How long the simulated Apple Pay / Face ID authorization sheet "thinks" before
// the order is actually placed. Cards skip straight through.
const AUTH_MS = 1100;

// Single confirmation + payment gate for every order in the app (AI chat + menu
// cart). Nothing hits the guest's tab until they pick a method and authorize.
export default function OrderConfirmSheet() {
  const { orderDraft, placingOrder, confirmOrder, closeOrderConfirm, colors } = useApp();
  const insets = useSafeAreaInsets();

  const [method, setMethod] = useState(DEFAULT_PAYMENT);
  const [authorizing, setAuthorizing] = useState(false);
  const timerRef = useRef(null);

  // Reset selection each time the sheet opens, and make sure any pending
  // simulated-auth timer is cleared when it closes (or on unmount) so a cancel
  // can never fall through and place the order.
  useEffect(() => {
    if (orderDraft) {
      setMethod(DEFAULT_PAYMENT);
      setAuthorizing(false);
    }
    return () => {
      if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    };
  }, [orderDraft]);

  const items = orderDraft?.items || [];
  const total = orderDraft?.total ?? items.reduce((s, i) => s + i.unit * i.qty, 0);
  const totalText = `$${Number(total).toFixed(2)}`;
  const busy = authorizing || placingOrder;
  const isApple = method === 'apple_pay';

  const pay = () => {
    if (busy || !orderDraft) return;
    if (!isApple) { confirmOrder(method); return; }
    // Simulate the Apple Pay / Face ID handoff before charging.
    setAuthorizing(true);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setAuthorizing(false);
      confirmOrder(method);
    }, AUTH_MS);
  };

  const dismiss = () => {
    if (busy) return;
    closeOrderConfirm();
  };

  let payText;
  if (placingOrder) payText = 'PLACING…';
  else if (authorizing) payText = 'AUTHORIZING…';
  else if (isApple) payText = `${applePayWordmark()} · ${totalText}`;
  else payText = `PAY ${totalText}`;

  return (
    <Modal visible={!!orderDraft} transparent animationType="slide" onRequestClose={dismiss}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.scrim }]} onPress={dismiss}>
        <Pressable
          style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 18 }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={[styles.grip, { backgroundColor: colors.line }]} />
          <Text style={[styles.title, { color: colors.ink }]}>CONFIRM YOUR ORDER</Text>
          {!!orderDraft?.location_city && (
            <Text style={[styles.sub, { color: colors.muted }]}>
              {orderDraft.location_city}
              {orderDraft.happy_hour ? ' · happy-hour pricing applied' : ''}
            </Text>
          )}

          <View style={{ marginTop: 14, gap: 2 }}>
            {items.map((it, idx) => (
              <View key={`${it.slug}-${idx}`} style={styles.line}>
                <View style={[styles.qtyChip, { backgroundColor: colors.chip }]}>
                  <Text style={[styles.qtyText, { color: colors.ink2 }]}>{it.qty}×</Text>
                </View>
                <Text style={[styles.itemName, { color: colors.ink }]} numberOfLines={1}>{it.name}</Text>
                <Text style={[styles.itemPrice, { color: colors.ink2 }]}>${(it.unit * it.qty).toFixed(2)}</Text>
              </View>
            ))}
          </View>

          <View style={[styles.totalRow, { borderTopColor: colors.line }]}>
            <Text style={[styles.totalLabel, { color: colors.muted }]}>TOTAL</Text>
            <Text style={[styles.totalValue, { color: colors.ink }]}>{totalText}</Text>
          </View>

          {/* payment method picker */}
          <Text style={[styles.payLabel, { color: colors.muted }]}>PAYMENT</Text>
          <View style={{ gap: 9 }}>
            {PAYMENT_METHODS.map((m) => {
              const sel = m.id === method;
              const apple = m.kind === 'apple';
              return (
                <Pressable
                  key={m.id}
                  onPress={() => !busy && setMethod(m.id)}
                  style={[styles.payRow, { borderColor: sel ? colors.amber : colors.line, backgroundColor: sel ? colors.chip : colors.surface }]}
                >
                  <View style={[styles.payIcon, { backgroundColor: apple ? '#000' : colors.ink }]}>
                    {apple
                      ? <Text style={[styles.payIconText, styles.payIconApple]}>{applePayIcon()}</Text>
                      : <Icon name="card" size={20} color="#fff" />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.payName, { color: colors.ink }]}>{m.label}</Text>
                    <Text style={[styles.payDetail, { color: colors.muted }]}>{m.detail}</Text>
                  </View>
                  <View style={[styles.radio, { borderColor: sel ? colors.amber : colors.line }]}>
                    {sel && <View style={[styles.radioDot, { backgroundColor: colors.amber }]} />}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* pay / confirm button */}
          <Pressable
            onPress={pay}
            disabled={busy}
            style={[
              styles.payBtn,
              isApple ? { backgroundColor: '#000' } : { backgroundColor: colors.amber },
              busy && { opacity: 0.75 },
            ]}
          >
            {busy && <ActivityIndicator size="small" color={isApple ? '#fff' : colors.onAmber} style={{ marginRight: 9 }} />}
            <Text style={[styles.payBtnText, { color: isApple ? '#fff' : colors.onAmber }]}>{payText}</Text>
          </Pressable>
          <Text style={[styles.disclaimer, { color: colors.muted }]}>Demo payment — no card is charged.</Text>

          <Pressable onPress={dismiss} disabled={busy} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: colors.muted }]}>Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingHorizontal: 20, paddingTop: 22 },
  grip: { width: 40, height: 4, borderRadius: 0, alignSelf: 'center', marginBottom: 16 },
  title: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 17 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 8 },
  qtyChip: { minWidth: 34, borderRadius: 0, paddingVertical: 5, paddingHorizontal: 8, alignItems: 'center' },
  qtyText: { fontFamily: FONTS.bodyXBold, fontSize: 13 },
  itemName: { fontFamily: FONTS.bodySemi, fontSize: 14.5, flex: 1 },
  itemPrice: { fontFamily: FONTS.bodyBold, fontSize: 14 },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, marginTop: 10, paddingTop: 14 },
  totalLabel: { fontFamily: FONTS.heading, fontSize: 13, letterSpacing: 1 },
  totalValue: { fontFamily: FONTS.display, fontSize: 24 },
  payLabel: { fontFamily: FONTS.heading, fontSize: 11, letterSpacing: 1.5, marginTop: 18, marginBottom: 10 },
  payRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderRadius: 0, padding: 11 },
  payIcon: { width: 40, height: 40, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  payIconText: { color: '#fff', fontSize: 18 },
  payIconApple: { fontFamily: FONTS.bodyXBold, fontSize: 15 },
  payName: { fontFamily: FONTS.bodyXBold, fontSize: 14.5 },
  payDetail: { fontFamily: FONTS.body, fontSize: 12, marginTop: 1 },
  radio: { width: 22, height: 22, borderRadius: 0, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 0 },
  payBtn: { flexDirection: 'row', borderRadius: 0, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  payBtnText: { fontFamily: FONTS.heading, fontSize: 15.5, letterSpacing: 0.5 },
  disclaimer: { fontFamily: FONTS.body, fontSize: 11, textAlign: 'center', marginTop: 9 },
  cancelBtn: { paddingVertical: 12, alignItems: 'center', marginTop: 2 },
  cancelText: { fontFamily: FONTS.bodySemi, fontSize: 14 },
});
