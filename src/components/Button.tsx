// src/components/Button.tsx — Primary/secondary/ghost button variants
import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { colors, radii, shadows, fonts, fontSize, spacing } from '@/constants/design';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  loading?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
}: ButtonProps) {
  const isPrimary = variant === 'primary';
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        buttonStyles.base,
        isPrimary ? buttonStyles.primary : buttonStyles.secondary,
        pressed && buttonStyles.pressed,
        isDisabled && buttonStyles.disabled,
      ]}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
    >
      {loading ? (
        <ActivityIndicator
          color={isPrimary ? colors.white : colors.primary}
          size="small"
        />
      ) : (
        <Text
          style={[
            buttonStyles.label,
            isPrimary ? buttonStyles.labelPrimary : buttonStyles.labelSecondary,
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

export const buttonStyles = StyleSheet.create({
  base: {
    borderRadius: radii.md,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  primary: {
    backgroundColor: colors.buttonPrimary,
    boxShadow: shadows.button,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.buttonSecondaryBorder,
  },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },
  label: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  labelPrimary: { color: colors.white },
  labelSecondary: { color: colors.primary },
});
