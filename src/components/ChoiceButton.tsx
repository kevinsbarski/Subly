// src/components/ChoiceButton.tsx — Multiple choice answer option button
import React from 'react';
import { Pressable, Text, StyleSheet, Platform } from 'react-native';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

type ChoiceState = 'default' | 'correct' | 'wrong';

interface ChoiceButtonProps {
  label: string;
  state?: ChoiceState;
  onPress: () => void;
  disabled?: boolean;
  isRtl?: boolean;
  fontFamily?: string;
}

export function ChoiceButton({
  label, state = 'default', onPress, disabled = false,
  isRtl = false, fontFamily,
}: ChoiceButtonProps) {
  const stateStyle = state === 'correct'
    ? choiceButtonStyles.correct
    : state === 'wrong'
      ? choiceButtonStyles.wrong
      : undefined;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        choiceButtonStyles.button,
        stateStyle,
        pressed && choiceButtonStyles.pressed,
      ]}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
    >
      <Text style={[
        choiceButtonStyles.label,
        fontFamily ? { fontFamily } : undefined,
        { writingDirection: isRtl ? 'rtl' : 'ltr' },
      ]}>
        {label}
      </Text>
    </Pressable>
  );
}

export const choiceButtonStyles = StyleSheet.create({
  button: {
    borderWidth: 1.5,
    borderColor: colors.glassBorder,
    borderRadius: radii.md,
    borderCurve: 'continuous',
    backgroundColor: colors.glassBg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    overflow: 'hidden',
  },
  correct: {
    borderColor: colors.success,
    backgroundColor: colors.successBgSubtle,
  },
  wrong: {
    borderColor: colors.error,
    backgroundColor: colors.errorBgSubtle,
  },
  pressed: { opacity: 0.75 },
  label: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    fontFamily: fonts.body,
    color: colors.textPrimary,
    textAlign: 'center',
  },
});
