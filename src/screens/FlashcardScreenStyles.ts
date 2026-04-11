// src/screens/FlashcardScreenStyles.ts — Flashcard quiz screen styles
import { StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

export const flashcardScreenStyles = StyleSheet.create({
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
  cardArea: {
    flex: 1,
    justifyContent: 'center',
  },
  answerButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xxl,
  },
  wrongButton: {
    flex: 1,
    backgroundColor: colors.errorBgSubtle,
    borderColor: colors.error,
    borderWidth: 1.5,
    borderRadius: radii.md,
    borderCurve: 'continuous',
    paddingVertical: spacing.md,
    alignItems: 'center',
    overflow: 'hidden',
  },
  correctButton: {
    flex: 1,
    backgroundColor: colors.successBgSubtle,
    borderColor: colors.success,
    borderWidth: 1.5,
    borderRadius: radii.md,
    borderCurve: 'continuous',
    paddingVertical: spacing.md,
    alignItems: 'center',
    overflow: 'hidden',
  },
  buttonLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    fontFamily: fonts.body,
    color: colors.textPrimary,
  },
  errorText: {
    color: colors.error,
    fontFamily: fonts.body,
    fontSize: fontSize.lg,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
});
