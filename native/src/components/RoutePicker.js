import React from 'react';
import { StyleSheet, View } from 'react-native';
import { placesById } from '../data/rideData';
import { colors, MotionPressable } from './ui';
import Text from './AppText';

export default function RoutePicker({ from, to, onPickFrom, onPickTo }) {
  return (
    <View style={styles.card}>
      <MotionPressable
        accessibilityRole="button"
        accessibilityLabel={`Pickup, ${placesById[from]?.name || 'Choose a place'}`}
        onPress={onPickFrom}
        style={styles.placeRow}
      >
        <View style={[styles.marker, styles.originMarker]} />
        <View style={styles.placeCopy}>
          <Text style={styles.label}>PICKUP</Text>
          <Text style={styles.placeName}>{placesById[from]?.name || 'Choose pickup'}</Text>
        </View>
        <Text style={styles.change}>Change</Text>
      </MotionPressable>
      <View style={styles.connector} />
      <MotionPressable
        accessibilityRole="button"
        accessibilityLabel={`Drop, ${placesById[to]?.name || 'Choose a place'}`}
        onPress={onPickTo}
        style={styles.placeRow}
      >
        <View style={[styles.marker, styles.destinationMarker]} />
        <View style={styles.placeCopy}>
          <Text style={styles.label}>DROP</Text>
          <Text style={styles.placeName}>{placesById[to]?.name || 'Choose destination'}</Text>
        </View>
        <Text style={styles.change}>Change</Text>
      </MotionPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  placeRow: { alignItems: 'center', flexDirection: 'row', gap: 12, minHeight: 78 },
  marker: { borderRadius: 8, height: 14, width: 14 },
  originMarker: { backgroundColor: colors.blue },
  destinationMarker: { backgroundColor: colors.green },
  placeCopy: { flex: 1, gap: 4 },
  label: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  placeName: { color: colors.ink, fontSize: 17, fontWeight: '700' },
  change: { color: colors.blue, fontSize: 13, fontWeight: '700' },
  connector: {
    backgroundColor: colors.line,
    height: 1,
    marginLeft: 26,
  },
});
