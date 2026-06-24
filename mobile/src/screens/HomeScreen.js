import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Image } from 'react-native';
import { SvgCss } from 'react-native-svg/css';
import { useApp } from '../context/AppContext.js';
import { RHG_LOGO_XML } from '../components/rhgLogo.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';
import { Chevron, Icon } from '../components/icons.js';

const HH_IMAGE = 'https://dierkswhiskeyrow.com/wp-content/uploads/whiskey-row-food.webp';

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
    { icon: 'cocktail', image: 'https://dierkswhiskeyrow.com/wp-content/uploads/Whiskey-Row-Reservations.webp', title: 'Order Drinks', sub: 'Cocktails, beer & more', go: () => go('menu', { category: 'cocktails' }) },
    { icon: 'burger', image: 'https://dierkswhiskeyrow.com/wp-content/uploads/whiskey-row-food-08.webp', title: 'Food Menu', sub: 'Kitchen & brunch', go: () => go('menu', { category: 'food' }) },
    { icon: 'bottle', image: 'https://dierkswhiskeyrow.com/wp-content/uploads/scottsdale-2.webp', title: 'VIP Tables', sub: 'Bottle service', go: () => push('vip') },
    { icon: 'boot', logo: true, title: 'Rewards', sub: 'Offers & invites', go: () => go('rewards') },
  ];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={{ marginBottom: 16, marginTop: 2 }}>
        <Text style={[styles.greet, { color: colors.muted }]}>{greeting().toUpperCase()}, {firstName.toUpperCase()}</Text>
        <Text style={[styles.city, { color: colors.ink }]}>{location.city}, {location.state}</Text>
      </View>

      {hh.active && (
        <Pressable onPress={() => go('menu', { category: 'happyhour' })} style={styles.hhWrap}>
          <View style={styles.hhBanner}>
            <Image source={{ uri: HH_IMAGE }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(20,10,4,0.62)' }]} />
            <View style={styles.hhTopRow}>
              <View style={styles.hhDot} />
              <Text style={styles.hhKicker}>HAPPY HOUR · LIVE NOW</Text>
            </View>
            <Text style={styles.hhBig}>Cocktails from $8</Text>
            <Text style={styles.hhSub}>Ends {hh.endLabel} · tap to see what's discounted →</Text>
          </View>
        </Pressable>
      )}

      <View style={styles.grid}>
        {tiles.map((t) => (
          t.image ? (
            <Pressable key={t.title} onPress={t.go} style={[styles.photoTile, { borderColor: colors.line }]}>
              <Image source={{ uri: t.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,6,3,0.55)' }]} />
              <View style={styles.photoText}>
                <Text style={styles.photoTitle}>{t.title.toUpperCase()}</Text>
                <Text style={styles.photoSub}>{t.sub}</Text>
              </View>
            </Pressable>
          ) : t.logo ? (
            <Pressable key={t.title} onPress={t.go} style={[styles.logoTile, { borderColor: colors.line }]}>
              <View style={styles.logoWrap}>
                <SvgCss xml={RHG_LOGO_XML} width={56} height={48} />
              </View>
              <View style={styles.logoText}>
                <Text style={styles.photoTitle}>{t.title.toUpperCase()}</Text>
                <Text style={styles.photoSub}>{t.sub}</Text>
              </View>
            </Pressable>
          ) : (
            <Pressable key={t.title} onPress={t.go} style={[styles.tile, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <View style={[styles.tileIcon, { backgroundColor: colors.chip }]}>
                <Icon name={t.icon} size={20} color={colors.amber} />
              </View>
              <View>
                <Text style={[styles.tileTitle, { color: colors.ink }]}>{t.title.toUpperCase()}</Text>
                <Text style={[styles.tileSub, { color: colors.muted }]}>{t.sub}</Text>
              </View>
            </Pressable>
          )
        ))}
      </View>

      <View style={styles.sectionRow}>
        <Text style={[styles.sectionTitle, { color: colors.ink }]}>TONIGHT AT {location.city.toUpperCase()}</Text>
        <Pressable onPress={() => go('events')}><Text style={[styles.allLink, { color: colors.amber }]}>All events</Text></Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 12 }}>
        {events.map((ev) => (
          <Pressable key={ev.id} onPress={() => go('events')} style={[styles.evCard, { backgroundColor: colors.surface, borderColor: colors.line }]}>
            <View style={styles.evImg}>
              <View style={[StyleSheet.absoluteFill, { backgroundColor: '#3a1d0d' }]} />
              {ev.image ? (
                <Image source={{ uri: ev.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
              ) : null}
              <View style={styles.evDay}><Text style={styles.evDayText}>{ev.day}</Text></View>
            </View>
            <View style={{ padding: 12 }}>
              <Text style={[styles.evTitle, { color: colors.ink }]} numberOfLines={2}>{ev.title}</Text>
              <Text style={[styles.evTime, { color: colors.muted }]}>{ev.time}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <Pressable onPress={() => go('rewards')} style={[styles.rewardsMini, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        <View style={[styles.rewardsIcon, { backgroundColor: colors.amber }]}>
          <Icon name="gift" size={26} color="#fff" />
        </View>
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
  hhWrap: { marginBottom: 16, borderRadius: 0, overflow: 'hidden' },
  hhBanner: { padding: 17, borderRadius: 0, overflow: 'hidden', minHeight: 124, justifyContent: 'center', backgroundColor: '#2c160a' },
  hhTopRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  hhDot: { width: 7, height: 7, borderRadius: 0, backgroundColor: '#fff' },
  hhKicker: { fontFamily: FONTS.heading, letterSpacing: 2, fontSize: 11, color: '#FBF4E8' },
  hhBig: { fontFamily: FONTS.display, fontSize: 23, color: '#FBF4E8', marginTop: 5 },
  hhSub: { fontFamily: FONTS.body, fontSize: 12.5, color: '#FBF4E8', opacity: 0.9, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: { width: '48.5%', borderWidth: 1, borderRadius: 0, padding: 15, minHeight: 104, justifyContent: 'space-between' },
  photoTile: { width: '48.5%', borderWidth: 1, borderRadius: 0, minHeight: 104, overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: '#2c160a' },
  logoTile: { width: '48.5%', borderWidth: 1, borderRadius: 0, minHeight: 104, padding: 14, justifyContent: 'space-between', backgroundColor: '#241710' },
  logoWrap: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  logoText: { alignSelf: 'stretch' },
  photoText: { padding: 14 },
  photoTitle: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 0.5, color: '#FBF4E8' },
  photoSub: { fontFamily: FONTS.body, fontSize: 11.5, marginTop: 2, color: '#FBF4E8', opacity: 0.9 },
  tileIcon: { width: 36, height: 36, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  tileTitle: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 0.5, marginTop: 10 },
  tileSub: { fontFamily: FONTS.body, fontSize: 11.5, marginTop: 2 },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 24, marginBottom: 11 },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 15, letterSpacing: 1 },
  allLink: { fontFamily: FONTS.bodyBold, fontSize: 12.5 },
  evCard: { width: 168, borderWidth: 1, borderRadius: 0, overflow: 'hidden' },
  evImg: { aspectRatio: 3 / 4, justifyContent: 'flex-end', padding: 10, backgroundColor: '#2c160a' },
  evDay: { alignSelf: 'flex-start', backgroundColor: 'rgba(10,6,3,0.65)', borderRadius: 0, paddingVertical: 4, paddingHorizontal: 8 },
  evDayText: { fontFamily: FONTS.heading, fontSize: 10, letterSpacing: 1, color: '#fff' },
  evTitle: { fontFamily: FONTS.bodyXBold, fontSize: 13.5, lineHeight: 17 },
  evTime: { fontFamily: FONTS.body, fontSize: 11.5, marginTop: 3 },
  rewardsMini: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 22, borderWidth: 1, borderRadius: 0, padding: 16 },
  rewardsIcon: { width: 50, height: 50, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  rewardsTitle: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 0.5 },
  rewardsSub: { fontFamily: FONTS.body, fontSize: 12, marginTop: 2 },
});
