import React from 'react';
import { Modal, View, Text, Pressable, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { FONTS } from '../theme.js';

// Confirmation sheet for an AI-staged booking — mirrors OrderConfirmSheet, but a
// reservation isn't paid up front so there's no payment selector, just Confirm.
export default function BookingConfirmSheet() {
  const { bookingDraft, bookingBusy, confirmBooking, closeBookingConfirm, colors } = useApp();
  const insets = useSafeAreaInsets();

  const d = bookingDraft;
  const rows = d?.summary_rows || [];

  const dismiss = () => { if (!bookingBusy) closeBookingConfirm(); };

  return (
    <Modal visible={!!d} transparent animationType="slide" onRequestClose={dismiss}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.scrim }]} onPress={dismiss}>
        <Pressable
          style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 18 }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={[styles.grip, { backgroundColor: colors.line }]} />

          {d?.image ? (
            <View style={styles.banner}>
              <Image source={{ uri: d.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,6,3,0.55)' }]} />
            </View>
          ) : null}

          <Text style={[styles.title, { color: colors.ink }]}>CONFIRM YOUR BOOKING</Text>
          {!!d?.title && <Text style={[styles.sub, { color: colors.muted }]}>{d.title}{d?.city ? ` · ${d.city}` : ''}</Text>}

          <View style={styles.rows}>
            {rows.map(([label, value], i) => (
              <View key={`${label}-${i}`} style={[styles.row, i < rows.length - 1 && { borderBottomColor: colors.line, borderBottomWidth: 1 }]}>
                <Text style={[styles.rowLabel, { color: colors.muted }]}>{label}</Text>
                <Text style={[styles.rowValue, { color: colors.ink }]} numberOfLines={2}>{value}</Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={confirmBooking}
            disabled={bookingBusy}
            style={[styles.confirmBtn, { backgroundColor: colors.amber }, bookingBusy && { opacity: 0.75 }]}
          >
            {bookingBusy && <ActivityIndicator size="small" color={colors.onAmber} style={{ marginRight: 9 }} />}
            <Text style={[styles.confirmText, { color: colors.onAmber }]}>{bookingBusy ? 'BOOKING…' : 'CONFIRM BOOKING'}</Text>
          </Pressable>
          <Text style={[styles.disclaimer, { color: colors.muted }]}>
            {d?.booking_kind === 'vip' || d?.booking_kind === 'private'
              ? 'Demo booking — a host follows up to confirm.'
              : 'Demo booking — no charge now.'}
          </Text>

          <Pressable onPress={dismiss} disabled={bookingBusy} style={styles.cancelBtn}>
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
  banner: { height: 120, borderRadius: 0, overflow: 'hidden', marginBottom: 14, backgroundColor: '#2c160a' },
  title: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 17 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  rows: { marginTop: 14, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 14, paddingVertical: 12 },
  rowLabel: { fontFamily: FONTS.heading, fontSize: 11, letterSpacing: 1 },
  rowValue: { flex: 1, fontFamily: FONTS.bodySemi, fontSize: 14.5, textAlign: 'right' },
  confirmBtn: { flexDirection: 'row', borderRadius: 0, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
  confirmText: { fontFamily: FONTS.heading, fontSize: 15.5, letterSpacing: 0.5 },
  disclaimer: { fontFamily: FONTS.body, fontSize: 11, textAlign: 'center', marginTop: 9 },
  cancelBtn: { paddingVertical: 12, alignItems: 'center', marginTop: 2 },
  cancelText: { fontFamily: FONTS.bodySemi, fontSize: 14 },
});
