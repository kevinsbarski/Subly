// src/components/PhraseCard.tsx — Phrase translation display card
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { strings } from '@/constants/strings';
import { GlassCard } from '@/components/GlassCard';
import { Button } from '@/components/Button';
import { useLanguage } from '@/hooks/useLanguage';

interface PhraseCardProps {
  originalText: string;
  translation: string;
  contextNote: string;
  onClose?: () => void;
  showSave?: boolean;
  onSave?: () => void;
}

export function PhraseCard({
  originalText, translation, contextNote,
  onClose, showSave, onSave,
}: PhraseCardProps) {
  const { targetConfig } = useLanguage();
  const targetStyle = {
    fontFamily: targetConfig.fontFamily,
    writingDirection: targetConfig.isRtl ? 'rtl' as const : 'ltr' as const,
    textAlign: targetConfig.isRtl ? 'right' as const : 'left' as const,
  };

  return (
    <GlassCard>
      <View style={phraseCardStyles.topRow}>
        <Text style={phraseCardStyles.header}>{strings.labelPhrase}</Text>
        {onClose && (
          <Pressable onPress={onClose} hitSlop={8}>
            <Text style={phraseCardStyles.closeBtn}>{strings.closeButton}</Text>
          </Pressable>
        )}
      </View>
      <Text style={phraseCardStyles.originalText}>{originalText}</Text>
      <View style={phraseCardStyles.separator} />
      <Text style={[phraseCardStyles.targetText, targetStyle]}>{translation}</Text>
      {contextNote ? (
        <Text style={phraseCardStyles.contextNote}>{contextNote}</Text>
      ) : null}
      {showSave && onSave && (
        <View style={phraseCardStyles.actions}>
          <Button label={strings.savePhrase} onPress={onSave} variant="primary" />
        </View>
      )}
    </GlassCard>
  );
}

export const phraseCardStyles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  header: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    fontFamily: fonts.body,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  closeBtn: {
    fontSize: fontSize.lg,
    color: colors.textMuted,
    fontFamily: fonts.body,
  },
  originalText: {
    fontSize: fontSize.md,
    fontFamily: fonts.body,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  separator: {
    height: 1,
    backgroundColor: colors.separator,
    marginVertical: spacing.md,
  },
  targetText: {
    fontSize: fontSize.lg,
    fontFamily: fonts.target,
    color: colors.textTarget,
  },
  contextNote: {
    fontSize: fontSize.sm,
    fontFamily: fonts.body,
    color: colors.textMuted,
    fontStyle: 'italic',
    marginTop: spacing.sm,
  },
  actions: {
    marginTop: spacing.lg,
  },
});
