import React from 'react';
import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext.js';
import { Icon } from './icons.js';
import { FONTS } from '../theme.js';

export default function LocationSheet() {
  const { locSheetOpen, closeLocations, locations, locationId, setLocation, colors } = useApp();
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={locSheetOpen} transparent animationType="slide" onRequestClose={closeLocations}>
      <Pressable style={[styles.scrim, { backgroundColor: colors.scrim }]} onPress={closeLocations}>
        <Pressable
          style={[styles.sheet, { backgroundColor: colors.surface, paddingBottom: insets.bottom + 24 }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={[styles.grip, { backgroundColor: colors.line }]} />
          <Text style={[styles.title, { color: colors.ink }]}>CHOOSE YOUR VENUE</Text>
          <View style={{ gap: 10 }}>
            {locations.map((l) => {
              const current = l.id === locationId;
              return (
                <Pressable
                  key={l.id}
                  onPress={() => { setLocation(l.id); closeLocations(); }}
                  style={[
                    styles.row,
                    { borderColor: current ? colors.amber : colors.line, backgroundColor: current ? colors.chip : colors.surface },
                  ]}
                >
                  <View style={[styles.thumb, { backgroundColor: colors.heroBg }]}>
                    <Icon name="pin" size={20} color={colors.amber} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.city, { color: colors.ink }]}>{l.city}, {l.state}</Text>
                    <Text style={[styles.short, { color: colors.muted }]}>{l.short}</Text>
                  </View>
                  {current && <Icon name="check" size={18} color={colors.amber} />}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 0, borderTopRightRadius: 0, paddingHorizontal: 18, paddingTop: 22 },
  grip: { width: 40, height: 4, borderRadius: 0, alignSelf: 'center', marginBottom: 16 },
  title: { fontFamily: FONTS.heading, letterSpacing: 1, fontSize: 16, marginBottom: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 13, borderWidth: 1, borderRadius: 0, padding: 13 },
  thumb: { width: 46, height: 46, borderRadius: 0, alignItems: 'center', justifyContent: 'center' },
  city: { fontFamily: FONTS.heading, fontSize: 15, textTransform: 'uppercase', letterSpacing: 0.5 },
  short: { fontFamily: FONTS.body, fontSize: 11.5, marginTop: 1 },
});
