// src/components/QuizSummary.tsx — End-of-quiz score summary
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { GlassCard } from '@/components/GlassCard';
import { Button } from '@/components/Button';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';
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
  onPlayAgain: () => void;
  onGoBack: () => void;
}

export function QuizSummary({ score, total, promotions, onPlayAgain, onGoBack }: QuizSummaryProps) {
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const isCelebrate = pct >= 80;

  return (
    <GlassCard variant="prominent">
      <View
        style={[quizSummaryStyles.scoreCircle, isCelebrate && quizSummaryStyles.celebrate]}
        renderToHardwareTextureAndroid={Platform.OS === 'android'}
      >
        <Text style={quizSummaryStyles.scoreText}>{score}/{total}</Text>
        <Text style={quizSummaryStyles.pctText}>{pct}%</Text>
      </View>
      <Text style={quizSummaryStyles.message}>{getScoreMessage(score, total)}</Text>
      {promotions.length > 0 && (
        <View style={quizSummaryStyles.promotions}>
          <Text style={quizSummaryStyles.promotionLabel}>
            {strings.wordsPromoted(promotions.length, promotions.length > 1 ? 's' : '')}
          </Text>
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
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.lg,
    overflow: 'hidden',
  },
  celebrate: { borderColor: colors.success },
  scoreText: { fontSize: fontSize.xxl, fontWeight: '700', fontFamily: fonts.body, color: colors.textPrimary },
  pctText: { fontSize: fontSize.sm, fontFamily: fonts.body, color: colors.textSecondary },
  message: { fontSize: fontSize.xl, fontWeight: '600', fontFamily: fonts.body, color: colors.textPrimary, textAlign: 'center', marginBottom: spacing.lg },
  promotions: { marginBottom: spacing.lg, alignItems: 'center' },
  promotionLabel: { fontSize: fontSize.sm, fontFamily: fonts.body, color: colors.success },
  buttons: { gap: spacing.md },
});
