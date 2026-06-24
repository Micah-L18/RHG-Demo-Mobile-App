import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, Linking, Image } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { Icon } from '../components/icons.js';
import DateInput from '../components/DateInput.js';
import { FONTS } from '../theme.js';

const VIP_HERO = 'https://dierkswhiskeyrow.com/wp-content/uploads/Whiskey-Row-VIP-Experience.webp';

const ARRIVAL_SLOTS = ['8:00 PM', '8:30 PM', '9:00 PM', '9:30 PM', '10:00 PM', '10:30 PM'];
const GUEST_OPTIONS = [4, 6, 8, 10, 12, 15];

function splitName(full = '') {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] || '', last: parts.slice(1).join(' ') };
}

export default function VipScreen() {
  const { colors, location, user, push, showToast } = useApp();
  const [data, setData] = useState(null);
  const [mode, setMode] = useState('info'); // 'info' | 'form' | 'done'

  // Booking form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [arrival, setArrival] = useState(ARRIVAL_SLOTS[2]);
  const [guests, setGuests] = useState(6);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setMode('info');
    api.vip(location.id).then((r) => { if (alive) setData(r); }).catch(() => {});
    return () => { alive = false; };
  }, [location.id]);

  const openForm = () => {
    // Prefill from the signed-in demo guest, without clobbering edits.
    const { first, last } = splitName(user?.name);
    setFirstName((v) => v || first);
    setLastName((v) => v || last);
    setEmail((v) => v || user?.email || '');
    setPhone((v) => v || user?.phone || '');
    setMode('form');
  };

  const submit = async () => {
    if (busy) return;
    if (!firstName.trim() || !lastName.trim()) {
      return showToast('warning', 'Add your name', 'First and last name are required');
    }
    if (!email.trim() && !phone.trim()) {
      return showToast('warning', 'Add a contact', 'An email or phone number is required');
    }
    setBusy(true);
    try {
      await api.requestVip({
        location_id: location.id,
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        dob: dob.trim(),
        arrival_time: arrival,
        party_size: guests,
      });
      setMode('done');
      showToast('bottle', 'Request received', 'Our VIP host will be in touch');
    } catch (e) {
      showToast('warning', 'Could not book', e.message);
    } finally {
      setBusy(false);
    }
  };

  const onCall = () => {
    const ph = data?.booking?.phone;
    if (ph) Linking.openURL(`tel:${ph.replace(/[^0-9]/g, '')}`).catch(() => {});
  };

  const includes = data?.includes || [];
  const occasions = data?.occasions || [];
  const steps = data?.booking?.steps || [];

  const inputStyle = [styles.input, { backgroundColor: colors.surface2, borderColor: colors.line, color: colors.ink }];

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.ink }]}>{data?.title || 'VIP Bottle Service'}</Text>
        <Text style={[styles.sub, { color: colors.muted }]}>{location.city} · top-shelf bottles, prime tables</Text>

        {/* Hero — photo + table minimum */}
        <View style={[styles.heroCard, { borderColor: colors.line, backgroundColor: colors.surface }]}>
          <View style={styles.hero}>
            <Image source={{ uri: VIP_HERO }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,6,3,0.55)' }]} />
            {data?.starting_at != null && (
              <View style={styles.priceBadge}>
                <Text style={styles.priceFrom}>TABLES FROM</Text>
                <Text style={styles.price}>${data.starting_at}</Text>
              </View>
            )}
          </View>
          {data?.intro ? <Text style={[styles.intro, { color: colors.ink2 }]}>{data.intro}</Text> : null}
        </View>

        {/* What's included */}
        {includes.length ? (
          <>
            <Text style={[styles.sectionLabel, { color: colors.ink }]}>WHAT'S INCLUDED</Text>
            <View style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}>
              {includes.map((it) => (
                <View key={it} style={styles.incRow}>
                  <Icon name="check" size={16} color={colors.amber} />
                  <Text style={[styles.incText, { color: colors.ink2 }]}>{it}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {data?.pricing_note ? (
          <Text style={[styles.pricingNote, { color: colors.muted }]}>{data.pricing_note}</Text>
        ) : null}

        {/* Perfect for */}
        {occasions.length ? (
          <>
            <Text style={[styles.sectionLabel, { color: colors.ink }]}>PERFECT FOR</Text>
            <View style={styles.chips}>
              {occasions.map((o) => (
                <View key={o} style={[styles.chip, { borderColor: colors.line, backgroundColor: colors.surface }]}>
                  <Text style={[styles.chipText, { color: colors.ink2 }]}>{o}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {/* ─── Booking: info CTA → form → confirmation ─── */}
        {mode === 'done' ? (
          <View style={[styles.requestCard, { borderColor: colors.amber, backgroundColor: colors.surface }]}>
            <Icon name="bottle" size={34} color={colors.amber} />
            <Text style={[styles.requestTitle, { color: colors.ink }]}>REQUEST RECEIVED</Text>
            <Text style={[styles.requestText, { color: colors.ink2 }]}>
              Thanks, {firstName || 'friend'} — our VIP host will be in touch to confirm your table for {guests} at {arrival} & take a deposit.
            </Text>
            <Pressable onPress={() => setMode('info')} style={[styles.outlineBtn, { borderColor: colors.line }]}>
              <Text style={[styles.outlineBtnText, { color: colors.ink }]}>Done</Text>
            </Pressable>
          </View>
        ) : mode === 'form' ? (
          <View style={[styles.bookCard, { borderColor: colors.amber, backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionLabel, { color: colors.ink, marginTop: 0 }]}>BOOK YOUR TABLE</Text>

            <View style={styles.fieldRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: colors.muted }]}>FIRST NAME</Text>
                <TextInput value={firstName} onChangeText={setFirstName} placeholder="First" placeholderTextColor={colors.muted} style={inputStyle} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.fieldLabel, { color: colors.muted }]}>LAST NAME</Text>
                <TextInput value={lastName} onChangeText={setLastName} placeholder="Last" placeholderTextColor={colors.muted} style={inputStyle} />
              </View>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.muted, marginTop: 14 }]}>EMAIL</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="you@email.com" placeholderTextColor={colors.muted} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} style={inputStyle} />

            <Text style={[styles.fieldLabel, { color: colors.muted, marginTop: 14 }]}>PHONE NUMBER</Text>
            <TextInput value={phone} onChangeText={setPhone} placeholder="(480) 555-0117" placeholderTextColor={colors.muted} keyboardType="phone-pad" style={inputStyle} />

            <Text style={[styles.fieldLabel, { color: colors.muted, marginTop: 14 }]}>DATE OF BIRTH</Text>
            <DateInput value={dob} onChange={setDob} placeholder="MM / DD / YYYY" max={new Date().toISOString().slice(0, 10)} />

            <Text style={[styles.fieldLabel, { color: colors.muted, marginTop: 16 }]}>PLANNED ARRIVAL</Text>
            <View style={styles.wrapRow}>
              {ARRIVAL_SLOTS.map((t) => {
                const sel = arrival === t;
                return (
                  <Pressable key={t} onPress={() => setArrival(t)} style={[styles.slot, { borderColor: sel ? colors.amber : colors.line, backgroundColor: sel ? colors.amber : colors.surface2 }]}>
                    <Text style={[styles.slotText, { color: sel ? colors.onAmber : colors.ink }]}>{t}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.fieldLabel, { color: colors.muted, marginTop: 16 }]}>TOTAL GUESTS</Text>
            <View style={styles.wrapRow}>
              {GUEST_OPTIONS.map((g) => {
                const sel = guests === g;
                return (
                  <Pressable key={g} onPress={() => setGuests(g)} style={[styles.guestBtn, { borderColor: sel ? colors.amber : colors.line, backgroundColor: sel ? colors.amber : colors.surface2 }]}>
                    <Text style={[styles.guestText, { color: sel ? colors.onAmber : colors.ink }]}>{g}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable onPress={submit} disabled={busy} style={[styles.requestBtn, { backgroundColor: colors.amber }, busy && { opacity: 0.7 }]}>
              <Text style={[styles.requestBtnText, { color: colors.onAmber }]}>{busy ? 'SENDING…' : 'BOOK NOW'}</Text>
            </Pressable>
            <Pressable onPress={() => setMode('info')} disabled={busy} style={styles.cancelRow}>
              <Text style={[styles.cancelText, { color: colors.muted }]}>Cancel</Text>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.bookCard, { borderColor: colors.line, backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionLabel, { color: colors.ink, marginTop: 0 }]}>HOW TO BOOK</Text>
            {steps.map((s, i) => (
              <View key={s} style={styles.stepRow}>
                <View style={[styles.stepNum, { borderColor: colors.amber }]}>
                  <Text style={[styles.stepNumText, { color: colors.amber }]}>{i + 1}</Text>
                </View>
                <Text style={[styles.stepText, { color: colors.ink2 }]}>{s}</Text>
              </View>
            ))}
            <Pressable onPress={openForm} style={[styles.requestBtn, { backgroundColor: colors.ink }]}>
              <Text style={[styles.requestBtnText, { color: colors.bg }]}>BOOK NOW</Text>
            </Pressable>
            {data?.booking?.phone ? (
              <Pressable onPress={onCall} style={[styles.callRow, { borderColor: colors.line }]}>
                <Icon name="message" size={16} color={colors.ink} />
                <Text style={[styles.callText, { color: colors.ink }]}>Text or call {data.booking.phone}</Text>
              </Pressable>
            ) : null}
          </View>
        )}

        {data?.note ? <Text style={[styles.fine, { color: colors.muted }]}>{data.note}</Text> : null}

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

  heroCard: { marginTop: 18, borderWidth: 1, borderRadius: 0, overflow: 'hidden' },
  hero: { height: 120, justifyContent: 'flex-end', alignItems: 'flex-start', padding: 14 },
  priceBadge: { backgroundColor: 'rgba(0,0,0,0.32)', borderRadius: 0, paddingVertical: 7, paddingHorizontal: 12 },
  priceFrom: { fontFamily: FONTS.bodyBold, fontSize: 10, letterSpacing: 1.5, color: 'rgba(255,255,255,0.85)' },
  price: { fontFamily: FONTS.display, fontSize: 26, color: '#fff', marginTop: 1 },
  intro: { fontFamily: FONTS.body, fontSize: 13.5, lineHeight: 20, padding: 16 },

  sectionLabel: { fontFamily: FONTS.heading, fontSize: 13, letterSpacing: 1, marginTop: 22, marginBottom: 10 },
  card: { borderWidth: 1, borderRadius: 0, padding: 16, gap: 11 },
  incRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  incText: { fontFamily: FONTS.body, fontSize: 13.5, flex: 1 },

  pricingNote: { fontFamily: FONTS.body, fontSize: 12.5, lineHeight: 18, marginTop: 12 },

  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 0, paddingVertical: 7, paddingHorizontal: 13 },
  chipText: { fontFamily: FONTS.body, fontSize: 12.5 },

  bookCard: { marginTop: 22, borderWidth: 1, borderRadius: 0, padding: 16 },
  stepRow: { flexDirection: 'row', gap: 11, alignItems: 'center', marginBottom: 11 },
  stepNum: { width: 24, height: 24, borderRadius: 0, borderWidth: 1.4, alignItems: 'center', justifyContent: 'center' },
  stepNumText: { fontFamily: FONTS.heading, fontSize: 12 },
  stepText: { fontFamily: FONTS.body, fontSize: 13.5, flex: 1 },

  // form
  fieldRow: { flexDirection: 'row', gap: 12 },
  fieldLabel: { fontFamily: FONTS.headingMed, fontSize: 11, letterSpacing: 1.2, marginBottom: 7 },
  input: { borderWidth: 1, borderRadius: 0, paddingVertical: 12, paddingHorizontal: 13, fontFamily: FONTS.body, fontSize: 15 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { borderWidth: 1, borderRadius: 0, paddingVertical: 9, paddingHorizontal: 12 },
  slotText: { fontFamily: FONTS.headingMed, fontSize: 13, letterSpacing: 0.3 },
  guestBtn: { borderWidth: 1, borderRadius: 0, width: 46, height: 44, alignItems: 'center', justifyContent: 'center' },
  guestText: { fontFamily: FONTS.heading, fontSize: 15 },
  cancelRow: { paddingVertical: 12, alignItems: 'center', marginTop: 2 },
  cancelText: { fontFamily: FONTS.bodySemi, fontSize: 13.5 },

  requestBtn: { marginTop: 16, borderRadius: 0, paddingVertical: 14, alignItems: 'center' },
  requestBtnText: { fontFamily: FONTS.heading, fontSize: 13.5, letterSpacing: 1 },
  callRow: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderRadius: 0, paddingVertical: 12, marginTop: 10 },
  callText: { fontFamily: FONTS.bodyBold, fontSize: 13.5 },

  requestCard: { marginTop: 22, borderWidth: 1, borderRadius: 0, padding: 20, alignItems: 'center' },
  requestTitle: { fontFamily: FONTS.heading, fontSize: 18, marginTop: 8 },
  requestText: { fontFamily: FONTS.body, fontSize: 13.5, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  outlineBtn: { borderWidth: 1, borderRadius: 0, paddingVertical: 11, paddingHorizontal: 20, marginTop: 14 },
  outlineBtnText: { fontFamily: FONTS.bodyBold, fontSize: 13 },

  fine: { fontFamily: FONTS.body, fontSize: 12, lineHeight: 17, marginTop: 16, textAlign: 'center' },

  inquireRow: { marginTop: 22, borderWidth: 1, borderRadius: 0, padding: 14 },
  inquireText: { fontFamily: FONTS.bodyBold, fontSize: 13.5, textAlign: 'center' },
});
