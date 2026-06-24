import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { api } from '../api.js';
import { FONTS } from '../theme.js';
import { Chevron } from '../components/icons.js';

const EVENT_TYPES = ['Birthday', 'Corporate buyout', 'Bachelorette', 'Bachelor', 'Other'];

export default function PrivateEventsScreen() {
  const { colors, location, user, back, showToast } = useApp();
  const [submitted, setSubmitted] = useState(false);
  const [eventType, setEventType] = useState('Birthday');
  const [date, setDate] = useState('');
  const [headcount, setHeadcount] = useState('');
  const [budget, setBudget] = useState('');
  const [contact, setContact] = useState(user?.phone || user?.email || '');

  const submit = async () => {
    try {
      await api.privateEvent({
        location_id: location.id,
        event_type: eventType,
        date,
        headcount: headcount ? Number(headcount) : undefined,
        budget,
        contact,
      });
      setSubmitted(true);
    } catch (e) {
      showToast('⚠️', 'Could not submit', e.message);
    }
  };

  const reset = () => {
    setEventType('Birthday');
    setDate('');
    setHeadcount('');
    setBudget('');
    setContact(user?.phone || user?.email || '');
    setSubmitted(false);
  };

  return (
    <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 4, paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
      <Pressable onPress={back} style={styles.back}>
        <Chevron dir="left" size={16} color={colors.amber} />
        <Text style={[styles.backText, { color: colors.amber }]}>Back</Text>
      </Pressable>

      <Text style={[styles.title, { color: colors.ink }]}>Private Events</Text>
      <Text style={[styles.sub, { color: colors.muted }]}>{location.city} · buyouts, birthdays & parties</Text>

      {!submitted ? (
        <View>
          <Text style={[styles.label, { color: colors.muted, marginTop: 18 }]}>EVENT TYPE</Text>
          <View style={styles.chipWrap}>
            {EVENT_TYPES.map((t) => {
              const sel = eventType === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => setEventType(t)}
                  style={[styles.chip, { backgroundColor: sel ? colors.amber : colors.surface, borderColor: sel ? colors.amber : colors.line }]}
                >
                  <Text style={[styles.chipText, { color: sel ? colors.onAmber : colors.ink }]}>{t}</Text>
                </Pressable>
              );
            })}
          </View>

          <View style={{ marginTop: 16 }}>
            <Text style={[styles.label, { color: colors.muted }]}>DATE</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="e.g. Sat Aug 16"
              placeholderTextColor={colors.muted}
              style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.line, color: colors.ink }]}
            />
          </View>

          <View style={{ marginTop: 16 }}>
            <Text style={[styles.label, { color: colors.muted }]}>HEADCOUNT</Text>
            <TextInput
              value={headcount}
              onChangeText={setHeadcount}
              placeholder="e.g. 20"
              keyboardType="numeric"
              placeholderTextColor={colors.muted}
              style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.line, color: colors.ink }]}
            />
          </View>

          <View style={{ marginTop: 16 }}>
            <Text style={[styles.label, { color: colors.muted }]}>BUDGET</Text>
            <TextInput
              value={budget}
              onChangeText={setBudget}
              placeholder="e.g. $1,500"
              placeholderTextColor={colors.muted}
              style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.line, color: colors.ink }]}
            />
          </View>

          <View style={{ marginTop: 16 }}>
            <Text style={[styles.label, { color: colors.muted }]}>CONTACT</Text>
            <TextInput
              value={contact}
              onChangeText={setContact}
              placeholder="Phone or email"
              placeholderTextColor={colors.muted}
              style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.line, color: colors.ink }]}
            />
          </View>

          <Pressable onPress={submit} style={[styles.submitBtn, { backgroundColor: colors.amber }]}>
            <Text style={[styles.submitText, { color: colors.onAmber }]}>SUBMIT INQUIRY</Text>
          </Pressable>

          <Text style={[styles.helper, { color: colors.muted }]}>Our events team will follow up to plan the details.</Text>
        </View>
      ) : (
        <View style={[styles.successCard, { borderColor: colors.green, backgroundColor: colors.surface }]}>
          <View style={[styles.successCircle, { backgroundColor: colors.green }]}>
            <Text style={styles.successCheck}>✓</Text>
          </View>
          <Text style={[styles.successTitle, { color: colors.ink }]}>INQUIRY SENT!</Text>
          <Text style={[styles.successBody, { color: colors.ink2 }]}>
            Your {eventType.toLowerCase()} at {location.city} is in our queue.{'\n'}Our events team will follow up shortly.
          </Text>
          <Pressable onPress={reset} style={[styles.againBtn, { borderColor: colors.line }]}>
            <Text style={[styles.againText, { color: colors.ink }]}>Submit another</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 10 },
  backText: { fontFamily: FONTS.bodyBold, fontSize: 13 },
  title: { fontFamily: FONTS.display, fontSize: 28 },
  sub: { fontFamily: FONTS.body, fontSize: 12.5, marginTop: 3 },
  label: { fontFamily: FONTS.headingMed, fontSize: 11, letterSpacing: 1.5, marginBottom: 9 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  chipText: { fontFamily: FONTS.bodySemi, fontSize: 13 },
  input: { borderWidth: 1, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 15, fontFamily: FONTS.body, fontSize: 15, marginTop: 8 },
  submitBtn: { marginTop: 24, borderRadius: 14, paddingVertical: 16, alignItems: 'center' },
  submitText: { fontFamily: FONTS.heading, fontSize: 15, letterSpacing: 1 },
  helper: { fontFamily: FONTS.body, fontSize: 12, textAlign: 'center', marginTop: 12 },
  successCard: { borderWidth: 1, borderRadius: 18, padding: 20, alignItems: 'center', marginTop: 18 },
  successCircle: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center' },
  successCheck: { color: '#fff', fontSize: 28 },
  successTitle: { fontFamily: FONTS.heading, fontSize: 18, marginTop: 12 },
  successBody: { fontFamily: FONTS.body, fontSize: 13.5, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  againBtn: { borderWidth: 1, borderRadius: 13, paddingVertical: 13, paddingHorizontal: 22, marginTop: 16 },
  againText: { fontFamily: FONTS.bodyBold, fontSize: 14 },
});
