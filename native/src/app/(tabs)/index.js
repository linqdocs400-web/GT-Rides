import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import RoutePicker from '../../components/RoutePicker';
import {
  Button,
  Card,
  MapPage,
  MotionPressable,
  Pill,
  SectionTitle,
  StorageNotice,
  colors,
} from '../../components/ui';
import Text from '../../components/AppText';
import { useApp } from '../../context/AppContext';
import { LinQ, getRoute, sharedFare } from '../../data/rideData';

const times = [450, 480, 510, 540, 570];
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HomeScreen() {
  const { commute, setCommute, profile, searchRides, storageError } = useApp();
  const route = getRoute(commute.from, commute.to);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  function findRide() {
    searchRides();
    router.push('/matches');
  }

  function toggleDay(index) {
    const days = [...commute.days];
    days[index] = !days[index];
    setCommute({ days });
  }

  return (
    <MapPage
      header={
        <View style={styles.mapHeader}>
          <View style={styles.greetingCopy}>
            <Text style={styles.heroEyebrow}>GO TOGETHER · HYDERABAD</Text>
            <Text style={styles.heroTitle}>{greeting}, {profile.name || 'Guest'}</Text>
          </View>
          <MotionPressable
            accessibilityRole="button"
            accessibilityLabel="Open profile"
            onPress={() => router.push('/(tabs)/profile')}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{profile.name?.[0]?.toUpperCase() || 'G'}</Text>
          </MotionPressable>
        </View>
      }
      sheetMaxHeight={0.78}
    >
      <StorageNotice message={storageError} />

      <Card style={styles.modeCard}>
        <SectionTitle title="Your commute" detail="Choose the road and when you leave." />
        <View style={styles.pillRow}>
          {['Daily commute', 'One-time ride'].map((mode) => (
            <Pill
              key={mode}
              label={mode}
              selected={commute.mode === mode}
              onPress={() => setCommute({ mode })}
            />
          ))}
        </View>
      </Card>

      <RoutePicker
        from={commute.from}
        to={commute.to}
        onPickFrom={() => router.push({ pathname: '/place-picker', params: { field: 'from' } })}
        onPickTo={() => router.push({ pathname: '/place-picker', params: { field: 'to' } })}
      />

      {commute.mode === 'Daily commute' ? (
        <Card>
          <SectionTitle title="Repeat on" detail="Pick the days you usually travel." />
          <View style={styles.dayRow}>
            {weekdays.map((day, index) => (
              <Pill
                key={`${day}-${index}`}
                label={day}
                selected={commute.days[index]}
                onPress={() => toggleDay(index)}
              />
            ))}
          </View>
        </Card>
      ) : null}

      <Card>
        <SectionTitle title="Leaving around" />
        <View style={styles.pillRow}>
          {times.map((time) => (
            <Pill
              key={time}
              label={LinQ.clock(time).replace(' AM', '').replace(' PM', '')}
              selected={commute.time === time}
              onPress={() => setCommute({ time })}
            />
          ))}
        </View>
        <Text style={styles.timeHint}>
          {LinQ.clock(commute.time)} · Flexible by up to an hour
        </Text>
      </Card>

      <Card>
        <SectionTitle title="Ride preference" detail="You can change this later." />
        <View style={styles.pillRow}>
          {[
            ['any', 'Any ride'],
            ['car', 'Car'],
            ['bike', 'Bike'],
          ].map(([value, label]) => (
            <Pill
              key={value}
              label={label}
              selected={commute.vehicle === value}
              onPress={() => setCommute({ vehicle: value })}
            />
          ))}
        </View>
        <MotionPressable
          accessibilityRole="switch"
          accessibilityState={{ checked: commute.womenOnly }}
          onPress={() => setCommute({ womenOnly: !commute.womenOnly })}
          style={styles.preferenceRow}
        >
          <View style={styles.preferenceCopy}>
            <Text style={styles.preferenceTitle}>Women-only rides</Text>
            <Text style={styles.preferenceHint}>Show rides offered by women for women.</Text>
          </View>
          <View style={[styles.switch, commute.womenOnly && styles.switchOn]}>
            <View style={[styles.switchKnob, commute.womenOnly && styles.switchKnobOn]} />
          </View>
        </MotionPressable>
      </Card>

      <View style={styles.searchBlock}>
        <Button label="Find my Ride Twin" onPress={findRide} />
        {route ? (
          <Text style={styles.estimate}>
            About {route.distanceKm.toFixed(1)} km · shared car seat around{' '}
            {LinQ.rupees(sharedFare(route.distanceKm, LinQ.RATES.petrol, 4))}
          </Text>
        ) : null}
      </View>
      <Text style={styles.disclaimer}>
        Prototype · sample riders and illustrative prices · no real bookings
      </Text>
    </MapPage>
  );
}

const styles = StyleSheet.create({
  mapHeader: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 18,
    borderWidth: 1,
    elevation: 5,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: colors.ink,
    shadowOffset: { height: 2, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  greetingCopy: { flex: 1, gap: 3 },
  heroEyebrow: { color: colors.blue, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { color: colors.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  avatar: {
    alignItems: 'center',
    backgroundColor: '#263B61',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  avatarText: { color: colors.white, fontSize: 16, fontWeight: '800' },
  modeCard: { paddingBottom: 16 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between' },
  timeHint: { color: colors.muted, fontSize: 13 },
  preferenceRow: {
    alignItems: 'center',
    borderTopColor: colors.line,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    minHeight: 60,
    paddingTop: 12,
  },
  preferenceCopy: { flex: 1, gap: 3 },
  preferenceTitle: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  preferenceHint: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  switch: {
    backgroundColor: '#D5DAE3',
    borderRadius: 15,
    height: 30,
    justifyContent: 'center',
    padding: 3,
    width: 52,
  },
  switchOn: { backgroundColor: colors.blue },
  switchKnob: { backgroundColor: colors.white, borderRadius: 12, height: 24, width: 24 },
  switchKnobOn: { alignSelf: 'flex-end' },
  searchBlock: { gap: 10 },
  estimate: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  disclaimer: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
