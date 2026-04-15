// src/screens/HomeScreenStyles.ts — Styles for Home screen (S3 Mini Nebula)
import { StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

export const homeScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.lg,
  },
  contentCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xl,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    fontFamily: fonts.body,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  bottomSection: {
    paddingBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    fontFamily: fonts.body,
    color: colors.textLabel,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
  },
  screenshotCard: {
    width: 140,
    marginRight: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.glassBg,
    borderRadius: radii.md,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    overflow: 'hidden',
  },
  screenshotText: {
    fontSize: fontSize.xs,
    fontFamily: fonts.body,
    color: colors.textSecondary,
  },
  emptyText: {
    fontSize: fontSize.sm,
    fontFamily: fonts.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
  lookupLoading: {
    alignItems: 'center',
    padding: spacing.xxl,
  },
  editLink: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    fontFamily: fonts.body,
  },
  editBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  editBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.sm,
    overflow: 'hidden',
  },
  editBtnLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    fontFamily: fonts.body,
  },
  selectCircle: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  selectCheck: {
    fontSize: 10,
    color: colors.white,
    fontWeight: '700',
  },
  selectedCard: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(192,132,252,0.08)',
  },
  wordCountText: {
    fontSize: fontSize.sm,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});
