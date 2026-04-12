// src/components/LanguageTile.tsx — Single language tile for picker grid
import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import type { LanguageConfig } from '@/constants/languages';
import { colors, radii, fontSize, fonts, spacing } from '@/constants/design';
import { strings } from '@/constants/strings';

interface LanguageTileProps {
  config: LanguageConfig;
  selected: boolean;
  onPress: () => void;
  isAutoDetected?: boolean;
}

export function LanguageTile({ config, selected, onPress, isAutoDetected }: LanguageTileProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[tileStyles.tile, selected && tileStyles.selected]}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
    >
      <Text style={tileStyles.flag}>{config.flag}</Text>
      <View style={tileStyles.info}>
        <Text style={tileStyles.name}>{config.name}</Text>
        <Text style={tileStyles.nativeName}>{config.nativeName}</Text>
      </View>
      {isAutoDetected && (
        <Text style={tileStyles.autoBadge}>{strings.autoBadge}</Text>
      )}
    </Pressable>
  );
}

export const tileStyles = StyleSheet.create({
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: spacing.md,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  selected: {
    backgroundColor: colors.primaryBgSubtle,
    borderColor: colors.primary,
  },
  flag: {
    fontSize: 22,
  },
  info: {
    flexDirection: 'column',
    flex: 1,
  },
  name: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    fontFamily: fonts.body,
    color: colors.textPrimary,
  },
  nativeName: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  autoBadge: {
    fontSize: 9,
    color: colors.primary,
    backgroundColor: colors.primaryBgSubtle,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
    borderRadius: 6,
    overflow: 'hidden',
  },
});
