// src/components/FailedWordRow.tsx — Single row showing a failed quiz word
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import type { Word } from '@/types/database';
import type { QuizDirection } from '@/hooks/useQuiz';
import { getLanguageConfig } from '@/constants/languages';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

interface FailedWordRowProps {
  word: Word;
  direction: QuizDirection;
}

export function FailedWordRow({ word, direction }: FailedWordRowProps) {
  const isForward = direction === 'source_to_target';
  const leftText = isForward ? word.word : (word.word_target || word.translation);
  const rightText = isForward ? (word.word_target || word.translation) : word.word;

  const leftLang = isForward ? word.source_lang : word.target_lang;
  const rightLang = isForward ? word.target_lang : word.source_lang;
  const leftCfg = getLanguageConfig(leftLang);
  const rightCfg = getLanguageConfig(rightLang);

  return (
    <View style={failedRowStyles.row}>
      <Text style={[failedRowStyles.leftText, leftCfg?.isRtl && {
        writingDirection: 'rtl', fontFamily: leftCfg.fontFamily,
      }]}>{leftText}</Text>
      <Text style={[failedRowStyles.rightText, {
        fontFamily: rightCfg?.fontFamily ?? fonts.body,
        writingDirection: rightCfg?.isRtl ? 'rtl' : 'ltr',
      }]}>{rightText}</Text>
    </View>
  );
}

const failedRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.xs,
    borderRadius: radii.sm,
    backgroundColor: 'rgba(248,113,113,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(248,113,113,0.15)',
  },
  leftText: {
    fontSize: fontSize.sm,
    fontFamily: fonts.body,
    fontWeight: '600',
    color: colors.textPrimary,
    flex: 1,
  },
  rightText: {
    fontSize: fontSize.sm,
    color: colors.textTarget,
    textAlign: 'right',
  },
});
