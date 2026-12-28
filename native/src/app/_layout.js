import React, { useEffect, useState } from 'react';
import { ActivityIndicator, AccessibilityInfo, View } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack, usePathname } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider, useApp } from '../context/AppContext';
import { MotionPreferenceContext } from '../context/MotionPreferenceContext';
import RouteMap from '../components/RouteMap';
import { colors } from '../components/ui';

function AppRoutes() {
  const { commute, hydrated } = useApp();
  const pathname = usePathname();
  const mapVisible =
    pathname === '/' || pathname === '/matches' || pathname.startsWith('/ride/');
  const sheetMaxHeight = pathname === '/matches' ? 0.72 : 0.78;
  const [fontsLoaded, fontError] = useFonts({
    InterTight_400Regular: require('../../assets/fonts/InterTight_400Regular.ttf'),
    InterTight_500Medium: require('../../assets/fonts/InterTight_500Medium.ttf'),
    InterTight_600SemiBold: require('../../assets/fonts/InterTight_600SemiBold.ttf'),
    InterTight_700Bold: require('../../assets/fonts/InterTight_700Bold.ttf'),
    InterTight_800ExtraBold: require('../../assets/fonts/InterTight_800ExtraBold.ttf'),
  });
  const [reduceMotion, setReduceMotion] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);

    AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => {
        if (isMounted) setReduceMotion(enabled);
      },
      (error) => {
        console.error('Unable to read the reduced-motion setting.', error);
        if (isMounted) setReduceMotion(true);
      },
    );

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  if (fontError) throw fontError;

  if (!hydrated || !fontsLoaded || reduceMotion === null) {
    return (
      <View style={{ alignItems: 'center', backgroundColor: colors.background, flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator color={colors.blue} />
      </View>
    );
  }

  return (
    <MotionPreferenceContext.Provider value={reduceMotion}>
      <View style={styles.appStage}>
        <RouteMap
          enabled={mapVisible}
          from={commute.from}
          sheetMaxHeight={sheetMaxHeight}
          to={commute.to}
        />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: 'transparent' },
          }}
        >
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="matches" />
          <Stack.Screen name="place-picker" options={{ presentation: 'modal' }} />
          <Stack.Screen name="ride/[id]" />
        </Stack>
      </View>
    </MotionPreferenceContext.Provider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = {
  appStage: { backgroundColor: colors.background, flex: 1 },
};
