import React, { useMemo, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { MotionPressable, PageHeader, Screen, colors } from '../components/ui';
import { useApp } from '../context/AppContext';
import { places, placesById } from '../data/rideData';
import Text from '../components/AppText';

export default function PlacePickerScreen() {
  const params = useLocalSearchParams();
  const rawField = Array.isArray(params.field) ? params.field[0] : params.field;
  const field = typeof rawField === 'string' ? rawField : 'from';
  const isOffer = field.startsWith('offer-');
  const leg = field.endsWith('to') ? 'to' : 'from';
  const { commute, offerDraft, setCommute, setOfferDraft } = useApp();
  const selectedRoute = isOffer ? offerDraft : commute;
  const [query, setQuery] = useState('');
  const filteredPlaces = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return places;
    return places.filter(
      (place) =>
        place.name.toLowerCase().includes(normalized) ||
        place.sub.toLowerCase().includes(normalized) ||
        place.id.includes(normalized),
    );
  }, [query]);

  function choosePlace(placeId) {
    const otherLeg = leg === 'from' ? 'to' : 'from';
    const updates =
      selectedRoute[otherLeg] === placeId
        ? { [leg]: placeId, [otherLeg]: selectedRoute[leg] }
        : { [leg]: placeId };
    (isOffer ? setOfferDraft : setCommute)(updates);
    router.back();
  }

  return (
    <Screen contentStyle={styles.content}>
      <PageHeader
        title={leg === 'from' ? 'Choose pickup' : 'Choose drop'}
        subtitle="HYDERABAD"
        onBack={() => router.back()}
      />
      <TextInput
        accessibilityLabel="Search Hyderabad places"
        autoCapitalize="none"
        onChangeText={setQuery}
        placeholder="Search an area or landmark"
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        style={styles.search}
        value={query}
      />
      <Text style={styles.helper}>Popular areas</Text>
      {filteredPlaces.map((place) => (
        <MotionPressable
          accessibilityRole="button"
          accessibilityState={{ selected: selectedRoute[leg] === place.id }}
          key={place.id}
          onPress={() => choosePlace(place.id)}
          style={styles.placeRow}
        >
          <View style={styles.pin}>
            <Feather
              color={colors.blue}
              name={selectedRoute[leg] === place.id ? 'check' : 'circle'}
              size={18}
            />
          </View>
          <View style={styles.placeCopy}>
            <Text style={styles.placeName}>{place.name}</Text>
            <Text style={styles.placeSub}>{place.sub}</Text>
          </View>
          <Feather color={colors.muted} name="chevron-right" size={20} />
        </MotionPressable>
      ))}
      {filteredPlaces.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No areas found</Text>
          <Text style={styles.placeSub}>Try a broader search, like “Madhapur”.</Text>
        </View>
      ) : null}
      <Text style={styles.footer}>Only sample Hyderabad areas are available in this prototype.</Text>
      <Text style={styles.currentRoute}>
        Current: {placesById[selectedRoute.from]?.name} to {placesById[selectedRoute.to]?.name}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  search: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 16,
    fontFamily: 'InterTight_400Regular',
    minHeight: 52,
    paddingHorizontal: 16,
  },
  helper: { color: colors.muted, fontSize: 12, fontWeight: '800', letterSpacing: 0.6, marginTop: 8 },
  placeRow: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 68,
    paddingHorizontal: 14,
  },
  pin: {
    alignItems: 'center',
    backgroundColor: colors.blueSoft,
    borderRadius: 14,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  placeCopy: { flex: 1, gap: 3 },
  placeName: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  placeSub: { color: colors.muted, fontSize: 12 },
  empty: { alignItems: 'center', padding: 30 },
  emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '700', marginBottom: 6 },
  footer: { color: colors.muted, fontSize: 12, lineHeight: 17, marginTop: 8 },
  currentRoute: { color: colors.muted, fontSize: 12 },
});
