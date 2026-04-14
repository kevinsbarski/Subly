// src/components/PhraseListItem.tsx — Phrase row for FlatList in My Words
import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import type { Phrase } from '@/types/database';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { useLanguage } from '@/hooks/useLanguage';

interface PhraseListItemProps {
  phrase: Phrase;
  onPress: () => void;
  onLongPress: () => void;
}

export function PhraseListItem({ phrase, onPress, onLongPress }: PhraseListItemProps) {
  const { targetConfig } = useLanguage();
  return (
    <Pressable
      style={phraseListItemStyles.container}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <Text style={phraseListItemStyles.originalText} numberOfLines={2}>
        {phrase.original_text}
      </Text>
      <Text style={[phraseListItemStyles.targetText, {
        fontFamily: targetConfig.fontFamily,
        writingDirection: targetConfig.isRtl ? 'rtl' : 'ltr',
      }]} numberOfLines={1}>
        {phrase.translation}
      </Text>
      {phrase.context_note ? (
        <Text style={phraseListItemStyles.contextNote} numberOfLines={1}>
          {phrase.context_note}
        </Text>
      ) : null}
    </Pressable>
  );
}

export const phraseListItemStyles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  originalText: {
    fontSize: fontSize.md,
    fontFamily: fonts.body,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  targetText: {
    fontSize: fontSize.sm,
    fontFamily: fonts.target,
    color: colors.textTarget,
    marginTop: spacing.xs,
  },
  contextNote: {
    fontSize: fontSize.xs,
    fontFamily: fonts.body,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginTop: spacing.xs,
  },
});
