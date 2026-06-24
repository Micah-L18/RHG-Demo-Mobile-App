import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';
import { Chevron } from '../components/icons.js';

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
};

export default function HomeScreen() {
  const { colors, location, user, go, push } = useApp();
  const [events, setEvents] = useState([]);
  const firstName = (user?.name || 'there').split(' ')[0];
  const hh = location?.happy_hour || {};

  useEffect(() => {
    let alive = true;
    api.events(location.id).then((r) => { if (alive) setEvents(r.events || []); }).catch(() => {});
    return () => { alive = false; };
  }, [location.id]);

  const tiles = [
    { icon: '🍸', title: 'Order Drinks', sub: 'To your tab + QR pickup', go: () => go('menu') },
    { icon: '📖', title: 'The Menu', sub: 'Food, cocktails, brunch', go: () => go('menu') },
    { icon: '📅', title: 'Reserve', sub: 'Dining table', go: () => push('reservations') },
    { icon: '🍾', title: 'VIP Tables', sub: 'Bottle service', go: () => push('vip') },
    { icon: '🎸', title: 'Events', sub: 'Live music & nights', go: () => go('events') },
    { icon: '🥾', title: 'Rewards', sub: 'Offers & invites', go: () => go('rewards') },
  ];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={{ marginBottom: 16, marginTop: 2 }}>
        <Text style={[styles.greet, { color: colors.muted }]}>{greeting().toUpperCase()}, {firstName.toUpperCase()}</Text>
        <Text style={[styles.city, { color: colors.ink }]}>{location.city}, {location.state}</Text>
      </View>

      {hh.active && (
        <Pressable onPress={() => go('menu')} style={styles.hhWrap}>
          <LinearGradient colors={[colors.red, colors.amber]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0.5 }} style={styles.hhBanner}>
            <View style={styles.hhTopRow}>
              <View style={styles.hhDot} />
              <Text style={styles.hhKicker}>HAPPY HOUR · LIVE NOW</Text>
            </View>
            <Text style={styles.hhBig}>Cocktails from $8</Text>
            <Text style={styles.hhSub}>Ends {hh.endLabel} · tap to see what's discounted →</Text>
          </LinearGradient>
        </Pressable>
      )}

      <View style={styles.grid}>
        {tiles.map((t) => (
          <Pressable key={t.title} onPress={t.go} style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <View style={[styles.tileIcon, { backgroundColor: colors.chip }]}>
              <Text style={{ fontSize: 18 }}>{t.icon}</Text>
            </View>
            <View>
              <Text style={[styles.tileTitle, { color: colors.ink }]}>{t.title.toUpperCase()}</Text>
              <Text style={[styles.tileSub, { color: colors.muted }]}>{t.sub}</Text>
            </View>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>TONIGHT AT {location.city.toUpperCase()}</Text>
        <Pressable onPress={() => go('events')}><Text style={[styles.allLink, { color: colors.amber }]}>All events</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 12 }}>
        {events.map((ev) => (
          <Pressable key={ev.id} onPress={() => go('events')} style={[styles.evCard, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <LinearGradient colors={['#7a3b1c', '#3a1d0d']} style={styles.evImg}>
              <View style={styles.evDay}><Text style={styles.evDayText}>{ev.day}</Text></View>
            </LinearGradient>
            <View style={{ padding: 12 }}>
              <Text style={[styles.evTitle, { color: colors.ink }]} numberOfLines={2}>{ev.title}</Text>
              <Text style={[styles.evTime, { color: colors.muted }]}>{ev.time}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <Pressable onPress={() => go('rewards')} style={[styles.rewardsMini, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <LinearGradient colors={[colors.gold, colors.amber]} style={styles.rewardsIcon}>
          <Text style={{ fontSize: 24 }}>🎁</Text>
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={[styles.rewardsTitle, { color: colors.ink }]}>RIOT REWARDS</Text>
          <Text style={[styles.rewardsSub, { color: colors.muted }]}>4 offers ready · birthday gift inside</Text>
        </View>
        <Chevron color={colors.muted} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  greet: { fontFamily: FONTS.headingMed, fontSize: 12, letterSpacing: 1 },
  city: { fontFamily: FONTS.display, fontSize: 30, marginTop: 3 },
  hhWrap: { marginBottom: 16, borderRadius: 20, overflow: 'hidden' },
  hhBanner: { padding: 17, borderRadius: 20 },
  hhTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hhDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#fff' },
  hhKicker: { fontFamily: FONTS.heading, letterSpacing: 2, fontSize: 11, color: '#FBF4E8' },
  hhBig: { fontFamily: FONTS.display, fontSize: 23, color: '#FBF4E8', marginTop: 5 },
  hhSub: { fontFamily: FONTS.body, fontSize: 12.5, color: '#FBF4E8', opacity: 0.9, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: { width: '48.5%', borderWidth: 1, borderRadius: 18, padding: 15, minHeight: 104, justifyContent: 'space-between' },
  tileIcon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 0.5, marginTop: 10 },
  tileSub: { fontFamily: FONTS.body, fontSize: 11.5, marginTop: 2 },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 24, marginBottom: 11 },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 15, letterSpacing: 1 },
  allLink: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  evCard: { width: 188, borderWidth: 1, borderRadius: 18, overflow: 'hidden' },
  evImg: { height: 96, justifyContent: 'flex-end', padding: 10 },
  evDay: { alignSelf: 'flex-start', backgroundColor: 'rgba(10,6,3,0.65)', borderRadius: 20, paddingVertical: 4, paddingHorizontal: 8 },
  evDayText: { fontFamily: FONTS.heading, fontSize: 10, letterSpacing: 1, color: '#fff' },
  evTitle: { fontFamily: FONTS.bodyXBold, fontSize: 13.5, lineHeight: 17 },
  evTime: { fontFamily: FONTS.body, fontSize: 11.5, marginTop: 3 },
  rewardsMini: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 22, borderWidth: 1, borderRadius: 20, padding: 16 },
  rewardsIcon: { width: 50, height: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  rewardsTitle: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 0.5 },
  rewardsSub: { fontFamily: FONTS.body, fontSize: 12, marginTop: 2 },
});
