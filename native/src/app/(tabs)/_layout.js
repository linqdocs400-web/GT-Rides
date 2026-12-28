import React from 'react';
import { Text } from 'react-native';
import { Tabs } from 'expo-router';
import { colors } from '../../components/ui';

const glyphs = {
  index: '⌂',
  rides: '↻',
  offer: '+',
  messages: '≋',
  profile: '●',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600', marginBottom: 4 },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.line,
          height: 66,
          paddingTop: 6,
        },
        tabBarIcon: ({ color }) => (
          <Text style={{ color, fontSize: route.name === 'offer' ? 25 : 21, fontWeight: '700' }}>
            {glyphs[route.name]}
          </Text>
        ),
      })}
    >
      <Tabs.Screen name="index" options={{ title: 'Find' }} />
      <Tabs.Screen name="rides" options={{ title: 'My rides' }} />
      <Tabs.Screen name="offer" options={{ title: 'Offer' }} />
      <Tabs.Screen name="messages" options={{ title: 'Messages' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
