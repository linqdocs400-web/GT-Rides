import React from 'react';
import { Alert, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import RoutePicker from '../../components/RoutePicker';
import { Button, Card, MotionPressable, Pill, Screen, SectionTitle, StorageNotice, colors, textStyles } from '../../components/ui';
import Text from '../../components/AppText';
import { useApp } from '../../context/AppContext';
import { LinQ, getRoute, sharedFare } from '../../data/rideData';

const times = [450, 480, 510, 540, 570, 600];
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function OfferScreen() {
  const {
    offerDraft,
    setOfferDraft,
    profile,
    addOffer,
    setPendingAction,
    storageError,
  } = useApp();
  const route = getRoute(offerDraft.from, offerDraft.to);
  const rate = LinQ.RATES[offerDraft.vehicle];
  const farePaise = route ? sharedFare(route.distanceKm, rate, offerDraft.seats + 1) : 0;

  function toggleDay(index) {
    const days = [...offerDraft.days];
    days[index] = !days[index];
    setOfferDraft({ days });
  }

  function postRide() {
    if (!route) {
      Alert.alert('Choose a different route', 'Pickup and drop need to be different places.');
      return;
    }
    if (!profile.signedIn) {
      setPendingAction({ type: 'offer' });
      router.push('/(tabs)/profile');
      return;
    }

    addOffer({
      from: offerDraft.from,
      to: offerDraft.to,
      time: offerDraft.time,
      vehicle: offerDraft.vehicle,
      seats: offerDraft.seats,
      womenOnly: offerDraft.womenOnly,
      days: offerDraft.days,
      note: offerDraft.note || '',
      farePaise,
      distanceKm: route.distanceKm,
    });
    Alert.alert('Ride offer saved', 'This sample offer is stored on this device only.');
    router.replace('/(tabs)/rides');
  }

  return (
    <Screen>
      <StorageNotice message={storageError} />
      <View style={styles.header}>
        <Text style={styles.eyebrow}>SHARE YOUR COMMUTE</Text>
        <Text style={textStyles.title}>Offer a ride</Text>
        <Text style={textStyles.body}>Add a few details for people going your way.</Text>
      </View>

      <RoutePicker
        from={offerDraft.from}
        to={offerDraft.to}
        onPickFrom={() =>
          router.push({ pathname: '/place-picker', params: { field: 'offer-from' } })
        }
        onPickTo={() => router.push({ pathname: '/place-picker', params: { field: 'offer-to' } })}
      />

      <Card>
        <SectionTitle title="Leaving around" />
        <View style={styles.pillRow}>
          {times.map((time) => (
            <Pill
              key={time}
              label={LinQ.clock(time).replace(' AM', '').replace(' PM', '')}
              selected={offerDraft.time === time}
              onPress={() => setOfferDraft({ time })}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionTitle title="Vehicle" />
        <View style={styles.pillRow}>
          {[
            ['petrol', 'Car'],
            ['bike', 'Bike'],
          ].map(([value, label]) => (
            <Pill
              key={value}
              label={label}
              selected={offerDraft.vehicle === value}
              onPress={() =>
                setOfferDraft({ vehicle: value, ...(value === 'bike' ? { seats: 1 } : {}) })
              }
            />
          ))}
        </View>
      </Card>

      {offerDraft.vehicle === 'petrol' ? (
        <Card>
          <SectionTitle title="Free seats" />
          <View style={styles.pillRow}>
            {[1, 2, 3].map((seats) => (
              <Pill
                key={seats}
                label={`${seats} seat${seats === 1 ? '' : 's'}`}
                selected={offerDraft.seats === seats}
                onPress={() => setOfferDraft({ seats })}
              />
            ))}
          </View>
        </Card>
      ) : null}

      <Card>
        <SectionTitle title="Repeat on" detail="Choose your usual travel days." />
        <View style={styles.dayRow}>
          {weekdays.map((day, index) => (
            <Pill
              key={`${day}-${index}`}
              label={day}
              selected={offerDraft.days[index]}
              onPress={() => toggleDay(index)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionTitle title="Ride details" />
        <TextInput
          accessibilityLabel="Note for riders"
          maxLength={60}
          onChangeText={(note) => setOfferDraft({ note })}
          placeholder="A note for riders, such as AC car"
          placeholderTextColor={colors.muted}
          style={styles.note}
          value={offerDraft.note || ''}
        />
        <MotionPressable
          accessibilityRole="switch"
          accessibilityState={{ checked: offerDraft.womenOnly, disabled: profile.gender !== 'Woman' }}
          disabled={profile.gender !== 'Woman'}
          onPress={() => setOfferDraft({ womenOnly: !offerDraft.womenOnly })}
          style={styles.preferenceRow}
        >
          <View style={styles.preferenceCopy}>
            <Text style={styles.preferenceTitle}>Women-only ride</Text>
            <Text style={styles.preferenceHint}>
              {profile.gender === 'Woman'
                ? 'Only verified women can see this offer.'
                : 'Set your gender to Woman in Profile to enable this.'}
            </Text>
          </View>
          <View style={[styles.switch, offerDraft.womenOnly && styles.switchOn]}>
            <View style={[styles.knob, offerDraft.womenOnly && styles.knobOn]} />
          </View>
        </MotionPressable>
      </Card>

      <Card style={styles.fareCard}>
        <Text style={styles.fareLabel}>ESTIMATED SHARE PER RIDER</Text>
        <Text style={styles.fare}>{LinQ.rupees(farePaise)}</Text>
        <Text style={styles.fareHint}>
          Approx. {route?.distanceKm.toFixed(1)} km · illustrative rate, split across the driver and
          riders.
        </Text>
      </Card>
      <Button label="Post my ride" onPress={postRide} />
      <Text style={styles.disclaimer}>
        Demo only · no listing is sent to other people.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 5 },
  eyebrow: { color: colors.blue, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayRow: { flexDirection: 'row', justifyContent: 'space-between' },
  note: {
    backgroundColor: colors.background,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 15,
    fontFamily: 'InterTight_400Regular',
    minHeight: 48,
    paddingHorizontal: 13,
  },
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
  knob: { backgroundColor: colors.white, borderRadius: 12, height: 24, width: 24 },
  knobOn: { alignSelf: 'flex-end' },
  fareCard: { backgroundColor: colors.blueSoft, borderColor: '#D7E2FF' },
  fareLabel: { color: colors.blue, fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  fare: { color: colors.ink, fontSize: 34, fontWeight: '800' },
  fareHint: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  disclaimer: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
