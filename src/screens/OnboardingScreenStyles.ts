// src/screens/OnboardingScreenStyles.ts — Shared styles for onboarding screens
import { StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

export const onboardingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: spacing.md,
  },
  backText: {
    fontSize: fontSize.lg,
    fontFamily: fonts.body,
    color: colors.primary,
  },
  stepRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  stepDotActive: {
    width: 24,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: fonts.body,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs2,
  },
  subtitle: {
    fontSize: fontSize.sm,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  gridWrapper: {
    flex: 1,
  },
  continueButton: {
    paddingVertical: spacing.lg,
    borderRadius: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.xxl,
  },
  continueButtonDisabled: {
    opacity: 0.3,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  continueButtonText: {
    fontSize: 16,
    fontWeight: '700',
    fontFamily: fonts.body,
    color: colors.white,
  },
});
