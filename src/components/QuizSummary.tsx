// src/components/QuizSummary.tsx — End-of-quiz score summary
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import type { Word } from '@/types/database';
import type { QuizDirection } from '@/hooks/useQuiz';
import { GlassCard } from '@/components/GlassCard';
import { Button } from '@/components/Button';
import { NebulaGlow } from '@/components/NebulaGlow';
import { FailedWordRow } from '@/components/FailedWordRow';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { strings } from '@/constants/strings';

export function getScoreMessage(score: number, total: number): string {
  const pct = total > 0 ? score / total : 0;
  if (pct >= 1) return strings.perfectScore;
  if (pct >= 0.8) return strings.greatJob;
  if (pct >= 0.5) return strings.goodEffort;
  return strings.keepPracticing;
}

interface QuizSummaryProps {
  score: number;
  total: number;
  promotions: string[];
  failedWords?: Word[];
  direction?: QuizDirection;
  onPlayAgain: () => void;
  onGoBack: () => void;
}

export function QuizSummary({
  score, total, promotions, failedWords = [], direction = 'source_to_target',
  onPlayAgain, onGoBack,
}: QuizSummaryProps) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const isPerfect = score === total && total > 0;

  return (
    <GlassCard variant="prominent">
      <View style={quizSummaryStyles.circleWrapper}>
        {isPerfect && <NebulaGlow />}
        <View
          style={[quizSummaryStyles.scoreCircle, isPerfect && quizSummaryStyles.perfect]}
          renderToHardwareTextureAndroid={Platform.OS === 'android'}
        >
          <Text style={quizSummaryStyles.scoreText}>{score}/{total}</Text>
          <Text style={quizSummaryStyles.pctText}>{pct}%</Text>
        </View>
      </View>
      <Text style={[quizSummaryStyles.message, isPerfect && { color: colors.success }]}>
        {getScoreMessage(score, total)} {isPerfect ? '✨' : ''}
      </Text>
      {promotions.length > 0 && (
        <View style={quizSummaryStyles.promotions}>
          <Text style={quizSummaryStyles.promotionLabel}>
            {strings.wordsPromoted(promotions.length, promotions.length > 1 ? 's' : '')}
          </Text>
        </View>
      )}
      {failedWords.length > 0 && (
        <View style={quizSummaryStyles.failedSection}>
          <Text style={quizSummaryStyles.failedTitle}>
            {strings.wordsMissed(failedWords.length)}
          </Text>
          {failedWords.map((w) => (
            <FailedWordRow key={w.id} word={w} direction={direction} />
          ))}
        </View>
      )}
      <View style={quizSummaryStyles.buttons}>
        <Button label={strings.playAgain} onPress={onPlayAgain} />
        <Button label={strings.backToQuiz} onPress={onGoBack} variant="secondary" />
      </View>
    </GlassCard>
  );
}

export const quizSummaryStyles = StyleSheet.create({
  circleWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
    position: 'relative',
  },
  scoreCircle: {
    width: 120, height: 120, borderRadius: 60,
    borderWidth: 3, borderColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  },
  perfect: { borderColor: colors.success },
  scoreText: { fontSize: fontSize.xxl, fontWeight: '700', fontFamily: fonts.body, color: colors.textPrimary },
  pctText: { fontSize: fontSize.sm, fontFamily: fonts.body, color: colors.textSecondary },
  message: { fontSize: fontSize.xl, fontWeight: '600', fontFamily: fonts.body, color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.lg },
  promotions: { marginBottom: spacing.md, alignItems: 'center' },
  promotionLabel: { fontSize: fontSize.sm, fontFamily: fonts.body, color: colors.success },
  failedSection: { marginBottom: spacing.lg },
  failedTitle: { fontSize: fontSize.xs, fontFamily: fonts.body, color: colors.error, textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.sm },
  buttons: { gap: spacing.md },
});
