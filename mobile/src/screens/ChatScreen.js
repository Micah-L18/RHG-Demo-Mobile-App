import React, { useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { paymentLabel } from '../payments.js';
import ChatMarkdown from '../components/ChatMarkdown.js';
import { Icon } from '../components/icons.js';
import { FONTS } from '../theme.js';

const SUGGESTIONS = [
  "What's cheap right now?",
  "Order me two Same Ol' Fashioneds",
  'Any live music this weekend?',
  'What offers do I have?',
  'Book a table for 4',
];

export default function ChatScreen() {
  const { colors, location, push, go, requestOrderConfirm, requestBookingConfirm, chatMessages: messages, setChatMessages: setMessages } = useApp();
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);

  const scrollEnd = () => setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 60);

  const runAction = async (action) => {
    if (!action) return;
    switch (action.kind) {
      case 'confirm_order':
        requestOrderConfirm(action.draft, (order) => {
          setMessages((m) => [
            ...m,
            {
              role: 'bot',
              text: `You're all set — order #${order.short_code || order.id} is in for $${Number(order.total).toFixed(2)}, paid with ${paymentLabel(order.payment_method)}. Your pickup QR is ready.`,
              action: { kind: 'view_order', label: 'View order & QR', order_id: order.id },
            },
          ]);
          push('order', { order });
        });
        break;
      case 'confirm_booking':
        requestBookingConfirm(action.draft, (draft) => {
          const pending = draft.booking_kind === 'vip' || draft.booking_kind === 'private';
          setMessages((m) => [
            ...m,
            {
              role: 'bot',
              text: pending
                ? `Done — your ${draft.title} request is in. A host will follow up to confirm. You'll find it under Reservations.`
                : `You're all set — ${draft.title} is booked. Show the QR pass under Reservations when you arrive.`,
              action: { kind: 'open_reservations', label: 'View in reservations' },
            },
          ]);
          go('wallet', { tab: 'reservations' });
        });
        break;
      case 'view_order':
        try { const { order } = await api.order(action.order_id); push('order', { order }); } catch { /* noop */ }
        break;
      case 'open_events': go('events'); break;
      case 'open_vip': push('vip'); break;
      case 'open_reservations': go('wallet', { tab: 'reservations' }); break;
      case 'open_rewards': go('rewards'); break;
      case 'open_menu': go('menu'); break;
      default: break;
    }
  };

  const send = async (text) => {
    const content = (text ?? input).trim();
    if (!content || typing) return;
    setInput('');
    const next = [...messages, { role: 'user', text: content }];
    setMessages(next);
    setTyping(true);
    scrollEnd();

    // history for the API: user + bot text turns only
    const history = next
      .filter((m) => m.role === 'user' || m.role === 'bot')
      .map((m) => ({ role: m.role === 'bot' ? 'assistant' : 'user', text: m.text }));

    try {
      const res = await api.chat({ location_id: location.id, messages: history });
      const toAdd = [];
      (res.steps || []).forEach((s) => toAdd.push({ role: 'tool', text: s.label, ok: s.ok }));
      toAdd.push({ role: 'bot', text: res.reply, action: res.action });
      setMessages((m) => [...m, ...toAdd]);
    } catch (e) {
      setMessages((m) => [...m, { role: 'bot', text: `Sorry — I hit a snag (${e.message}).` }]);
    } finally {
      setTyping(false);
      scrollEnd();
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <View style={[styles.chatHeader, { borderBottomColor: colors.line }]}>
        <View style={[styles.botAvatar, { backgroundColor: colors.heroBg }]}><Icon name="hat" size={22} color="#fff" /></View>
        <View>
          <Text style={[styles.chatTitle, { color: colors.ink }]}>ASK WHISKEY ROW</Text>
          <View style={styles.statusLine}>
            <View style={[styles.onlineDot, { backgroundColor: colors.green }]} />
            <Text style={[styles.chatStatus, { color: colors.green }]}>Your AI host · {location.city}</Text>
          </View>
        </View>
      </View>

      <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 16, paddingBottom: 8 }} onContentSizeChange={scrollEnd}>
        {messages.length === 0 && (
          <Text style={[styles.empty, { color: colors.muted }]}>
            Howdy! Ask me to check happy hour, order a round with a pickup QR, book a table, find live music, or pull up your rewards.
          </Text>
        )}
        {messages.map((m, i) => {
          if (m.role === 'tool') {
            return (
              <View key={i} style={styles.toolWrap}>
                <View style={[styles.toolChip, { backgroundColor: colors.surface2, borderColor: colors.line }]}>
                  <Icon name="gear" size={13} color={colors.amber} />
                  <Text style={[styles.toolText, { color: colors.ink2 }]} numberOfLines={1}>{m.text}</Text>
                  <Icon name={m.ok ? 'check' : 'close'} size={13} color={m.ok ? colors.green : colors.red} />
                </View>
              </View>
            );
          }
          if (m.role === 'user') {
            return (
              <View key={i} style={styles.userRow}>
                <View style={[styles.userBubble, { backgroundColor: colors.amber }]}>
                  <Text style={[styles.userText, { color: colors.onAmber }]}>{m.text}</Text>
                </View>
              </View>
            );
          }
          return (
            <View key={i} style={styles.botRow}>
              <View style={[styles.botMini, { backgroundColor: colors.heroBg }]}><Icon name="hat" size={16} color="#fff" /></View>
              <View style={{ flexShrink: 1 }}>
                <View style={[styles.botBubble, { backgroundColor: colors.surface, borderColor: colors.line }]}>
                  <ChatMarkdown text={m.text} color={colors.ink} style={styles.botText} />
                </View>
                {m.action && (
                  <Pressable onPress={() => runAction(m.action)} style={[styles.actionBtn, { backgroundColor: colors.ink }]}>
                    <Text style={[styles.actionText, { color: colors.bg }]}>{m.action.label} →</Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
        {typing && (
          <View style={styles.botRow}>
            <View style={[styles.botMini, { backgroundColor: colors.heroBg }]}><Icon name="hat" size={16} color="#fff" /></View>
            <View style={[styles.botBubble, { backgroundColor: colors.surface, borderColor: colors.line, flexDirection: 'row', gap: 4 }]}>
              <View style={[styles.typingDot, { backgroundColor: colors.muted }]} />
              <View style={[styles.typingDot, { backgroundColor: colors.muted }]} />
              <View style={[styles.typingDot, { backgroundColor: colors.muted }]} />
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputArea, { borderTopColor: colors.line }]}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 9 }}>
          {SUGGESTIONS.map((s) => (
            <Pressable key={s} onPress={() => send(s)} style={[styles.sugChip, { backgroundColor: colors.surface, borderColor: colors.line }]}>
              <Text style={[styles.sugText, { color: colors.ink2 }]}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.inputRow}>
          <TextInput
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => send()}
            placeholder="Message your host…"
            placeholderTextColor={colors.muted}
            style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.line, color: colors.ink }]}
            returnKeyType="send"
          />
          <Pressable onPress={() => send()} style={[styles.sendBtn, { backgroundColor: colors.amber }]}>
            <Icon name="send" size={20} color={colors.onAmber} />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingBottom: 10, borderBottomWidth: 1 },
  botAvatar: { width: 40, height: 40, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  chatTitle: { fontFamily: FONTS.heading, fontSize: 15, letterSpacing: 0.5 },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 1 },
  onlineDot: { width: 6, height: 6, borderRadius: 0 },
  chatStatus: { fontFamily: FONTS.body, fontSize: 11.5 },
  empty: { fontFamily: FONTS.body, fontSize: 13.5, textAlign: 'center', lineHeight: 20, marginTop: 30, paddingHorizontal: 20 },
  toolWrap: { alignItems: 'center', marginVertical: 7 },
  toolChip: { flexDirection: 'row', alignItems: 'center', gap: 7, borderWidth: 1, borderRadius: 0, paddingVertical: 6, paddingHorizontal: 12, maxWidth: '92%' },
  toolText: { fontFamily: FONTS.headingMed, fontSize: 11, flexShrink: 1 },
  userRow: { alignItems: 'flex-end', marginVertical: 6 },
  userBubble: { maxWidth: '80%', borderRadius: 0, borderBottomRightRadius: 0, paddingVertical: 10, paddingHorizontal: 14 },
  userText: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 19 },
  botRow: { flexDirection: 'row', gap: 9, alignItems: 'flex-end', marginVertical: 6 },
  botMini: { width: 28, height: 28, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  botBubble: { maxWidth: '85%', borderWidth: 1, borderRadius: 0, borderBottomLeftRadius: 0, paddingVertical: 11, paddingHorizontal: 14 },
  botText: { fontFamily: FONTS.body, fontSize: 14, lineHeight: 20 },
  actionBtn: { alignSelf: 'flex-start', marginTop: 8, borderRadius: 0, paddingVertical: 10, paddingHorizontal: 15 },
  actionText: { fontFamily: FONTS.heading, fontSize: 12, letterSpacing: 0.5, textTransform: 'uppercase' },
  typingDot: { width: 7, height: 7, borderRadius: 0 },
  inputArea: { borderTopWidth: 1, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 10 },
  sugChip: { borderWidth: 1, borderRadius: 0, paddingVertical: 8, paddingHorizontal: 13 },
  sugText: { fontFamily: FONTS.bodySemi, fontSize: 12.5 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, borderWidth: 1, borderRadius: 0, paddingHorizontal: 16, paddingVertical: 12, fontFamily: FONTS.body, fontSize: 14 },
  sendBtn: { width: 44, height: 44, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
});
