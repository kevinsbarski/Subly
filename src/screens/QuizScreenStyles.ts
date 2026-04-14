// src/screens/QuizScreenStyles.ts — Quiz mode selection screen styles
import { StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

export const quizScreenStyles = StyleSheet.create({
  title: {
    fontSize: fontSize.hero,
    fontFamily: fonts.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xxl,
    marginTop: spacing.xl,
  },
  card: {
    marginBottom: spacing.lg,
    paddingVertical: spacing.xxl,
  },
  cardTitle: {
    fontSize: fontSize.xl,
    fontFamily: fonts.body,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  cardDesc: {
    fontSize: fontSize.sm,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  statsText: {
    fontSize: fontSize.xs,
    fontFamily: fonts.body,
    color: colors.textLabel,
  },
  disabledCard: {
    opacity: 0.4,
  },
  emptyText: {
    fontSize: fontSize.md,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xxxl,
  },
  badge: {
    marginLeft: spacing.sm,
  },
  sheetTitle: {
    fontSize: fontSize.lg,
    fontFamily: fonts.body,
    fontWeight: '700' as const,
    color: colors.textPrimary,
    marginBottom: spacing.lg,
  },
  pairRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.glassBorder,
  },
  pairRowText: {
    fontSize: fontSize.md,
    fontFamily: fonts.body,
    color: colors.textPrimary,
    flex: 1,
  },
});
