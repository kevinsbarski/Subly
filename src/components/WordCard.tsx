// src/components/WordCard.tsx — Word definition display card
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { WordStatus } from '@/types/database';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { strings } from '@/constants/strings';
import { GlassCard } from '@/components/GlassCard';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/Button';

interface WordCardProps {
  word: string;
  wordHe?: string;
  definitionEn: string;
  translationHe: string;
  examples: string[];
  status?: WordStatus;
  onClose?: () => void;
  showActions?: boolean;
  onSave?: () => void;
  onSkip?: () => void;
}

export function WordCard({
  word, wordHe, definitionEn, translationHe, examples,
  status, onClose, showActions, onSave, onSkip,
}: WordCardProps) {
  return (
    <GlassCard>
      <View style={wordCardStyles.header}>
        <View style={wordCardStyles.titleRow}>
          <Text style={wordCardStyles.title}>{word}</Text>
          {status && <StatusBadge status={status} />}
        </View>
        {onClose && (
          <Pressable onPress={onClose} hitSlop={8}>
            <Text style={wordCardStyles.closeBtn}>{strings.closeButton}</Text>
          </Pressable>
        )}
      </View>
      {wordHe ? <Text style={wordCardStyles.hebrewWord}>{wordHe}</Text> : null}
      <Text style={wordCardStyles.label}>{strings.labelEn}</Text>
      <Text style={wordCardStyles.definition}>{definitionEn}</Text>
      <Text style={wordCardStyles.label}>{strings.labelHe}</Text>
      <Text style={wordCardStyles.hebrewText}>{translationHe}</Text>
      <View style={wordCardStyles.separator} />
      {examples.map((ex, i) => (
        <Text key={i} style={wordCardStyles.example}>{'\u2022'} {ex}</Text>
      ))}
      {showActions && (
        <View style={wordCardStyles.actions}>
          {onSave && <Button label={strings.save} onPress={onSave} variant="primary" />}
          {onSkip && <Button label={strings.skip} onPress={onSkip} variant="secondary" />}
        </View>
      )}
    </GlassCard>
  );
}

export const wordCardStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  hebrewWord: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    fontFamily: fonts.hebrew,
    color: colors.textHebrew,
    textAlign: 'right',
    writingDirection: 'rtl',
    marginTop: spacing.xs,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    fontFamily: fonts.body,
    color: colors.textPrimary,
  },
  closeBtn: {
    fontSize: fontSize.lg,
    color: colors.textMuted,
    fontFamily: fonts.body,
  },
  label: {
    fontSize: fontSize.xs,
    color: colors.textLabel,
    fontFamily: fonts.body,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
  },
  definition: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    fontFamily: fonts.body,
    lineHeight: 22,
  },
  hebrewText: {
    fontSize: fontSize.lg,
    fontFamily: fonts.hebrew,
    color: colors.textHebrew,
    textAlign: 'right',
    writingDirection: 'rtl',
  },
  separator: {
    height: 1,
    backgroundColor: colors.separator,
    marginVertical: spacing.md,
  },
  example: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontFamily: fonts.body,
    marginBottom: spacing.xs,
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
});
