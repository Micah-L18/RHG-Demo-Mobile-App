import React, { useEffect, useState } from 'react';
import {
  Modal, View, Text, Pressable, TextInput, ScrollView,
  ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { Icon } from './icons.js';
import { FONTS } from '../theme.js';

const PARTY_SIZES = [2, 4, 6, 8, 10, 12];

// Build five 30-minute arrival slots starting at the event's own start time, so
// the picker is always anchored to when the night actually kicks off.
function parseTime(str) {
  const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec((str || '').trim());
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (/pm/i.test(m[3])) h += 12;
  return h * 60 + Number(m[2]);
}
function fmtTime(mins) {
  const t = ((mins % 1440) + 1440) % 1440;
  let h = Math.floor(t / 60);
  const mm = t % 60;
  const ampm = h >= 12 ? 'PM' : 'AM';
  h %= 12;
  if (h === 0) h = 12;
  return `${h}:${String(mm).padStart(2, '0')} ${ampm}`;
}
function arrivalSlots(eventTime) {
  const base = parseTime(eventTime);
  if (base == null) return ['8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM', '10:00 PM'];
  return [0, 30, 60, 90, 120].map((d) => fmtTime(base + d));
}

// Bottom-sheet form to book (or edit) table service for an event. Collects a
// planned arrival time and total guest count (required) plus optional details.
// Owns its own submit/cancel network calls and reports the result up via onChange.
export default function TableServiceSheet({ event, onClose, onChange }) {
  const { colors, showToast } = useApp();
  const insets = useSafeAreaInsets();

  const slots = arrivalSlots(event?.time);
  const editing = !!event?.booking;

  const [arrival, setArrival] = useState(slots[0]);
  const [party, setParty] = useState(4);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  // Reset / prefill the form each time the sheet opens for an event.
  useEffect(() => {
    if (!event) return;
    const b = event.booking;
    setArrival(b?.arrival_time || arrivalSlots(event.time)[0]);
    setParty(b?.party_size || 4);
    setNotes(b?.notes || '');
    setBusy(false);
  }, [event]);

  const submit = async () => {
    if (busy || !event) return;
    setBusy(true);
    try {
      const res = await api.bookTableService(event.id, {
        arrival_time: arrival, party_size: party, notes: notes.trim(),
      });
      if (res.ok) {
        onChange(event.id, res.booking);
        showToast('bottle', editing ? 'Booking updated' : 'Table service booked', `${event.title} · party of ${party}`);
        onClose();
      } else {
        showToast('warning', 'Could not book', res.error || 'Please try again');
      }
    } catch (e) {
      showToast('warning', 'Could not book', e.message);
    } finally {
      setBusy(false);
    }
  };

  const cancelBooking = async () => {
    if (busy || !event) return;
    setBusy(true);
    try {
      const res = await api.cancelTableBooking(event.id);
      if (res.ok) {
        onChange(event.id, null);
        showToast('check', 'Booking canceled', event.title);
        onClose();
      } else {
        showToast('warning', 'Could not cancel', res.error || 'Please try again');
      }
    } catch (e) {
      showToast('warning', 'Could not cancel', e.message);
    } finally {
      setBusy(false);
    }
  };

  const dismiss = () => { if (!busy) onClose(); };

  return (
    <Modal visible={!!event} transparent animationType="slide" onRequestClose={dismiss}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.scrim }]} onPress={dismiss}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.kav}>
          <Pressable
            style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 18 }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={[styles.grip, { backgroundColor: colors.line }]} />
            <Text style={[styles.title, { color: colors.ink }]}>BOOK TABLE SERVICE</Text>
            {!!event && (
              <Text style={[styles.sub, { color: colors.muted }]} numberOfLines={1}>
                {event.title} · {event.day}
              </Text>
            )}

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={{ marginTop: 16 }}>
              {/* Planned arrival */}
              <Text style={[styles.label, { color: colors.muted }]}>PLANNED ARRIVAL</Text>
              <View style={styles.wrapRow}>
                {slots.map((t) => {
                  const sel = arrival === t;
                  return (
                    <Pressable
                      key={t}
                      onPress={() => setArrival(t)}
                      style={[styles.chip, { borderColor: sel ? colors.amber : colors.line, backgroundColor: sel ? colors.amber : colors.surface }]}
                    >
                      <Text style={[styles.chipText, { color: sel ? colors.onAmber : colors.ink }]}>{t}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Total guests */}
              <Text style={[styles.label, { color: colors.muted, marginTop: 18 }]}>TOTAL GUESTS</Text>
              <View style={styles.wrapRow}>
                {PARTY_SIZES.map((p) => {
                  const sel = party === p;
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setParty(p)}
                      style={[styles.partyBtn, { borderColor: sel ? colors.amber : colors.line, backgroundColor: sel ? colors.amber : colors.surface }]}
                    >
                      <Text style={[styles.partyText, { color: sel ? colors.onAmber : colors.ink }]}>{p}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Optional details */}
              <Text style={[styles.label, { color: colors.muted, marginTop: 18 }]}>RESERVATION DETAILS <Text style={styles.optional}>(optional)</Text></Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="Occasion, seating preference, song requests…"
                placeholderTextColor={colors.muted}
                multiline
                style={[styles.input, { borderColor: colors.line, backgroundColor: colors.chip, color: colors.ink }]}
              />
            </ScrollView>

            {/* Confirm */}
            <Pressable
              onPress={submit}
              disabled={busy}
              style={[styles.confirmBtn, { backgroundColor: colors.amber }, busy && { opacity: 0.75 }]}
            >
              {busy && <ActivityIndicator size="small" color={colors.onAmber} style={{ marginRight: 9 }} />}
              <Text style={[styles.confirmText, { color: colors.onAmber }]}>
                {busy ? 'SENDING…' : editing ? 'UPDATE BOOKING' : 'REQUEST TABLE'}
              </Text>
            </Pressable>
            <Text style={[styles.disclaimer, { color: colors.muted }]}>Demo booking — a host confirms by text.</Text>

            {editing ? (
              <Pressable onPress={cancelBooking} disabled={busy} style={styles.secondaryBtn}>
                <Text style={[styles.secondaryText, { color: colors.red }]}>Cancel booking</Text>
              </Pressable>
            ) : (
              <Pressable onPress={dismiss} disabled={busy} style={styles.secondaryBtn}>
                <Text style={[styles.secondaryText, { color: colors.muted }]}>Not now</Text>
              </Pressable>
            )}
          </Pressable>
        </KeyboardAvoidingView>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: 'flex-end' },
  kav: { justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingHorizontal: 20, paddingTop: 22, maxHeight: '88%' },
  grip: { width: 40, height: 4, borderRadius: 0, alignSelf: 'center', marginBottom: 16 },
  title: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 17 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  label: { fontFamily: FONTS.heading, fontSize: 11, letterSpacing: 1.5, marginBottom: 10 },
  optional: { fontFamily: FONTS.body, letterSpacing: 0 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 0, paddingVertical: 10, paddingHorizontal: 14 },
  chipText: { fontFamily: FONTS.headingMed, fontSize: 13.5, letterSpacing: 0.3 },
  partyBtn: { borderWidth: 1, borderRadius: 0, width: 48, height: 46, alignItems: 'center', justifyContent: 'center' },
  partyText: { fontFamily: FONTS.heading, fontSize: 16 },
  input: { borderWidth: 1, borderRadius: 0, padding: 12, minHeight: 70, fontFamily: FONTS.body, fontSize: 14, textAlignVertical: 'top' },
  confirmBtn: { flexDirection: 'row', borderRadius: 0, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  confirmText: { fontFamily: FONTS.heading, fontSize: 15.5, letterSpacing: 0.5 },
  disclaimer: { fontFamily: FONTS.body, fontSize: 11, textAlign: 'center', marginTop: 9 },
  secondaryBtn: { paddingVertical: 12, alignItems: 'center', marginTop: 2 },
  secondaryText: { fontFamily: FONTS.bodySemi, fontSize: 14 },
});
