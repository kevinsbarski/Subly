// src/screens/SettingsScreenStyles.ts — Styles for Settings screen
import { StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

export const settingsStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  backButton: {
    padding: spacing.sm,
  },
  backText: {
    fontSize: fontSize.xxl,
    color: colors.primary,
    fontFamily: fonts.body,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: fonts.body,
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'center',
    marginRight: 30,
  },
  sectionLabel: {
    fontSize: fontSize.xs,
    fontFamily: fonts.body,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    marginTop: spacing.xl,
  },
  card: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  rowBorder: {
    borderTopWidth: 1,
    borderTopColor: colors.separator,
  },
  rowFlag: {
    fontSize: 18,
  },
  rowLabel: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.textPrimary,
    flex: 1,
  },
  rowValue: {
    fontSize: 14,
    fontFamily: fonts.body,
    color: colors.textSecondary,
  },
  rowArrow: {
    fontSize: 14,
    color: colors.textMuted,
  },
});
