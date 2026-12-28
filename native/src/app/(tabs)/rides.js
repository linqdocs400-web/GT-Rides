import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, MotionPressable, Screen, SectionTitle, StorageNotice, colors, textStyles } from '../../components/ui';
import Text from '../../components/AppText';
import { useApp } from '../../context/AppContext';
import { LinQ, placesById } from '../../data/rideData';

export default function RidesScreen() {
  const { bookings, offers, cancelBooking, cancelOffer, storageError } = useApp();

  return (
    <Screen>
      <StorageNotice message={storageError} />
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR TRAVEL</Text>
        <Text style={textStyles.title}>My rides</Text>
        <Text style={textStyles.body}>Requests and ride offers saved on this device.</Text>
      </View>

      <SectionTitle title="Seat requests" detail="Requests are simulated in this prototype." />
      {bookings.length ? (
        <View style={styles.list}>
          {bookings.map((booking, index) => (
            <Card key={booking.id} delayMs={index * 55} style={styles.rideCard}>
              <View style={styles.cardTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{booking.driver[0]}</Text>
                </View>
                <View style={styles.cardCopy}>
                  <Text style={styles.cardTitle}>With {booking.driver}</Text>
                  <Text style={styles.meta}>
                    {placesById[booking.from]?.name} to {placesById[booking.to]?.name}
                  </Text>
                  <Text style={styles.meta}>{LinQ.clock(booking.time)}</Text>
                </View>
              </View>
              <View style={styles.cardFooter}>
                <Text style={[styles.status, booking.status === 'Cancelled' && styles.cancelled]}>
                  {booking.status}
                </Text>
                <Text style={styles.fare}>{LinQ.rupees(booking.farePaise)}</Text>
              </View>
              {booking.status !== 'Cancelled' ? (
                <MotionPressable
                  accessibilityRole="button"
                  onPress={() => cancelBooking(booking.id)}
                  style={styles.textButton}
                >
                  <Text style={styles.cancelText}>Cancel request</Text>
                </MotionPressable>
              ) : null}
            </Card>
          ))}
        </View>
      ) : (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No seat requests yet</Text>
          <Text style={styles.meta}>When you request a seat, it will appear here.</Text>
          <Button label="Find a ride" onPress={() => router.push('/')} />
        </Card>
      )}

      <SectionTitle title="Ride offers" detail="Your sample listings stay on this phone." />
      {offers.length ? (
        <View style={styles.list}>
          {offers.map((offer, index) => (
            <Card key={offer.id} delayMs={index * 55} style={styles.offerCard}>
              <View style={styles.cardCopy}>
                <Text style={styles.cardTitle}>
                  {placesById[offer.from]?.name} to {placesById[offer.to]?.name}
                </Text>
                <Text style={styles.meta}>
                  {LinQ.clock(offer.time)} · {offer.seats} free seat{offer.seats === 1 ? '' : 's'}
                </Text>
                <Text style={styles.meta}>{offer.vehicle === 'bike' ? 'Bike' : 'Car'} · {offer.status}</Text>
              </View>
              <View style={styles.cardFooter}>
                <Text style={styles.meta}>Est. {LinQ.rupees(offer.farePaise)} per rider</Text>
                {offer.status === 'Posted' ? (
                  <MotionPressable
                    accessibilityRole="button"
                    onPress={() => cancelOffer(offer.id)}
                    style={styles.textButton}
                  >
                    <Text style={styles.cancelText}>Pause</Text>
                  </MotionPressable>
                ) : null}
              </View>
            </Card>
          ))}
        </View>
      ) : (
        <Card style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No ride offers yet</Text>
          <Text style={styles.meta}>Offer a seat to people heading the same way.</Text>
          <Button label="Offer a ride" onPress={() => router.push('/(tabs)/offer')} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 5, marginBottom: 4 },
  eyebrow: { color: colors.blue, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  list: { gap: 10 },
  rideCard: { gap: 12 },
  cardTop: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.blueSoft,
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  avatarText: { color: colors.blue, fontSize: 16, fontWeight: '800' },
  cardCopy: { flex: 1, gap: 4 },
  cardTitle: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  cardFooter: {
    alignItems: 'center',
    borderTopColor: colors.line,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  status: { color: colors.green, fontSize: 12, fontWeight: '700' },
  cancelled: { color: colors.muted },
  fare: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  textButton: { alignSelf: 'flex-start', minHeight: 40, justifyContent: 'center' },
  cancelText: { color: colors.red, fontSize: 13, fontWeight: '700' },
  emptyCard: { gap: 10 },
  emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  offerCard: { gap: 12 },
});
