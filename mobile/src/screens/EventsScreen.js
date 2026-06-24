import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';

const GRADIENTS = [
  ['#7a3b1c', '#3a1d0d'],
  ['#5a2e16', '#2c160a'],
  ['#8a4a14', '#3a1d0d'],
];

export default function EventsScreen() {
  const { colors, location, showToast } = useApp();
  const [events, setEvents] = useState([]);

  useEffect(() => {
    let alive = true;
    api.events(location.id).then((r) => { if (alive) setEvents(r.events || []); }).catch(() => {});
    return () => { alive = false; };
  }, [location.id]);

  const onRsvp = async (ev) => {
    try {
      const res = await api.rsvpEvent(ev.id);
      setEvents((list) => list.map((e) => (e.id === ev.id ? { ...e, rsvped: res.rsvped } : e)));
      showToast('🎸', res.rsvped ? "You're going!" : 'RSVP removed', ev.title);
    } catch (e) {
      showToast('⚠️', 'Could not RSVP', e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={{ paddingHorizontal: 18 }}>
        <Text style={[styles.title, { color: colors.ink }]}>Upcoming</Text>
        <Text style={[styles.sub, { color: colors.muted }]}>Live music & events · {location.city}</Text>

        <View style={styles.list}>
          {events.map((ev, i) => (
            <View key={ev.id} style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}>
              <LinearGradient colors={GRADIENTS[i % GRADIENTS.length]} style={styles.img}>
                <View style={styles.chip}>
                  <Text style={styles.chipText}>{ev.day} · {ev.time}</Text>
                </View>
                {ev.free && (
                  <View style={[styles.freeBadge, { backgroundColor: colors.green }]}>
                    <Text style={styles.freeText}>FREE</Text>
                  </View>
                )}
              </LinearGradient>
              <View style={styles.body}>
                <Text style={[styles.evTitle, { color: colors.ink }]}>{ev.title.toUpperCase()}</Text>
                <Text style={[styles.descr, { color: colors.muted }]}>{ev.descr}</Text>
                <Pressable
                  onPress={() => onRsvp(ev)}
                  style={[
                    styles.rsvpBtn,
                    ev.rsvped
                      ? { backgroundColor: colors.green, borderColor: colors.green }
                      : { backgroundColor: 'transparent', borderColor: colors.line },
                  ]}
                >
                  <Text style={[styles.rsvpText, { color: ev.rsvped ? '#fff' : colors.ink }]}>
                    {ev.rsvped ? '✓ GOING' : 'RSVP'}
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.display, fontSize: 30 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  list: { gap: 14, marginTop: 18 },
  card: { borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
  img: { height: 120, padding: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  chip: { backgroundColor: 'rgba(10,6,3,0.65)', borderRadius: 20, paddingVertical: 5, paddingHorizontal: 10 },
  chipText: { fontFamily: FONTS.heading, fontSize: 11, letterSpacing: 1, color: '#fff' },
  freeBadge: { borderRadius: 20, paddingVertical: 5, paddingHorizontal: 9 },
  freeText: { fontFamily: FONTS.heading, fontSize: 10, color: '#fff' },
  body: { paddingVertical: 14, paddingHorizontal: 15 },
  evTitle: { fontFamily: FONTS.heading, fontSize: 17, letterSpacing: 0.5 },
  descr: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 5, lineHeight: 17 },
  rsvpBtn: { marginTop: 12, borderWidth: 1, paddingVertical: 11, borderRadius: 12 },
  rsvpText: { fontFamily: FONTS.heading, fontSize: 13, letterSpacing: 0.5, textAlign: 'center' },
});
