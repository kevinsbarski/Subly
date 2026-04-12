// src/components/WordListItem.tsx — Word row for FlatList in My Words
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { Word } from '@/types/database';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { StatusBadge } from '@/components/StatusBadge';
import { useLanguage } from '@/hooks/useLanguage';

interface WordListItemProps {
  word: Word;
  onPress: () => void;
  onLongPress: () => void;
}

export function WordListItem({ word, onPress, onLongPress }: WordListItemProps) {
  const { targetConfig } = useLanguage();
  return (
    <Pressable
      style={wordListItemStyles.container}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={wordListItemStyles.row}>
        <View style={wordListItemStyles.textCol}>
          <Text style={wordListItemStyles.wordText}>{word.word}</Text>
          <Text style={[wordListItemStyles.targetText, {
            fontFamily: targetConfig.fontFamily,
            writingDirection: targetConfig.isRtl ? 'rtl' : 'ltr',
          }]}>
            {word.word_target || word.translation}
          </Text>
        </View>
        <StatusBadge status={word.status} />
      </View>
    </Pressable>
  );
}

export const wordListItemStyles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textCol: {
    flex: 1,
    marginRight: spacing.sm,
  },
  wordText: {
    fontSize: fontSize.lg,
    fontFamily: fonts.body,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  targetText: {
    fontSize: fontSize.sm,
    fontFamily: fonts.target,
    color: colors.textTarget,
    marginTop: spacing.xs,
  },
});
