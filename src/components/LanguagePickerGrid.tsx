// src/components/LanguagePickerGrid.tsx — 2-column grid of LanguageTile
import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { LanguageTile } from '@/components/LanguageTile';
import type { LanguageConfig } from '@/constants/languages';

interface LanguagePickerGridProps {
  languages: LanguageConfig[];
  selected: string | null;
  onSelect: (code: string) => void;
  autoDetectedCode?: string;
}

export function LanguagePickerGrid({
  languages,
  selected,
  onSelect,
  autoDetectedCode,
}: LanguagePickerGridProps) {
  return (
    <ScrollView style={gridStyles.scrollContainer} showsVerticalScrollIndicator={false}>
      <View style={gridStyles.grid}>
        {languages.map((lang) => (
          <View key={lang.code} style={gridStyles.gridItem}>
            <LanguageTile
              config={lang}
              selected={lang.code === selected}
              onPress={() => onSelect(lang.code)}
              isAutoDetected={lang.code === autoDetectedCode}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

export const gridStyles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    width: '48%',
  },
});
