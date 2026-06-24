import React, { useState } from 'react';
import { Modal, View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { Icon } from './icons.js';
import { FONTS } from '../theme.js';

// Cross-platform, dependency-free date selector: the guest picks a real upcoming
// date from a list instead of typing one, so an invalid/typo'd date is impossible.
function upcomingDates(count = 90) {
  const base = new Date();
  const out = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    out.push({
      key: `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
      label: d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
    });
  }
  return out;
}

export default function DatePickerField({ value, onChange, placeholder = 'Select a date' }) {
  const { colors } = useApp();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const dates = upcomingDates();

  return (
    <>
      <Pressable onPress={() => setOpen(true)} style={[styles.field, { backgroundColor: colors.surface2, borderColor: colors.line }]}>
        <Text style={[styles.value, { color: value ? colors.ink : colors.muted }]}>{value || placeholder}</Text>
        <Icon name="calendar" size={18} color={colors.muted} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={[styles.scrim, { backgroundColor: colors.scrim }]} onPress={() => setOpen(false)}>
          <Pressable
            style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 16 }]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={[styles.grip, { backgroundColor: colors.line }]} />
            <Text style={[styles.title, { color: colors.ink }]}>SELECT A DATE</Text>
            <ScrollView style={{ maxHeight: 380, marginTop: 8 }} showsVerticalScrollIndicator={false}>
              {dates.map((d) => {
                const sel = value === d.label;
                return (
                  <Pressable
                    key={d.key}
                    onPress={() => { onChange(d.label); setOpen(false); }}
                    style={[styles.row, { borderBottomColor: colors.line }]}
                  >
                    <Text style={[styles.rowText, { color: sel ? colors.amber : colors.ink }]}>{d.label}</Text>
                    {sel && <Icon name="check" size={16} color={colors.amber} />}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderRadius: 0, paddingVertical: 14, paddingHorizontal: 15, marginTop: 8 },
  value: { fontFamily: FONTS.body, fontSize: 15 },
  scrim: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingHorizontal: 20, paddingTop: 22 },
  grip: { width: 40, height: 4, borderRadius: 0, alignSelf: 'center', marginBottom: 16 },
  title: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1 },
  rowText: { fontFamily: FONTS.bodySemi, fontSize: 15 },
});
