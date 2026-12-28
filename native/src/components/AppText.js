import React from 'react';
import { StyleSheet, Text as NativeText } from 'react-native';

function fontFamilyForWeight(weight) {
  if (weight < 450) return 'InterTight_400Regular';
  if (weight < 550) return 'InterTight_500Medium';
  if (weight < 650) return 'InterTight_600SemiBold';
  if (weight < 750) return 'InterTight_700Bold';
  return 'InterTight_800ExtraBold';
}

export default function AppText({ style, ...props }) {
  const textStyle = StyleSheet.flatten(style) || {};
  const weight =
    textStyle.fontWeight === 'bold' ? 700 : Number.parseFloat(textStyle.fontWeight) || 400;
  const family = textStyle.fontFamily || fontFamilyForWeight(weight);
  const resolvedStyle = { ...textStyle, fontFamily: family };
  delete resolvedStyle.fontWeight;

  return <NativeText {...props} style={resolvedStyle} />;
}
