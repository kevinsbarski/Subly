// src/components/ScreenContainer.tsx — Screen wrapper with safe area + optional scroll
import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { spacing } from '@/constants/design';

interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function ScreenContainer({ children, scrollable = false, style }: ScreenContainerProps) {
  const content = scrollable ? (
    <ScrollView contentContainerStyle={screenStyles.scrollContent}>
      {children}
    </ScrollView>
  ) : (
    children
  );

  return (
    <SafeAreaView style={[screenStyles.container, style]}>
      {content}
    </SafeAreaView>
  );
}

export const screenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
