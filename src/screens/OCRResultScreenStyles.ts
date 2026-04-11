// src/screens/OCRResultScreenStyles.ts — Styles for OCR Result screen
import { StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

export const ocrResultStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    fontFamily: fonts.body,
    color: colors.textPrimary,
  },
  backBtn: {
    fontSize: fontSize.lg,
    color: colors.primary,
    fontFamily: fonts.body,
  },
  textContainer: {
    backgroundColor: colors.glassBg,
    borderRadius: radii.lg,
    borderColor: colors.glassBorder,
    borderWidth: 1,
    padding: spacing.lg,
    marginTop: spacing.md,
    overflow: 'hidden',
    flexGrow: 0,
    flexShrink: 1,
  },
  actions: {
    marginTop: spacing.md,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl,
    gap: spacing.sm,
  },
  loadingText: {
    fontSize: fontSize.sm,
    fontFamily: fonts.body,
    color: colors.textSecondary,
  },
  hintBanner: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: spacing.sm,
    backgroundColor: colors.primaryBgSubtle,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: radii.sm,
    overflow: 'hidden' as const,
  },
  hintText: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.primary,
  },
});
