// src/components/LanguagePairDisplay.tsx — Shows [flag] Source -> [flag] Target
import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import type { LanguageConfig } from '@/constants/languages';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';
import { strings } from '@/constants/strings';

interface LanguagePairDisplayProps {
  sourceConfig: LanguageConfig;
  targetConfig: LanguageConfig;
  onSwap?: () => void;
}

export function LanguagePairDisplay({
  sourceConfig,
  targetConfig,
  onSwap,
}: LanguagePairDisplayProps) {
  return (
    <View
      style={pairStyles.container}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
    >
      <View style={pairStyles.langColumn}>
        <Text style={pairStyles.flag}>{sourceConfig.flag}</Text>
        <Text style={pairStyles.label}>{sourceConfig.name}</Text>
      </View>
      <Text style={pairStyles.arrow}>{'\u2192'}</Text>
      <View style={pairStyles.langColumn}>
        <Text style={pairStyles.flag}>{targetConfig.flag}</Text>
        <Text style={pairStyles.label}>{targetConfig.name}</Text>
      </View>
      {onSwap && (
        <Pressable style={pairStyles.swapButton} onPress={onSwap}>
          <Text style={pairStyles.swapIcon}>{'\u21C4'}</Text>
        </Pressable>
      )}
    </View>
  );
}

export const pairStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  langColumn: {
    alignItems: 'center',
    gap: spacing.xs2,
  },
  flag: {
    fontSize: 32,
  },
  label: {
    fontSize: fontSize.xs + 1,
    fontFamily: fonts.body,
    color: colors.textSecondary,
  },
  arrow: {
    fontSize: fontSize.xl,
    color: colors.primary,
  },
  swapButton: {
    position: 'absolute',
    right: spacing.lg,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(192,132,252,0.15)',
    borderColor: 'rgba(192,132,252,0.3)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swapIcon: {
    fontSize: 14,
    color: colors.primary,
  },
});
