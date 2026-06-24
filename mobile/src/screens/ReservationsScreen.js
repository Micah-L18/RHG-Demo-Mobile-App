import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';

const partyDefs = [2, 3, 4, 5, 6, 8];
const dayDefs = [['WED', '24'], ['THU', '25'], ['FRI', '26'], ['SAT', '27'], ['SUN', '28']];
const timeDefs = ['6:30 PM', '7:00 PM', '7:30 PM', '8:00 PM', '8:30 PM', '9:00 PM'];

export default function ReservationsScreen() {
  const { colors, location, push, showToast } = useApp();

  const [party, setParty] = useState(4);
  const [dayIdx, setDayIdx] = useState(1);
  const [timeIdx, setTimeIdx] = useState(2);
  const [confirmed, setConfirmed] = useState(false);

  const day = `${dayDefs[dayIdx][0]} ${dayDefs[dayIdx][1]}`;
  const time = timeDefs[timeIdx];

  const confirm = async () => {
    const date = `${dayDefs[dayIdx][0]} ${dayDefs[dayIdx][1]}`;
    try {
      const res = await api.createReservation({ location_id: location.id, date, time: timeDefs[timeIdx], party_size: party });
      if (res.ok) setConfirmed(true);
      else showToast('⚠️', 'Could not book', res.error || 'Please try again');
    } catch (e) {
      showToast('⚠️', 'Could not book', e.message);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.ink }]}>Reserve a table</Text>
        <Text style={[styles.sub, { color: colors.muted }]}>{location.city} · dining room</Text>

        {!location.has_dining ? (
          <View style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}>
            <Text style={{ fontSize: 30 }}>🥂</Text>
            <Text style={[styles.cardHeading, { color: colors.ink }]}>{location.city} IS VIP TABLE SERVICE ONLY</Text>
            <Text style={[styles.para, { color: colors.ink2 }]}>
              This location doesn't take dining reservations — but you can book a VIP table with bottle service or inquire about a private event.
            </Text>
            <Pressable onPress={() => push('vip')} style={[styles.primaryBtn, { backgroundColor: colors.amber }]}>
              <Text style={[styles.primaryBtnText, { color: colors.onAmber }]}>EXPLORE VIP TABLE SERVICE</Text>
            </Pressable>
          </View>
        ) : confirmed ? (
          <View style={[styles.successCard, { borderColor: colors.green, backgroundColor: colors.surface }]}>
            <View style={[styles.successCircle, { backgroundColor: colors.green }]}>
              <Text style={{ color: '#fff', fontSize: 28 }}>✓</Text>
            </View>
            <Text style={[styles.successTitle, { color: colors.ink }]}>TABLE BOOKED!</Text>
            <Text style={[styles.successDetails, { color: colors.ink2 }]}>
              Party of {party} · {day} at {time}{'\n'}{location.city} dining room
            </Text>
            <Text style={[styles.successNote, { color: colors.muted }]}>
              Confirmation sent to your phone · members get a brunch offer
            </Text>
            <Pressable onPress={() => setConfirmed(false)} style={[styles.outlineBtn, { borderColor: colors.line }]}>
              <Text style={[styles.outlineBtnText, { color: colors.ink }]}>Book another</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ marginTop: 18 }}>
            <Text style={[styles.label, { color: colors.muted }]}>PARTY SIZE</Text>
            <View style={styles.wrapRow}>
              {partyDefs.map((p) => {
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

            <Text style={[styles.label, { color: colors.muted, marginTop: 18 }]}>DAY</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {dayDefs.map(([dow, date], i) => {
                const sel = dayIdx === i;
                return (
                  <Pressable
                    key={date}
                    onPress={() => setDayIdx(i)}
                    style={[styles.dayBtn, { borderColor: sel ? colors.amber : colors.line, backgroundColor: sel ? colors.amber : colors.surface }]}
                  >
                    <Text style={[styles.dow, { color: sel ? colors.onAmber : colors.ink }]}>{dow}</Text>
                    <Text style={[styles.dayDate, { color: sel ? colors.onAmber : colors.ink }]}>{date}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <Text style={[styles.label, { color: colors.muted, marginTop: 18 }]}>TIME</Text>
            <View style={styles.wrapRow}>
              {timeDefs.map((t, i) => {
                const sel = timeIdx === i;
                return (
                  <Pressable
                    key={t}
                    onPress={() => setTimeIdx(i)}
                    style={[styles.timeBtn, { borderColor: sel ? colors.amber : colors.line, backgroundColor: sel ? colors.amber : colors.surface }]}
                  >
                    <Text style={[styles.timeText, { color: sel ? colors.onAmber : colors.ink }]}>{t}</Text>
                  </Pressable>
                );
              })}
            </View>

            <Pressable onPress={confirm} style={[styles.confirmBtn, { backgroundColor: colors.amber }]}>
              <Text style={[styles.confirmText, { color: colors.onAmber }]}>CONFIRM RESERVATION</Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.display, fontSize: 30 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },

  card: { marginTop: 18, borderWidth: 1, borderRadius: 18, padding: 18 },
  cardHeading: { fontFamily: FONTS.heading, fontSize: 16, marginTop: 8, letterSpacing: 0.5 },
  para: { fontFamily: FONTS.body, fontSize: 13, lineHeight: 19, marginVertical: 0, marginTop: 8, marginBottom: 14 },
  primaryBtn: { borderRadius: 13, paddingVertical: 14, alignItems: 'center' },
  primaryBtnText: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 1 },

  label: { fontFamily: FONTS.headingMed, fontSize: 11, letterSpacing: 1.5, marginBottom: 9 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  partyBtn: { width: 46, height: 46, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  partyText: { fontFamily: FONTS.bodyXBold, fontSize: 15 },

  dayBtn: { borderWidth: 1, borderRadius: 13, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center' },
  dow: { fontFamily: FONTS.heading, fontSize: 10, letterSpacing: 0.5, opacity: 0.7 },
  dayDate: { fontFamily: FONTS.bodyXBold, fontSize: 16 },

  timeBtn: { borderWidth: 1, borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14 },
  timeText: { fontFamily: FONTS.bodyBold, fontSize: 13.5 },

  confirmBtn: { marginTop: 24, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  confirmText: { fontFamily: FONTS.heading, fontSize: 15, letterSpacing: 1 },

  successCard: { marginTop: 18, borderWidth: 1, borderRadius: 18, padding: 20, alignItems: 'center' },
  successCircle: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  successTitle: { fontFamily: FONTS.heading, fontSize: 18, marginTop: 12 },
  successDetails: { fontFamily: FONTS.body, fontSize: 13.5, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  successNote: { fontFamily: FONTS.body, fontSize: 12, marginTop: 8, textAlign: 'center' },
  outlineBtn: { borderWidth: 1, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 20, marginTop: 14 },
  outlineBtnText: { fontFamily: FONTS.bodyBold, fontSize: 13 },
});
