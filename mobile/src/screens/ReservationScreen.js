import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Image, StyleSheet } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';
import { Chevron, Icon } from '../components/icons.js';

const STATUS_LABEL = {
  confirmed: 'Confirmed',
  requested: 'Requested · host confirms by text',
  pending: "Pending · we'll confirm with you",
  cancelled: 'Cancelled',
};

// Detail rows per pass kind: [iconName, label, value].
function buildDetails(pass) {
  if (pass.kind === 'private') {
    return [
      ['calendar', 'When', pass.date || 'Date TBD'],
      ['party', 'Type', pass.event_type || '—'],
      ['boot', 'Guests', String(pass.party_size || '—')],
      ...(pass.budget ? [['card', 'Budget', pass.budget]] : []),
      ...(pass.contact ? [['message', 'Contact', pass.contact]] : []),
    ];
  }
  if (pass.kind === 'vip') {
    return [
      ['calendar', 'When', pass.date || 'Date TBD'],
      ...(pass.arrival_time ? [['bottle', 'Arrival', pass.arrival_time]] : []),
      ['boot', 'Party', `${pass.party_size || '—'} guests`],
      ...(pass.occasion ? [['message', 'Occasion', pass.occasion]] : []),
    ];
  }
  if (pass.kind === 'table') {
    return [
      ['calendar', 'When', `${pass.day || '—'}${pass.show_time ? ` · show ${pass.show_time}` : ''}`],
      ['bottle', 'Planned arrival', pass.arrival_time || '—'],
      ['boot', 'Party', `${pass.party_size} guests`],
      ...(pass.notes ? [['message', 'Notes', pass.notes]] : []),
    ];
  }
  return [
    ['calendar', 'When', `${pass.date || '—'}${pass.time ? ` · ${pass.time}` : ''}`],
    ['boot', 'Party', `${pass.party_size} guests`],
    ...(pass.notes ? [['message', 'Notes', pass.notes]] : []),
  ];
}

export default function ReservationScreen() {
  const { colors, params, back, showToast } = useApp();
  const pass = params?.pass;
  const [status, setStatus] = useState(pass?.status);
  const [busy, setBusy] = useState(false);

  if (!pass) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <Text style={{ color: colors.muted, fontFamily: FONTS.body }}>No reservation selected.</Text>
        <Pressable onPress={() => back()} style={{ marginTop: 12 }}>
          <Text style={{ color: colors.amber, fontFamily: FONTS.bodyBold }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const isTable = pass.kind === 'table';
  const cancelled = status === 'cancelled';
  const cancelable = pass.kind === 'dining' || pass.kind === 'table';
  const details = buildDetails(pass);

  const cancel = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = isTable ? await api.cancelTableBooking(pass.event_id) : await api.cancelReservation(pass.id);
      if (res?.ok === false) {
        showToast('warning', 'Could not cancel', res.error || 'Please try again');
      } else {
        setStatus('cancelled');
        showToast('check', isTable ? 'Booking canceled' : 'Reservation canceled', pass.title);
        back();
      }
    } catch (e) {
      showToast('warning', 'Could not cancel', e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <Pressable onPress={() => back()} style={styles.back}>
        <Chevron dir="left" size={16} color={colors.amber} />
        <Text style={[styles.backText, { color: colors.amber }]}>Back to passes</Text>
      </Pressable>

      {isTable && pass.image ? (
        <View style={styles.banner}>
          <Image source={{ uri: pass.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,6,3,0.55)' }]} />
          <Text style={styles.bannerKind}>TABLE SERVICE</Text>
        </View>
      ) : null}

      <Text style={[styles.title, { color: colors.ink }]}>{pass.title}</Text>
      <Text style={[styles.sub, { color: colors.muted }]}>{pass.city}{isTable && pass.show_time ? ` · show ${pass.show_time}` : ''}</Text>

      <View style={[styles.statusChip, { backgroundColor: cancelled ? colors.chip : colors.chip, borderColor: cancelled ? colors.line : colors.amber }]}>
        <View style={[styles.statusDot, { backgroundColor: cancelled ? colors.muted : colors.green }]} />
        <Text style={[styles.statusText, { color: colors.ink2 }]}>{STATUS_LABEL[status] || status}</Text>
      </View>

      {/* details */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        {details.map(([icon, label, value], i) => (
          <Detail key={label} colors={colors} icon={icon} label={label} value={value} last={i === details.length - 1} />
        ))}
      </View>

      {/* QR */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.line, alignItems: 'center' }]}>
        <Text style={[styles.qrKicker, { color: colors.muted }]}>SHOW AT THE DOOR</Text>
        <View style={styles.qrBox}>
          <QRCode value={pass.qr_token} size={170} color="#140d07" backgroundColor="#ffffff" />
          {cancelled && (
            <View style={styles.voidOverlay}>
              <Text style={[styles.voidText, { color: colors.red }]}>CANCELLED</Text>
            </View>
          )}
        </View>
        <Text style={[styles.code, { color: colors.muted }]}>PASS {pass.code}</Text>
      </View>

      {!cancelled && cancelable && (
        <Pressable onPress={cancel} disabled={busy} style={[styles.cancelBtn, { borderColor: colors.line, opacity: busy ? 0.6 : 1 }]}>
          <Text style={[styles.cancelText, { color: colors.red }]}>{busy ? 'Canceling…' : isTable ? 'Cancel booking' : 'Cancel reservation'}</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

function Detail({ colors, icon, label, value, last }) {
  return (
    <View style={[styles.detailRow, !last && { borderBottomColor: colors.line, borderBottomWidth: 1 }]}>
      <Icon name={icon} size={17} color={colors.amber} />
      <Text style={[styles.detailLabel, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: colors.ink }]} numberOfLines={2}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  backText: { fontFamily: FONTS.bodyBold, fontSize: 13 },
  banner: { height: 140, borderRadius: 0, overflow: 'hidden', marginBottom: 14, justifyContent: 'flex-end', padding: 12, backgroundColor: '#2c160a' },
  bannerKind: { fontFamily: FONTS.heading, fontSize: 11, letterSpacing: 1.5, color: '#fff' },
  title: { fontFamily: FONTS.display, fontSize: 26 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  statusChip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 10, borderWidth: 1, borderRadius: 0, paddingVertical: 6, paddingHorizontal: 12 },
  statusDot: { width: 7, height: 7, borderRadius: 0 },
  statusText: { fontFamily: FONTS.bodySemi, fontSize: 12 },
  card: { marginTop: 16, borderWidth: 1, borderRadius: 0, padding: 6, paddingHorizontal: 16 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  detailLabel: { fontFamily: FONTS.heading, fontSize: 11, letterSpacing: 1, width: 64 },
  detailValue: { flex: 1, fontFamily: FONTS.bodySemi, fontSize: 14, textAlign: 'right' },
  qrKicker: { fontFamily: FONTS.heading, letterSpacing: 1.5, fontSize: 12, marginTop: 10 },
  qrBox: { width: 198, height: 198, backgroundColor: '#fff', borderRadius: 0, padding: 14, marginTop: 14, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } },
  voidOverlay: { position: 'absolute', top: 14, left: 14, right: 14, bottom: 14, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  voidText: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 15 },
  code: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 11.5, marginTop: 12 },
  cancelBtn: { marginTop: 18, borderWidth: 1, borderRadius: 0, paddingVertical: 14, alignItems: 'center' },
  cancelText: { fontFamily: FONTS.bodyBold, fontSize: 14 },
});
