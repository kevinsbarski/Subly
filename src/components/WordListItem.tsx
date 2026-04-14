// src/components/WordListItem.tsx — Word row for FlatList in My Words
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import type { Word } from '@/types/database';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { StatusBadge } from '@/components/StatusBadge';
import { useLanguage } from '@/hooks/useLanguage';
import { getLanguageConfig } from '@/constants/languages';

interface WordListItemProps {
  word: Word;
  onPress: () => void;
  onLongPress: () => void;
}

export function WordListItem({ word, onPress, onLongPress }: WordListItemProps) {
  const { sourceLang } = useLanguage();

  const isMatch = word.source_lang === sourceLang;
  const primaryText = isMatch ? word.word : (word.word_target || word.translation);
  const secondaryText = isMatch ? (word.word_target || word.translation) : word.word;

  const primaryLangCode = isMatch ? word.source_lang : word.target_lang;
  const secondaryLangCode = isMatch ? word.target_lang : word.source_lang;
  const primaryCfg = getLanguageConfig(primaryLangCode);
  const secondaryCfg = getLanguageConfig(secondaryLangCode);

  return (
    <Pressable
      style={wordListItemStyles.container}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={wordListItemStyles.row}>
        <View style={wordListItemStyles.leftCol}>
          <Text style={[wordListItemStyles.primaryText, primaryCfg?.isRtl && {
            writingDirection: 'rtl', fontFamily: primaryCfg.fontFamily,
          }]}>{primaryText}</Text>
          <StatusBadge status={word.status} />
        </View>
        <Text style={[wordListItemStyles.secondaryText, {
          fontFamily: secondaryCfg?.fontFamily ?? fonts.body,
          writingDirection: secondaryCfg?.isRtl ? 'rtl' : 'ltr',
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
