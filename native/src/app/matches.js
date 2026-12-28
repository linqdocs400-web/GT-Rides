import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import AppText from '../components/AppText';
import { EntranceView, MapPage, MotionPressable, PageHeader, Pill, StorageNotice, colors, textStyles } from '../components/ui';
import { useApp } from '../context/AppContext';
import { LinQ, placesById } from '../data/rideData';

const filters = ['All', 'Car', 'Bike', 'Women only'];

function RideCard({ ride, onPress, index }) {
  return (
    <EntranceView delayMs={index * 50}>
      <MotionPressable accessibilityRole="button" onPress={onPress} style={styles.rideCard}>
        <View style={styles.rideTop}>
          <View style={styles.driverAvatar}>
            <AppText style={styles.driverInitial}>{ride.name[0]}</AppText>
          </View>
          <View style={styles.driverCopy}>
            <AppText style={styles.driverName}>{ride.name}</AppText>
            <AppText style={styles.rideMeta}>{LinQ.clock(ride.time)} · {ride.vehicle.label}</AppText>
          </View>
          <AppText style={styles.fare}>{LinQ.rupees(ride.farePaise)}</AppText>
        </View>
        <View style={styles.rideBottom}>
          <AppText style={styles.matchScore}>{ride.match.score}% match</AppText>
          <AppText style={styles.rideMeta}>
            {ride.people} in the ride · {ride.seatsLeft} {ride.seatsLeft === 1 ? 'seat' : 'seats'} free
          </AppText>
        </View>
        {ride.womenOnly ? <AppText style={styles.womenBadge}>Women only</AppText> : null}
      </MotionPressable>
    </EntranceView>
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
    <MapPage
      header={<PageHeader title="Your Ride Twins" subtitle="SAMPLE MATCHES" onBack={() => router.back()} />}
      sheetMaxHeight={0.72}
    >
      <StorageNotice message={storageError} />
      <View style={styles.routeSummary}>
        <AppText style={styles.routeText}>
          {placesById[commute.from]?.name} <AppText style={styles.arrow}>→</AppText>{' '}
          {placesById[commute.to]?.name}
        </AppText>
        <AppText style={styles.routeMeta}>
          {LinQ.clock(commute.time)} · {commute.mode === 'Daily commute' ? 'Repeats weekly' : 'One-time'}
        </AppText>
      </View>
      <View style={styles.filterRow}>
        {filters.map((item) => (
          <Pill key={item} label={item} selected={filter === item} onPress={() => setFilter(item)} />
        ))}
      </View>
      <AppText style={styles.disclaimer}>
        People, availability and match scores are demo data. Prices are estimates.
      </AppText>
      {visibleMatches.length ? (
        <View style={styles.list}>
          {visibleMatches.map((ride, index) => (
            <RideCard
              key={ride.id}
              ride={ride}
              index={index}
              onPress={() =>
                router.push({ pathname: '/ride/[id]', params: { id: ride.id } })
              }
            />
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Feather color={colors.blue} name="search" size={22} />
          </View>
          <AppText style={styles.emptyTitle}>No matches in this filter</AppText>
          <AppText style={[textStyles.body, styles.emptyBody]}>
            Try another vehicle type or change your departure time. Women-only rides are shown only
            to women.
          </AppText>
          <MotionPressable accessibilityRole="button" onPress={() => router.replace('/(tabs)')}>
            <AppText style={styles.changeSearch}>Change commute</AppText>
          </MotionPressable>
        </View>
      )}
    </MapPage>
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
