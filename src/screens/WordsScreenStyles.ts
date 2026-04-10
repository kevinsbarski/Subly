// src/screens/WordsScreenStyles.ts — Styles for My Words screen
import { StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

export const wordsScreenStyles = StyleSheet.create({
  title: {
    fontSize: fontSize.hero,
    fontFamily: fonts.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  listContent: {
    paddingBottom: spacing.xxxl,
  },
  separator: {
    height: 1,
    backgroundColor: colors.separator,
    marginHorizontal: spacing.sm,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyText: {
    fontSize: fontSize.md,
    fontFamily: fonts.body,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
});
