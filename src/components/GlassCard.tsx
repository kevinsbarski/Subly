// src/components/GlassCard.tsx — Base frosted glass card (Nebula theme)
import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { colors, radii, shadows, spacing } from '@/constants/design';

interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'prominent';
}

export function GlassCard({ children, style, variant = 'default' }: GlassCardProps) {
  const variantStyle = variant === 'prominent'
    ? glassCardStyles.prominent
    : glassCardStyles.card;

  return (
    <View
      style={[variantStyle, style]}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
    >
      {children}
    </View>
  );
}

export const glassCardStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.glassBg,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radii.lg,
    borderCurve: 'continuous',
    padding: spacing.lg,
    overflow: 'hidden',
    boxShadow: shadows.card,
  },
  prominent: {
    backgroundColor: colors.glassBgHeavy,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    borderRadius: radii.xl,
    borderCurve: 'continuous',
    padding: spacing.xl,
    overflow: 'hidden',
    boxShadow: shadows.cardHeavy,
  },
});
