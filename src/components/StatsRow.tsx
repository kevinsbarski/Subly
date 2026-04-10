// src/components/StatsRow.tsx — Stats row: saved | mastered | learning
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

interface StatsRowProps {
  saved: number;
  mastered: number;
  learning: number;
}

export function StatsRow({ saved, mastered, learning }: StatsRowProps) {
  return (
    <View style={statsRowStyles.container}>
      <View style={statsRowStyles.stat}>
        <Text style={[statsRowStyles.number, { color: colors.primary }]}>{saved}</Text>
        <Text style={statsRowStyles.label}>saved</Text>
      </View>
      <View style={statsRowStyles.divider} />
      <View style={statsRowStyles.stat}>
        <Text style={[statsRowStyles.number, { color: colors.statusMastered }]}>{mastered}</Text>
        <Text style={statsRowStyles.label}>mastered</Text>
      </View>
      <View style={statsRowStyles.divider} />
      <View style={statsRowStyles.stat}>
        <Text style={[statsRowStyles.number, { color: colors.statusLearning }]}>{learning}</Text>
        <Text style={statsRowStyles.label}>learning</Text>
      </View>
    </View>
  );
}

export const statsRowStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  stat: {
    alignItems: 'center',
  },
  number: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    fontFamily: fonts.body,
  },
  label: {
    fontSize: fontSize.xs,
    fontFamily: fonts.body,
    color: colors.textMuted,
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: colors.separator,
  },
});
