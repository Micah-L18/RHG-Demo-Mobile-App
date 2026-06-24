import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Image } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { Icon } from '../components/icons.js';
import TableServiceSheet from '../components/TableServiceSheet.js';
import { FONTS } from '../theme.js';

// Solid placeholder tones behind event posters (most events ship a flyer image).
const POSTER_BG = ['#3a1d0d', '#2c160a', '#3a1d0d'];

export default function EventsScreen() {
  const { colors, location } = useApp();
  const [events, setEvents] = useState([]);
  const [active, setActive] = useState(null); // event whose booking sheet is open

  useEffect(() => {
    let alive = true;
    api.events(location.id).then((r) => { if (alive) setEvents(r.events || []); }).catch(() => {});
    return () => { alive = false; };
  }, [location.id]);

  // Reflect a new / updated / canceled booking back into the list.
  const onBookingChange = (eventId, booking) => {
    setEvents((list) => list.map((e) => (e.id === eventId ? { ...e, booking } : e)));
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <View style={{ paddingHorizontal: 18 }}>
          <Text style={[styles.title, { color: colors.ink }]}>Upcoming</Text>
          <Text style={[styles.sub, { color: colors.muted }]}>Live music & events · {location.city}</Text>

          <View style={styles.list}>
            {events.map((ev, i) => (
              <View key={ev.id} style={[styles.card, { borderColor: colors.line, backgroundColor: colors.surface }]}>
                {/* Poster — shown at the flyer's native 3:4 portrait scale */}
                <View style={styles.poster}>
                  <View style={[StyleSheet.absoluteFill, { backgroundColor: POSTER_BG[i % POSTER_BG.length] }]} />
                  {ev.image ? (
                    <Image source={{ uri: ev.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                  ) : null}
                  {ev.free && (
                    <View style={[styles.freeBadge, { backgroundColor: colors.green }]}>
                      <Text style={styles.freeText}>FREE</Text>
                    </View>
                  )}
                </View>

                {/* Info bar */}
                <View style={styles.body}>
                  <Text style={[styles.evTitle, { color: colors.ink }]} numberOfLines={1}>{ev.title.toUpperCase()}</Text>
                  <Text style={[styles.when, { color: colors.amber }]}>{ev.day} · {ev.time}</Text>
                  <Text style={[styles.descr, { color: colors.muted }]} numberOfLines={2}>{ev.descr}</Text>

                  {ev.booking ? (
                    <Pressable
                      onPress={() => setActive(ev)}
                      style={[styles.bookedBtn, { borderColor: colors.green }]}
                    >
                      <Icon name="check" size={15} color={colors.green} />
                      <Text style={[styles.bookedText, { color: colors.green }]}>
                        TABLE FOR {ev.booking.party_size} · {ev.booking.arrival_time}
                      </Text>
                    </Pressable>
                  ) : (
                    <Pressable
                      onPress={() => setActive(ev)}
                      style={[styles.bookBtn, { backgroundColor: colors.amber }]}
                    >
                      <Icon name="bottle" size={15} color={colors.onAmber} />
                      <Text style={[styles.bookText, { color: colors.onAmber }]}>BOOK TABLE SERVICE</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <TableServiceSheet event={active} onClose={() => setActive(null)} onChange={onBookingChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.display, fontSize: 30 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  list: { gap: 16, marginTop: 18 },
  card: { borderWidth: 1, borderRadius: 0, overflow: 'hidden' },
  poster: { width: '100%', aspectRatio: 3 / 4, backgroundColor: '#2c160a' },
  freeBadge: { position: 'absolute', top: 12, right: 12, borderRadius: 0, paddingVertical: 5, paddingHorizontal: 9 },
  freeText: { fontFamily: FONTS.heading, fontSize: 10, color: '#fff' },
  body: { paddingVertical: 14, paddingHorizontal: 15 },
  evTitle: { fontFamily: FONTS.heading, fontSize: 17, letterSpacing: 0.5 },
  when: { fontFamily: FONTS.heading, fontSize: 12, letterSpacing: 1, marginTop: 4 },
  descr: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 6, lineHeight: 17 },
  bookBtn: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 0 },
  bookText: { fontFamily: FONTS.heading, fontSize: 13.5, letterSpacing: 0.5 },
  bookedBtn: { marginTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 11, borderRadius: 0, borderWidth: 1.5 },
  bookedText: { fontFamily: FONTS.heading, fontSize: 13, letterSpacing: 0.5 },
});
