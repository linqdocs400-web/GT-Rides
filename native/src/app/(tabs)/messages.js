import React from 'react';
import { StyleSheet, View } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { Button, Screen, StorageNotice, colors, textStyles } from '../../components/ui';
import Text from '../../components/AppText';
import { useApp } from '../../context/AppContext';
import { router } from 'expo-router';

export default function MessagesScreen() {
  const { storageError } = useApp();

  return (
    <Screen>
      <StorageNotice message={storageError} />
      <View style={styles.header}>
        <Text style={styles.eyebrow}>STAY IN TOUCH</Text>
        <Text style={textStyles.title}>Messages</Text>
        <Text style={textStyles.body}>Coordinate pickup details after a driver accepts.</Text>
      </View>
      <View style={styles.empty}>
        <View style={styles.messageIcon}>
          <Feather color={colors.blue} name="message-circle" size={26} />
        </View>
        <Text style={styles.emptyTitle}>No conversations yet</Text>
        <Text style={[textStyles.body, styles.description]}>
          Chat is not connected in this prototype. Your sample ride requests stay on this device.
        </Text>
        <Button label="Find a ride" onPress={() => router.push('/')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 5 },
  eyebrow: { color: colors.blue, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  empty: { alignItems: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 60 },
  messageIcon: {
    alignItems: 'center',
    backgroundColor: colors.blueSoft,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  emptyTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  description: { maxWidth: 300, textAlign: 'center' },
});
