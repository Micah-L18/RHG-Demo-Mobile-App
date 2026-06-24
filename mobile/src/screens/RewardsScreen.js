import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { Icon } from '../components/icons.js';
import { FONTS } from '../theme.js';

export default function RewardsScreen() {
  const { colors, location, user, showToast } = useApp();
  const [data, setData] = useState(null);

  useEffect(() => {
    let alive = true;
    api.rewards().then((r) => { if (alive) setData(r); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  if (!data) {
    return (
      <ScrollView contentContainerStyle={{ paddingBottom: 28, paddingTop: 40 }} showsVerticalScrollIndicator={false}>
        <Text style={[styles.loading, { color: colors.muted }]}>Loading…</Text>
      </ScrollView>
    );
  }

  const firstName = (user?.name || 'there').split(' ')[0];
  const { offers = [], invites = [], comms = {} } = data;

  const onRedeem = async (offer) => {
    try {
      await api.redeemOffer(offer.id);
      setData((d) => ({ ...d, offers: d.offers.map((o) => (o.id === offer.id ? { ...o, redeemed: true } : o)) }));
      showToast('ticket', 'Saved to your wallet', `Show "${offer.name}" at the bar`);
    } catch (e) {
      showToast('warning', 'Could not redeem', e.message);
    }
  };

  const onRsvp = async (invite) => {
    try {
      const res = await api.rsvpInvite(invite.id);
      setData((d) => ({ ...d, invites: d.invites.map((iv) => (iv.id === invite.id ? { ...iv, rsvped: res.rsvped } : iv)) }));
      showToast('music', res.rsvped ? "You're in!" : 'RSVP removed', invite.name);
    } catch (e) {
      showToast('warning', 'Could not RSVP', e.message);
    }
  };

  const onToggle = async (key, newValue) => {
    try {
      const res = await api.updateComms({ [key]: newValue });
      setData((d) => ({ ...d, comms: res.comms }));
    } catch (e) {
      showToast('warning', 'Could not update', e.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={{ paddingHorizontal: 18 }}>
        <View style={[styles.memberCard, { backgroundColor: '#241710' }]}>
          <View style={styles.memberTop}>
            <Text style={styles.memberKicker}>RIOT REWARDS · RHG eCLUB</Text>
            <Icon name="boot" size={24} color="#F4EBDB" />
          </View>
          <Text style={styles.memberHey}>Hey, {firstName}</Text>
          <Text style={styles.memberSince}>Member since {data.member_since} · {location.city}</Text>
          <Text style={styles.memberBlurb}>
            News, party invites, birthday gifts and members-only discounts — sent straight to your phone & inbox.
          </Text>
          <View style={styles.memberChips}>
            <View style={styles.memberChip}>
              <Icon name="mail" size={14} color="#F4EBDB" />
              <Text style={styles.memberChipText}>Email {comms.email ? 'on' : 'off'}</Text>
            </View>
            <View style={styles.memberChip}>
              <Icon name="message" size={14} color="#F4EBDB" />
              <Text style={styles.memberChipText}>SMS {comms.sms ? 'on' : 'off'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionRow}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>YOUR OFFERS</Text>
          <Text style={[styles.sectionRight, { color: colors.muted }]}>Sent to you · show at the bar</Text>
        </View>
        <View style={styles.col}>
          {offers.map((offer) => (
            <View
              key={offer.id}
              style={[styles.offerRow, { borderColor: offer.redeemed ? colors.green : colors.line, backgroundColor: colors.surface }]}
            >
              <View style={[styles.iconCircle, { backgroundColor: colors.chip }]}>
                <Icon name={offer.icon} size={22} color={colors.amber} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.offerName, { color: colors.ink }]}>{offer.name}</Text>
                <Text style={[styles.offerDetail, { color: colors.muted }]}>{offer.detail}</Text>
              </View>
              <Pressable
                onPress={() => !offer.redeemed && onRedeem(offer)}
                style={[styles.offerBtn, { backgroundColor: offer.redeemed ? colors.green : colors.amber }]}
              >
                {offer.redeemed ? (
                  <View style={styles.btnRow}>
                    <Icon name="check" size={13} color="#fff" />
                    <Text style={[styles.offerBtnText, { color: '#fff' }]}>SAVED</Text>
                  </View>
                ) : (
                  <Text style={[styles.offerBtnText, { color: colors.onAmber }]}>REDEEM</Text>
                )}
              </Pressable>
            </View>
          ))}
        </View>

        <Text style={[styles.header, { color: colors.ink }]}>MEMBERS-ONLY INVITES</Text>
        <View style={styles.col}>
          {invites.map((invite) => (
            <View key={invite.id} style={[styles.inviteCard, { borderColor: colors.line, backgroundColor: colors.surface }]}>
              <View style={styles.inviteTop}>
                <View style={[styles.iconCircle, { backgroundColor: colors.chip }]}>
                  <Icon name={invite.icon} size={22} color={colors.amber} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.inviteName, { color: colors.ink }]}>{invite.name}</Text>
                  <Text style={[styles.inviteWhen, { color: colors.muted }]}>{invite.when}</Text>
                </View>
              </View>
              <Text style={[styles.inviteDetail, { color: colors.ink2 }]}>{invite.detail}</Text>
              <Pressable
                onPress={() => onRsvp(invite)}
                style={[
                  styles.inviteBtn,
                  invite.rsvped
                    ? { backgroundColor: colors.green, borderColor: colors.green }
                    : { backgroundColor: 'transparent', borderColor: colors.line },
                ]}
              >
                {invite.rsvped ? (
                  <View style={styles.btnRow}>
                    <Icon name="check" size={13} color="#fff" />
                    <Text style={[styles.inviteBtnText, { color: '#fff' }]}>GOING</Text>
                  </View>
                ) : (
                  <Text style={[styles.inviteBtnText, { color: colors.ink }]}>RSVP</Text>
                )}
              </Pressable>
            </View>
          ))}
        </View>

        <Text style={[styles.header, { color: colors.ink }]}>HOW WE REACH YOU</Text>
        <View style={[styles.prefRow, { borderBottomColor: colors.line }]}>
          <View style={styles.prefIcon}><Icon name="mail" size={20} color={colors.ink2} /></View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.prefLabel, { color: colors.ink }]}>Email</Text>
            <Text style={[styles.prefDetail, { color: colors.muted }]}>News, invites & e-offers</Text>
          </View>
          <Pressable
            onPress={() => onToggle('email', !comms.email)}
            style={[styles.toggle, { backgroundColor: comms.email ? colors.green : colors.chip }]}
          >
            <View style={[styles.knob, { left: comms.email ? 23 : 3 }]} />
          </Pressable>
        </View>
        <View style={[styles.prefRow, { borderBottomColor: colors.line }]}>
          <View style={styles.prefIcon}><Icon name="message" size={20} color={colors.ink2} /></View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.prefLabel, { color: colors.ink }]}>Text messages</Text>
            <Text style={[styles.prefDetail, { color: colors.muted }]}>Birthday gifts & flash discounts</Text>
          </View>
          <Pressable
            onPress={() => onToggle('sms', !comms.sms)}
            style={[styles.toggle, { backgroundColor: comms.sms ? colors.green : colors.chip }]}
          >
            <View style={[styles.knob, { left: comms.sms ? 23 : 3 }]} />
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: { fontFamily: FONTS.body, fontSize: 14, textAlign: 'center' },
  memberCard: { padding: 22, paddingHorizontal: 20, borderRadius: 0, overflow: 'hidden' },
  memberTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  memberKicker: { fontFamily: FONTS.headingMed, letterSpacing: 2, fontSize: 11, color: '#F4EBDB', opacity: 0.85 },
  memberHey: { fontFamily: FONTS.display, fontSize: 30, color: '#F4EBDB', marginTop: 10 },
  memberSince: { fontFamily: FONTS.body, fontSize: 12, color: '#F4EBDB', opacity: 0.8, marginTop: 4 },
  memberBlurb: { fontFamily: FONTS.body, fontSize: 13, color: '#F4EBDB', opacity: 0.92, marginTop: 12, lineHeight: 19 },
  memberChips: { flexDirection: 'row', marginTop: 14, gap: 8 },
  memberChip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(224,178,74,0.18)', borderColor: 'rgba(224,178,74,0.4)', borderWidth: 1, borderRadius: 0, paddingVertical: 5, paddingHorizontal: 11 },
  memberChipText: { fontFamily: FONTS.body, fontSize: 12, color: '#F4EBDB' },
  sectionRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 22, marginBottom: 10 },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 1 },
  sectionRight: { fontFamily: FONTS.body, fontSize: 11.5 },
  col: { gap: 11 },
  offerRow: { flexDirection: 'row', alignItems: 'center', gap: 13, borderWidth: 1, borderRadius: 0, paddingVertical: 13, paddingHorizontal: 14 },
  iconCircle: { width: 46, height: 46, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  offerName: { fontFamily: FONTS.bodyXBold, fontSize: 14 },
  offerDetail: { fontFamily: FONTS.body, fontSize: 11.5, marginTop: 2 },
  offerBtn: { borderRadius: 0, paddingVertical: 9, paddingHorizontal: 14 },
  offerBtnText: { fontFamily: FONTS.heading, fontSize: 12, letterSpacing: 0.5 },
  header: { fontFamily: FONTS.heading, fontSize: 14, letterSpacing: 1, marginTop: 24, marginBottom: 10 },
  inviteCard: { borderWidth: 1, borderRadius: 0, padding: 14 },
  inviteTop: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  inviteName: { fontFamily: FONTS.bodyXBold, fontSize: 14 },
  inviteWhen: { fontFamily: FONTS.body, fontSize: 11.5 },
  inviteDetail: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 8, lineHeight: 17 },
  inviteBtn: { marginTop: 11, borderWidth: 1, paddingVertical: 11, borderRadius: 0 },
  inviteBtnText: { fontFamily: FONTS.heading, fontSize: 13, letterSpacing: 0.5, textAlign: 'center' },
  prefRow: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 13, borderBottomWidth: 1 },
  prefIcon: { width: 24, alignItems: 'center' },
  btnRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  prefLabel: { fontFamily: FONTS.bodyBold, fontSize: 14 },
  prefDetail: { fontFamily: FONTS.body, fontSize: 11.5 },
  toggle: { width: 48, height: 28, borderRadius: 0, justifyContent: 'center' },
  knob: { position: 'absolute', top: 3, width: 22, height: 22, borderRadius: 0, backgroundColor: '#fff' },
});
