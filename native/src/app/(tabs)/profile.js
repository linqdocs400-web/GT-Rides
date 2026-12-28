import React, { useState } from 'react';
import { Alert, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, MotionPressable, Pill, Screen, StorageNotice, colors, textStyles } from '../../components/ui';
import Text from '../../components/AppText';
import { useApp } from '../../context/AppContext';

const genders = ['Woman', 'Man', 'Other'];

export default function ProfileScreen() {
  const {
    profile,
    signIn,
    signOut,
    setGender,
    pendingAction,
    setPendingAction,
    matches,
    addBooking,
    storageError,
  } = useApp();
  const [name, setName] = useState(profile.name === 'Guest' ? '' : profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [code, setCode] = useState('');
  const [gender, setDraftGender] = useState(profile.gender);

  function completeSignIn() {
    const cleanPhone = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      Alert.alert('Check your mobile number', 'Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (code !== '1234') {
      Alert.alert('Code not recognized', 'Use the prototype code 1234.');
      return;
    }

    signIn({ name: name.trim() || 'Rider', phone: cleanPhone, gender });
    setCode('');

    if (pendingAction?.type === 'booking') {
      const ride = matches.find((item) => item.id === pendingAction.rideId);
      setPendingAction(null);
      if (!ride) {
        Alert.alert('Match unavailable', 'Run the search again to see current sample rides.');
        router.replace('/');
        return;
      }
      addBooking(ride);
      router.replace('/(tabs)/rides');
      return;
    }

    if (pendingAction?.type === 'offer') {
      setPendingAction(null);
      router.replace('/(tabs)/offer');
    }
  }

  function logOut() {
    signOut();
    setPendingAction(null);
  }

  return (
    <Screen>
      <StorageNotice message={storageError} />
      <View style={styles.header}>
        <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
        <Text style={textStyles.title}>Profile & safety</Text>
        <Text style={textStyles.body}>Keep your ride details close and your safety options clear.</Text>
      </View>

      <Card style={styles.identityCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{profile.name?.[0]?.toUpperCase() || 'G'}</Text>
        </View>
        <View style={styles.identityCopy}>
          <Text style={styles.name}>{profile.signedIn ? profile.name : 'Guest rider'}</Text>
          <Text style={styles.meta}>
            {profile.signedIn ? 'Demo profile · verification is simulated' : 'Browsing without an account'}
          </Text>
        </View>
      </Card>

      {profile.signedIn ? (
        <>
          <Card>
            <Text style={styles.sectionTitle}>Profile details</Text>
            <Text style={styles.detailLabel}>MOBILE</Text>
            <Text style={styles.detailValue}>+91 {profile.phone}</Text>
            <Text style={styles.detailLabel}>GENDER</Text>
            <View style={styles.pillRow}>
              {genders.map((item) => (
                <Pill
                  key={item}
                  label={item}
                  selected={profile.gender === item}
                  onPress={() => {
                    setDraftGender(item);
                    setGender(item);
                  }}
                />
              ))}
            </View>
          </Card>
          <Card style={styles.safetyCard}>
            <Text style={styles.safetyTitle}>Ride safety</Text>
            <Text style={styles.meta}>
              ID checks, trip sharing, emergency contacts and SOS are placeholders in this demo.
            </Text>
            <Button
              label="Test SOS information"
              secondary
              onPress={() =>
                Alert.alert('SOS is not connected', 'No alert or location is sent in this prototype.')
              }
            />
          </Card>
          <Button label="Sign out" secondary onPress={logOut} />
        </>
      ) : (
        <Card>
          <Text style={styles.sectionTitle}>Sign in to request or offer a ride</Text>
          <Text style={styles.meta}>
            Prototype sign-in only. No SMS is sent and no identity document is collected.
          </Text>
          <TextInput
            accessibilityLabel="Your name"
            autoCapitalize="words"
            maxLength={28}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={name}
          />
          <TextInput
            accessibilityLabel="10-digit mobile number"
            autoComplete="tel"
            keyboardType="phone-pad"
            maxLength={10}
            onChangeText={setPhone}
            placeholder="98765 43210"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={phone}
          />
          <TextInput
            accessibilityLabel="Prototype verification code"
            keyboardType="number-pad"
            maxLength={4}
            onChangeText={setCode}
            placeholder="Test code: 1234"
            placeholderTextColor={colors.muted}
            style={styles.input}
            value={code}
          />
          <Text style={styles.detailLabel}>GENDER</Text>
          <View style={styles.pillRow}>
            {genders.map((item) => (
              <Pill
                key={item}
                label={item}
                selected={gender === item}
                onPress={() => {
                  setDraftGender(item);
                  setGender(item);
                }}
              />
            ))}
          </View>
          <Button label="Continue" onPress={completeSignIn} />
        </Card>
      )}

      <Card style={styles.privacyCard}>
        <Text style={styles.sectionTitle}>About this prototype</Text>
        <Text style={styles.meta}>
          There is no rides server, payment service, real verification, chat or emergency service
          connected. Commute preferences and demo actions are saved locally on this device.
        </Text>
      </Card>
      {pendingAction ? (
        <MotionPressable
          accessibilityRole="button"
          onPress={() => setPendingAction(null)}
          style={styles.textButton}
        >
          <Text style={styles.cancelText}>Cancel the pending action</Text>
        </MotionPressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 5 },
  eyebrow: { color: colors.blue, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  identityCard: { alignItems: 'center', flexDirection: 'row' },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.blueSoft,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  avatarText: { color: colors.blue, fontSize: 19, fontWeight: '800' },
  identityCopy: { flex: 1, gap: 4 },
  name: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  meta: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  detailLabel: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  detailValue: { color: colors.ink, fontSize: 15, fontWeight: '600' },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  safetyCard: { backgroundColor: colors.blueSoft, borderColor: '#D7E2FF' },
  safetyTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  input: {
    backgroundColor: colors.background,
    borderColor: colors.line,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 15,
    fontFamily: 'InterTight_400Regular',
    minHeight: 50,
    paddingHorizontal: 14,
  },
  privacyCard: { backgroundColor: colors.white },
  textButton: { alignSelf: 'center', minHeight: 44, justifyContent: 'center' },
  cancelText: { color: colors.red, fontSize: 13, fontWeight: '700' },
});
