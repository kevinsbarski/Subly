// src/components/TabSwitcher.tsx — Segmented tab control for Words/Phrases
import React from 'react';
import { View, Pressable, Text, StyleSheet, Platform } from 'react-native';
import { colors, radii, fonts, fontSize, spacing } from '@/constants/design';

interface TabSwitcherProps {
  tabs: string[];
  activeIndex: number;
  onTabChange: (index: number) => void;
}

export function TabSwitcher({ tabs, activeIndex, onTabChange }: TabSwitcherProps) {
  return (
    <View
      style={tabSwitcherStyles.container}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
    >
      {tabs.map((label, index) => {
        const isActive = index === activeIndex;
        return (
          <Pressable
            key={label}
            style={[tabSwitcherStyles.tab, isActive && tabSwitcherStyles.activeTab]}
            onPress={() => onTabChange(index)}
          >
            <Text
              style={[
                tabSwitcherStyles.tabText,
                isActive && tabSwitcherStyles.activeTabText,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export const tabSwitcherStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.glassBg,
    borderRadius: radii.md,
    padding: spacing.xs,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radii.sm,
  },
  activeTab: {
    backgroundColor: colors.glassBgHeavy,
    borderRadius: radii.sm,
  },
  tabText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.textMuted,
  },
  activeTabText: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
});
