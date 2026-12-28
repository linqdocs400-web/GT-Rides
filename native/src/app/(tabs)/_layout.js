import React from 'react';
import { Tabs } from 'expo-router';
import Feather from '@expo/vector-icons/Feather';
import { colors } from '../../components/ui';

const icons = {
  index: 'home',
  rides: 'calendar',
  offer: 'plus',
  messages: 'message-circle',
  profile: 'user',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' },
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: {
          fontFamily: 'InterTight_600SemiBold',
          fontSize: 11,
          marginBottom: 4,
        },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.line,
          height: 66,
          paddingTop: 6,
        },
        tabBarIcon: ({ color }) => (
          <Feather
            color={color}
            name={icons[route.name]}
            size={route.name === 'offer' ? 23 : 21}
          />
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
