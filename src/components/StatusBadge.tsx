// src/components/StatusBadge.tsx — Pill badge for word status
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import type { WordStatus } from '@/types/database';
import { colors, radii, fontSize, fonts, spacing } from '@/constants/design';
import { strings } from '@/constants/strings';

interface StatusBadgeProps {
  status: WordStatus;
}

export const STATUS_COLORS: Record<WordStatus, string> = {
  new: colors.statusNew,
  learning: colors.statusLearning,
  mastered: colors.statusMastered,
};

const STATUS_LABELS: Record<WordStatus, string> = {
  new: strings.statusNew,
  learning: strings.statusLearningLabel,
  mastered: strings.statusMasteredLabel,
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <View
      style={[badgeStyles.badge, { backgroundColor: STATUS_COLORS[status] }]}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
    >
      <Text style={badgeStyles.text}>{STATUS_LABELS[status]}</Text>
    </View>
  );
}

export const badgeStyles = StyleSheet.create({
  badge: {
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  text: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    fontFamily: fonts.body,
    color: colors.white,
    letterSpacing: 0.3,
  },
});
