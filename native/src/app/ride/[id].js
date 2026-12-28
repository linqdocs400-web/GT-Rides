import React from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, MapPage, PageHeader, StorageNotice, colors, textStyles } from '../../components/ui';
import Text from '../../components/AppText';
import { useApp } from '../../context/AppContext';
import { LinQ, placesById } from '../../data/rideData';

export default function RideDetailScreen() {
  const params = useLocalSearchParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { matches, commute, profile, addBooking, setPendingAction, storageError } = useApp();
  const ride = matches.find((item) => item.id === id);

  if (!ride) {
    return (
      <MapPage
        header={<PageHeader title="Ride details" onBack={() => router.back()} />}
        sheetMaxHeight={0.78}
      >
        <Card>
          <Text style={textStyles.heading}>This sample match is no longer available.</Text>
          <Button label="Back to matches" onPress={() => router.replace('/matches')} />
        </Card>
      </MapPage>
    );
  }

  function requestSeat() {
    if (!profile.signedIn) {
      setPendingAction({ type: 'booking', rideId: ride.id });
      router.push('/(tabs)/profile');
      return;
    }

    addBooking(ride);
    Alert.alert('Seat requested', 'This is a demo request. No driver will receive it.');
    router.replace('/(tabs)/rides');
  }

  const parts = Object.entries(ride.match.parts);

  return (
    <MapPage
      header={<PageHeader title="Ride details" subtitle="SAMPLE RIDE" onBack={() => router.back()} />}
      sheetMaxHeight={0.78}
    >
      <StorageNotice message={storageError} />
      <Card style={styles.driverCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{ride.name[0]}</Text>
        </View>
        <View style={styles.driverCopy}>
          <Text style={styles.driverName}>{ride.name}</Text>
          <Text style={styles.meta}>{ride.vehicle.label}</Text>
          <Text style={styles.meta}>{ride.seatsLeft} seat{ride.seatsLeft === 1 ? '' : 's'} available</Text>
        </View>
        <View style={styles.score}>
          <Text style={styles.scoreNumber}>{ride.match.score}</Text>
          <Text style={styles.scoreLabel}>MATCH</Text>
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Your route</Text>
        <Text style={styles.route}>
          {placesById[commute.from]?.name} to {placesById[commute.to]?.name}
        </Text>
        <Text style={styles.meta}>
          {LinQ.clock(ride.time)} · about {ride.match.km.toFixed(1)} km
        </Text>
        <View style={styles.routeLine}>
          <View style={[styles.dot, { backgroundColor: colors.blue }]} />
          <View style={styles.routeRule} />
          <View style={[styles.dot, { backgroundColor: colors.green }]} />
        </View>
        <Text style={styles.meta}>Pickup and drop points follow the shared sample route.</Text>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Why this match</Text>
        {parts.map(([key, value]) => {
          const maximum = LinQ.WEIGHTS[key] || 1;
          return (
            <View key={key} style={styles.factor}>
              <View style={styles.factorHeader}>
                <Text style={styles.factorName}>{LinQ.LABELS[key]}</Text>
                <Text style={styles.factorValue}>{value}/{maximum}</Text>
              </View>
              <View style={styles.bar}>
                <View style={[styles.barFill, { width: `${Math.min(100, (value / maximum) * 100)}%` }]} />
              </View>
            </View>
          );
        })}
      </Card>

      <Card style={styles.fareCard}>
        <Text style={styles.cardTitle}>Estimated share</Text>
        <Text style={styles.price}>{LinQ.rupees(ride.farePaise)}</Text>
        <Text style={styles.meta}>
          Illustrative fuel rate · based on {ride.people} people in the vehicle. You will not pay
          more than the estimated share.
        </Text>
        {ride.womenOnly ? <Text style={styles.womenBadge}>Women-only ride</Text> : null}
      </Card>
      <Button label="Ask for a seat" onPress={requestSeat} />
      <Text style={styles.disclaimer}>
        Demo only · this request stays on your device and is not sent to a driver.
      </Text>
    </MapPage>
  );
}

const styles = StyleSheet.create({
  driverCard: { alignItems: 'center', flexDirection: 'row' },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.blueSoft,
    borderRadius: 26,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  avatarText: { color: colors.blue, fontSize: 20, fontWeight: '800' },
  driverCopy: { flex: 1, gap: 4 },
  driverName: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  meta: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  score: { alignItems: 'center', backgroundColor: colors.greenSoft, borderRadius: 14, padding: 10 },
  scoreNumber: { color: colors.green, fontSize: 18, fontWeight: '800' },
  scoreLabel: { color: colors.green, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  cardTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  route: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  routeLine: { alignItems: 'center', flexDirection: 'row', gap: 8, paddingVertical: 4 },
  dot: { borderRadius: 5, height: 10, width: 10 },
  routeRule: { backgroundColor: colors.line, flex: 1, height: 2 },
  factor: { gap: 6 },
  factorHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  factorName: { color: colors.muted, fontSize: 13 },
  factorValue: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  bar: { backgroundColor: colors.blueSoft, borderRadius: 5, height: 6, overflow: 'hidden' },
  barFill: { backgroundColor: colors.blue, borderRadius: 5, height: '100%' },
  fareCard: { backgroundColor: colors.blueSoft, borderColor: '#D7E2FF' },
  price: { color: colors.ink, fontSize: 34, fontWeight: '800' },
  womenBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.greenSoft,
    borderRadius: 8,
    color: colors.green,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  disclaimer: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
