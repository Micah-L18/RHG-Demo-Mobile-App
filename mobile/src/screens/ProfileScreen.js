import React, { useEffect, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';
import { Chevron, Icon } from '../components/icons.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatBirthday(raw) {
  if (!raw) return '';
  const parts = String(raw).split('-');
  if (parts.length === 2) {
    const m = Number(parts[0]);
    const d = Number(parts[1]);
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return `${MONTHS[m - 1]} ${d}`;
  }
  return String(raw);
}

export default function ProfileScreen() {
  const { colors, location, user, go, push, showToast, logout, theme, toggleTheme, chatMessages, clearChat } = useApp();
  const [orderCount, setOrderCount] = useState(0);

  const chatTurns = chatMessages.filter((m) => m.role === 'user' || m.role === 'bot').length;

  const clearChatHistory = () => {
    if (!chatTurns) {
      showToast('message', 'No chat history', 'Your AI host already has a clean slate');
      return;
    }
    Alert.alert(
      'Clear chat history?',
      'This permanently removes your saved conversation with the AI host on this device.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => { clearChat(); showToast('message', 'Chat history cleared', 'Your AI host is starting fresh'); },
        },
      ]
    );
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { orders } = await api.orders();
        if (alive) setOrderCount((orders || []).length);
      } catch (e) {
        // keep default 0
      }
    })();
    return () => { alive = false; };
  }, []);

  const initial = (user?.name || '?').trim().charAt(0).toUpperCase();

  const rows = [
    { icon: 'boot', label: 'Riot Rewards', value: 'Offers & invites', onPress: () => go('rewards') },
    { icon: 'receipt', label: 'Order history', value: `${orderCount} orders`, onPress: () => go('wallet', { tab: 'orders' }) },
    { icon: 'calendar', label: 'My reservations', value: 'View Reservations', onPress: () => go('wallet', { tab: 'reservations' }) },
    { icon: 'pin', label: 'Home venue', value: location.city },
    { icon: 'party', label: 'Plan a private event', value: 'Inquire', onPress: () => push('private') },
    { icon: 'moon', label: 'Appearance', value: theme === 'dark' ? 'Dark' : 'Light', onPress: () => toggleTheme() },
    { icon: 'bell', label: 'Notifications', value: 'On', onPress: () => showToast('bell', 'Notifications on', "We'll ping you when orders are ready") },
    { icon: 'message', label: 'AI chat history', value: chatTurns ? `${chatTurns} messages` : 'Empty', onPress: () => go('chat'), onLongPress: clearChatHistory },
  ];

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <View style={styles.topRow}>
        <View style={[styles.avatar, { borderColor: colors.amber, backgroundColor: colors.surface2 }]}>
          <Text style={[styles.avatarText, { color: colors.ink }]}>{initial}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.ink }]}>{user?.name}</Text>
          <Text style={[styles.email, { color: colors.muted }]}>{user?.email}</Text>
        </View>
      </View>

      <View style={styles.chipsRow}>
        {user?.age_verified && (
          <View style={[styles.chip, styles.chipRow, { backgroundColor: colors.green }]}>
            <Icon name="check" size={13} color="#fff" />
            <Text style={[styles.chipText, { color: '#fff', fontFamily: FONTS.bodyBold }]}>21+ Verified</Text>
          </View>
        )}
        <View style={[styles.chip, styles.chipRow, { backgroundColor: colors.chip }]}>
          <Icon name="boot" size={14} color={colors.ink2} />
          <Text style={[styles.chipText, { color: colors.ink2 }]}>eClub Member</Text>
        </View>
        <View style={[styles.chip, styles.chipRow, { backgroundColor: colors.chip }]}>
          <Icon name="cake" size={14} color={colors.ink2} />
          <Text style={[styles.chipText, { color: colors.ink2 }]}>{formatBirthday(user?.birthday)}</Text>
        </View>
      </View>

      <View style={{ marginTop: 20 }}>
        {rows.map((r) => (
          <Pressable key={r.label} onPress={r.onPress} onLongPress={r.onLongPress} disabled={!r.onPress} style={[styles.row, { borderBottomColor: colors.line }]}>
            <View style={styles.rowIcon}><Icon name={r.icon} size={20} color={colors.ink2} /></View>
            <Text style={[styles.rowLabel, { color: colors.ink }]}>{r.label}</Text>
            <Text style={[styles.rowValue, { color: colors.muted }]}>{r.value}</Text>
            {r.onPress && <Chevron dir="right" size={18} color={colors.muted} />}
          </Pressable>
        ))}
      </View>

      <Pressable onPress={logout} style={[styles.signOut, { borderColor: colors.line }]}>
        <Text style={[styles.signOutText, { color: colors.red }]}>Sign out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  avatar: { width: 66, height: 66, borderRadius: 0, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FONTS.display, fontSize: 30 },
  name: { fontFamily: FONTS.display, fontSize: 26 },
  email: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 4 },
  chipsRow: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  chip: { paddingVertical: 7, paddingHorizontal: 12, borderRadius: 0 },
  chipRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipText: { fontFamily: FONTS.bodyBold, fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 15, borderBottomWidth: 1 },
  rowIcon: { width: 24, alignItems: 'center' },
  rowLabel: { flex: 1, fontFamily: FONTS.bodyBold, fontSize: 14.5 },
  rowValue: { fontFamily: FONTS.body, fontSize: 12.5 },
  signOut: { marginTop: 22, borderWidth: 1, backgroundColor: 'transparent', paddingVertical: 14, borderRadius: 0 },
  signOutText: { fontFamily: FONTS.bodyBold, fontSize: 14, textAlign: 'center' },
});
