// src/components/PhraseListItem.tsx — Phrase row for FlatList in My Words
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { Phrase } from '@/types/database';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

interface PhraseListItemProps {
  phrase: Phrase;
  onPress: () => void;
  onLongPress: () => void;
}

export function PhraseListItem({ phrase, onPress, onLongPress }: PhraseListItemProps) {
  return (
    <Pressable
      style={phraseListItemStyles.container}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <Text style={phraseListItemStyles.originalText} numberOfLines={2}>
        {phrase.original_text}
      </Text>
      <Text style={phraseListItemStyles.hebrewText} numberOfLines={1}>
        {phrase.translation_he}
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
  hebrewText: {
    fontSize: fontSize.sm,
    fontFamily: fonts.hebrew,
    color: colors.textHebrew,
    writingDirection: 'rtl',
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
