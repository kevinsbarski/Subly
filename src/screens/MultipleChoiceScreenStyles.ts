// src/screens/MultipleChoiceScreenStyles.ts — Multiple choice quiz screen styles
import { StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

export const mcScreenStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xxl,
    marginTop: spacing.md,
  },
  progressText: {
    fontSize: fontSize.lg,
    fontFamily: fonts.body,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.glassBg,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  closeText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  questionArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  questionText: {
    fontSize: fontSize.hero,
    fontWeight: '700',
    fontFamily: fonts.body,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  questionTextHe: {
    fontSize: fontSize.hero,
    fontWeight: '700',
    fontFamily: fonts.hebrew,
    color: colors.textHebrew,
    textAlign: 'center',
    writingDirection: 'rtl',
  },
  optionsContainer: {
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  errorText: {
    color: colors.error,
    fontFamily: fonts.body,
    fontSize: fontSize.lg,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  notEnoughText: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: fontSize.lg,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
});
