// src/components/WordListItem.tsx — Word row for FlatList in My Words
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { Word } from '@/types/database';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { StatusBadge } from '@/components/StatusBadge';
import { SOURCE_LANG, TARGET_FONT, TARGET_IS_RTL } from '@/constants/languagePair';

interface WordListItemProps {
  word: Word;
  onPress: () => void;
  onLongPress: () => void;
}

export function WordListItem({ word, onPress, onLongPress }: WordListItemProps) {
  const isMatch = word.source_lang === SOURCE_LANG;
  const primaryText = isMatch ? word.word : (word.word_target || word.translation);
  const secondaryText = isMatch ? (word.word_target || word.translation) : word.word;

  // Primary is source (LTR), secondary is target (RTL Hebrew)
  const primaryIsTarget = !isMatch;
  const secondaryIsTarget = isMatch;

  return (
    <Pressable
      style={wordListItemStyles.container}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={wordListItemStyles.row}>
        <View style={wordListItemStyles.leftCol}>
          <Text style={[wordListItemStyles.primaryText, primaryIsTarget && {
            writingDirection: TARGET_IS_RTL ? 'rtl' as const : 'ltr' as const,
            fontFamily: TARGET_FONT,
          }]}>{primaryText}</Text>
          <StatusBadge status={word.status} />
        </View>
        <Text style={[wordListItemStyles.secondaryText, {
          fontFamily: secondaryIsTarget ? TARGET_FONT : fonts.body,
          writingDirection: secondaryIsTarget && TARGET_IS_RTL ? 'rtl' : 'ltr',
          textAlign: 'right',
        }]}>{secondaryText}</Text>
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
  leftCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginRight: spacing.md,
  },
  primaryText: {
    fontSize: fontSize.lg,
    fontFamily: fonts.body,
    fontWeight: '600',
    color: colors.textPrimary,
    flexShrink: 1,
  },
  secondaryText: {
    fontSize: fontSize.md,
    color: colors.textTarget,
  },
});
