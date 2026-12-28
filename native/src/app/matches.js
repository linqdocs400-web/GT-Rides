import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { PageHeader, Pill, Screen, StorageNotice, colors, textStyles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { LinQ, placesById } from '../data/rideData';

const filters = ['All', 'Car', 'Bike', 'Women only'];

function RideCard({ ride, onPress }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.rideCard}>
      <View style={styles.rideTop}>
        <View style={styles.driverAvatar}>
          <Text style={styles.driverInitial}>{ride.name[0]}</Text>
        </View>
        <View style={styles.driverCopy}>
          <Text style={styles.driverName}>{ride.name}</Text>
          <Text style={styles.rideMeta}>{LinQ.clock(ride.time)} · {ride.vehicle.label}</Text>
        </View>
        <Text style={styles.fare}>{LinQ.rupees(ride.farePaise)}</Text>
      </View>
      <View style={styles.rideBottom}>
        <Text style={styles.matchScore}>{ride.match.score}% match</Text>
        <Text style={styles.rideMeta}>
          {ride.people} in the ride · {ride.seatsLeft} {ride.seatsLeft === 1 ? 'seat' : 'seats'} free
        </Text>
      </View>
      {ride.womenOnly ? <Text style={styles.womenBadge}>Women only</Text> : null}
    </Pressable>
  );
}

export default function MatchesScreen() {
  const { commute, matches, profile, storageError } = useApp();
  const [filter, setFilter] = useState('All');
  const visibleMatches = useMemo(
    () =>
      matches.filter((ride) => {
        if (filter === 'Car' && ['bike', 'scooter'].includes(ride.vehicle.type)) return false;
        if (filter === 'Bike' && !['bike', 'scooter'].includes(ride.vehicle.type)) return false;
        if (filter === 'Women only' && (!ride.womenOnly || profile.gender !== 'Woman')) return false;
        return true;
      }),
    [matches, filter, profile.gender],
  );

  return (
    <Screen>
      <StorageNotice message={storageError} />
      <PageHeader title="Your Ride Twins" subtitle="SAMPLE MATCHES" onBack={() => router.back()} />
      <View style={styles.routeSummary}>
        <Text style={styles.routeText}>
          {placesById[commute.from]?.name} <Text style={styles.arrow}>→</Text>{' '}
          {placesById[commute.to]?.name}
        </Text>
        <Text style={styles.routeMeta}>
          {LinQ.clock(commute.time)} · {commute.mode === 'Daily commute' ? 'Repeats weekly' : 'One-time'}
        </Text>
      </View>
      <View style={styles.filterRow}>
        {filters.map((item) => (
          <Pill key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
        ))}
      </View>
      <Text style={styles.disclaimer}>
        People, availability and match scores are demo data. Prices are estimates.
      </Text>
      {visibleMatches.length ? (
        <View style={styles.list}>
          {visibleMatches.map((ride) => (
            <RideCard
              key={ride.id}
              ride={ride}
              onPress={() =>
                router.push({ pathname: '/ride/[id]', params: { id: ride.id } })
              }
            />
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyIconText}>⌕</Text>
          </View>
          <Text style={styles.emptyTitle}>No matches in this filter</Text>
          <Text style={[textStyles.body, styles.emptyBody]}>
            Try another vehicle type or change your departure time. Women-only rides are shown only
            to women.
          </Text>
          <Pressable accessibilityRole="button" onPress={() => router.replace('/(tabs)')}>
            <Text style={styles.changeSearch}>Change commute</Text>
          </Pressable>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  routeSummary: {
    backgroundColor: colors.blueSoft,
    borderRadius: 16,
    gap: 4,
    padding: 16,
  },
  routeText: { color: colors.ink, fontSize: 17, fontWeight: '700' },
  arrow: { color: colors.blue },
  routeMeta: { color: colors.muted, fontSize: 13 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  disclaimer: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  list: { gap: 10 },
  rideCard: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 15,
  },
  rideTop: { alignItems: 'center', flexDirection: 'row', gap: 11 },
  driverAvatar: {
    alignItems: 'center',
    backgroundColor: colors.blueSoft,
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  driverInitial: { color: colors.blue, fontSize: 16, fontWeight: '800' },
  driverCopy: { flex: 1, gap: 4 },
  driverName: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  rideMeta: { color: colors.muted, fontSize: 12 },
  fare: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  rideBottom: {
    alignItems: 'center',
    borderTopColor: colors.line,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  matchScore: { color: colors.green, fontSize: 13, fontWeight: '800' },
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
  empty: { alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 34 },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: colors.blueSoft,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  emptyIconText: { color: colors.blue, fontSize: 26 },
  emptyTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  emptyBody: { maxWidth: 290, textAlign: 'center' },
  changeSearch: { color: colors.blue, fontSize: 14, fontWeight: '700', marginTop: 6 },
});
