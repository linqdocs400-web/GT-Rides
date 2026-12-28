import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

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

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({ label, onPress, secondary = false, disabled = false, style }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.buttonSecondary,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.buttonPressed,
        style,
      ]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonSecondaryText]}>{label}</Text>
    </Pressable>
  );
}

export function Pill({ label, selected, onPress, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        selected && styles.pillSelected,
        disabled && styles.pillDisabled,
        pressed && !disabled && styles.buttonPressed,
      ]}
    >
      <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{label}</Text>
    </Pressable>
  );
}

export function PageHeader({ title, subtitle, onBack }) {
  return (
    <View style={styles.pageHeader}>
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          hitSlop={10}
          style={styles.backButton}
        >
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
      ) : null}
      <View style={styles.pageHeaderCopy}>
        {subtitle ? <Text style={styles.eyebrow}>{subtitle}</Text> : null}
        <Text style={styles.pageTitle}>{title}</Text>
      </View>
    </View>
  );
}

export function SectionTitle({ title, detail }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionHeading}>{title}</Text>
      {detail ? <Text style={styles.sectionDetail}>{detail}</Text> : null}
    </View>
  );
}

export function StorageNotice({ message }) {
  if (!message) return null;
  return (
    <View style={styles.notice}>
      <Text style={styles.noticeText}>{message}</Text>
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
  buttonPressed: { opacity: 0.78 },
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
  backGlyph: { color: colors.ink, fontSize: 32, lineHeight: 34, marginTop: -4 },
  sectionTitle: { gap: 4 },
  sectionHeading: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  sectionDetail: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  notice: { backgroundColor: '#FFF7E8', borderRadius: 12, padding: 12 },
  noticeText: { color: '#72501A', fontSize: 13, lineHeight: 18 },
});
