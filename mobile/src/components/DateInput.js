import React from 'react';
import { Platform, TextInput, StyleSheet } from 'react-native';
import { useApp } from '../context/AppContext.js';
import { FONTS } from '../theme.js';

// A real date input. On web it renders the browser's native <input type="date">
// (a calendar — handles any date incl. past birthdays, no typos). On native it
// falls back to a numeric TextInput. Use this for free-range dates like DOB;
// use DatePickerField for picking an upcoming reservation date.
export default function DateInput({ value, onChange, placeholder = 'MM / DD / YYYY', min, max }) {
  const { colors } = useApp();

  if (Platform.OS === 'web') {
    return React.createElement('input', {
      type: 'date',
      value: value || '',
      min,
      max,
      onChange: (e) => onChange(e.target.value),
      style: {
        marginTop: 8,
        width: '100%',
        boxSizing: 'border-box',
        backgroundColor: colors.surface2,
        color: colors.ink,
        borderWidth: 1,
        borderStyle: 'solid',
        borderColor: colors.line,
        borderRadius: 0,
        padding: 14,
        fontSize: 15,
        fontFamily: FONTS.body,
        outline: 'none',
      },
    });
  }

  return (
    <TextInput
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor={colors.muted}
      keyboardType="numbers-and-punctuation"
      style={[styles.input, { backgroundColor: colors.surface2, borderColor: colors.line, color: colors.ink }]}
    />
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderRadius: 0, paddingVertical: 14, paddingHorizontal: 15, fontFamily: FONTS.body, fontSize: 15, marginTop: 8 },
});
