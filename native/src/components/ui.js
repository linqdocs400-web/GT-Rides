import React, { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Feather from '@expo/vector-icons/Feather';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppText from './AppText';
import { MotionPreferenceContext } from '../context/MotionPreferenceContext';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const pressEasing = Easing.bezier(0.22, 0.9, 0.24, 1);

export function MotionPressable({ children, disabled, onPressIn, onPressOut, style, ...props }) {
  const reduceMotion = useContext(MotionPreferenceContext);
  const scale = useRef(new Animated.Value(1)).current;

  function animateScale(toValue) {
    scale.stopAnimation();
    if (reduceMotion || disabled) {
      scale.setValue(1);
      return;
    }
    Animated.timing(scale, {
      toValue,
      duration: 140,
      easing: pressEasing,
      useNativeDriver: true,
    }).start();
  }

  return (
    <AnimatedPressable
      {...props}
      disabled={disabled}
      onPressIn={(event) => {
        animateScale(0.975);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animateScale(1);
        onPressOut?.(event);
      }}
      style={(state) => [
        typeof style === 'function' ? style(state) : style,
        { transform: [{ scale }] },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}

export function EntranceView({ children, delayMs = 0, style }) {
  const reduceMotion = useContext(MotionPreferenceContext);
  const [opacity] = useState(() => new Animated.Value(reduceMotion ? 1 : 0));
  const [translateY] = useState(() => new Animated.Value(reduceMotion ? 0 : 8));

  useEffect(() => {
    if (reduceMotion) {
      opacity.setValue(1);
      translateY.setValue(0);
      return undefined;
    }

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 280,
        delay: delayMs,
        easing: pressEasing,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 280,
        delay: delayMs,
        easing: pressEasing,
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [delayMs, opacity, reduceMotion, translateY]);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

export const colors = {
  ink: '#0C1A33',
  muted: '#5B667D',
  blue: '#1C5CF0',
  blueSoft: '#E6EFFF',
  green: '#1D8A55',
  greenSoft: '#E7F5EC',
  background: '#F3F6FB',
  white: '#FFFFFF',
  line: '#E5E9F1',
  red: '#D5362A',
};

export function Screen({ children, contentStyle }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar style="dark" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, contentStyle]}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function MapPage({ children, contentStyle, header, sheetMaxHeight = 0.78 }) {
  const reduceMotion = useContext(MotionPreferenceContext);
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const sheetHeight = height * sheetMaxHeight;
  const [sheetOffset] = useState(() => new Animated.Value(0));

  useEffect(() => {
    sheetOffset.stopAnimation();
    if (reduceMotion) {
      sheetOffset.setValue(0);
      return undefined;
    }

    sheetOffset.setValue(sheetHeight * 0.72);
    const animation = Animated.timing(sheetOffset, {
      toValue: 0,
      duration: 340,
      easing: pressEasing,
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [reduceMotion, sheetHeight, sheetOffset]);

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, styles.mapSafe]}>
      <StatusBar style="dark" />
      <View style={styles.mapPage}>
        {header ? <View style={styles.mapHeader}>{header}</View> : null}
        <View pointerEvents="none" style={styles.mapSpacer} />
        <Animated.View style={[styles.mapSheet, { height: sheetHeight }, { transform: [{ translateY: sheetOffset }] }]}>
          <View style={styles.sheetGrabberWrap}>
            <View style={styles.sheetGrabber} />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.mapSheetScroll}
            contentContainerStyle={[
              styles.mapSheetContent,
              { paddingBottom: insets.bottom + 18 },
              contentStyle,
            ]}
          >
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

export function Card({ children, delayMs = 0, style }) {
  return (
    <EntranceView delayMs={delayMs} style={[styles.card, style]}>
      {children}
    </EntranceView>
  );
}

export function Button({ label, onPress, secondary = false, disabled = false, style }) {
  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        secondary && styles.buttonSecondary,
        disabled && styles.buttonDisabled,
        style,
      ]}
    >
      <AppText style={[styles.buttonText, secondary && styles.buttonSecondaryText]}>{label}</AppText>
    </MotionPressable>
  );
}

export function Pill({ label, selected, onPress, disabled = false }) {
  return (
    <MotionPressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.pill,
        selected && styles.pillSelected,
        disabled && styles.pillDisabled,
      ]}
    >
      <AppText style={[styles.pillText, selected && styles.pillTextSelected]}>{label}</AppText>
    </MotionPressable>
  );
}

export function PageHeader({ title, subtitle, onBack }) {
  return (
    <View style={styles.pageHeader}>
      {onBack ? (
        <MotionPressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={10}
          style={styles.backButton}
        >
          <Feather color={colors.ink} name="arrow-left" size={20} />
        </MotionPressable>
      ) : null}
      <View style={styles.pageHeaderCopy}>
        {subtitle ? <AppText style={styles.eyebrow}>{subtitle}</AppText> : null}
        <AppText style={styles.pageTitle}>{title}</AppText>
      </View>
    </View>
  );
}

export function SectionTitle({ title, detail }) {
  return (
    <View style={styles.sectionTitle}>
      <AppText style={styles.sectionHeading}>{title}</AppText>
      {detail ? <AppText style={styles.sectionDetail}>{detail}</AppText> : null}
    </View>
  );
}

export function StorageNotice({ message }) {
  if (!message) return null;
  return (
    <View style={styles.notice}>
      <AppText style={styles.noticeText}>{message}</AppText>
    </View>
  );
}

export const textStyles = StyleSheet.create({
  title: { color: colors.ink, fontSize: 30, fontWeight: '800', lineHeight: 36, letterSpacing: -0.8 },
  heading: { color: colors.ink, fontSize: 20, fontWeight: '700', lineHeight: 26 },
  body: { color: colors.muted, fontSize: 15, lineHeight: 22 },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 0.6 },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 30, gap: 18 },
  mapSafe: { backgroundColor: 'transparent' },
  mapPage: { flex: 1, justifyContent: 'flex-end' },
  mapHeader: { paddingHorizontal: 16, paddingTop: 4 },
  mapSpacer: { flex: 1 },
  mapSheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    elevation: 12,
    overflow: 'hidden',
    shadowColor: colors.ink,
    shadowOffset: { height: -3, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 18,
  },
  sheetGrabberWrap: { alignItems: 'center', height: 28, justifyContent: 'center' },
  sheetGrabber: { backgroundColor: '#D8DEE8', borderRadius: 3, height: 5, width: 38 },
  mapSheetScroll: { flex: 1 },
  mapSheetContent: { gap: 14, paddingHorizontal: 20, paddingTop: 4 },
  card: {
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 12,
  },
  button: {
    alignItems: 'center',
    backgroundColor: colors.blue,
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: 18,
  },
  buttonSecondary: { backgroundColor: colors.white, borderColor: colors.line, borderWidth: 1 },
  buttonDisabled: { opacity: 0.45 },
  buttonText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  buttonSecondaryText: { color: colors.ink },
  pill: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
  },
  pillSelected: { backgroundColor: colors.blueSoft, borderColor: colors.blue },
  pillDisabled: { opacity: 0.45 },
  pillText: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  pillTextSelected: { color: colors.blue },
  pageHeader: { alignItems: 'center', flexDirection: 'row', gap: 12, minHeight: 52 },
  pageHeaderCopy: { flex: 1, gap: 2 },
  pageTitle: { color: colors.ink, fontSize: 24, fontWeight: '800', letterSpacing: -0.5 },
  eyebrow: { color: colors.blue, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.line,
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  sectionTitle: { gap: 4 },
  sectionHeading: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  sectionDetail: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  notice: { backgroundColor: '#FFF7E8', borderRadius: 12, padding: 12 },
  noticeText: { color: '#72501A', fontSize: 13, lineHeight: 18 },
});
