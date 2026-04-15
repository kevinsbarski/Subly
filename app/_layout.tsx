// app/_layout.tsx — Root layout with font loading and NebulaBackground
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import { ThemeProvider, DarkTheme } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useLoadFonts } from '@/hooks/useLoadFonts';
import { NebulaBackground } from '@/components/NebulaBackground';
import { colors } from '@/constants/design';
import { strings } from '@/constants/strings';

const NebulaTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: 'transparent', card: 'transparent' },
};

export default function RootLayout() {
  const { loaded, error } = useLoadFonts();

  if (error) {
    return (
      <View style={layoutStyles.loading}>
        <Text style={{ color: colors.textPrimary }}>{strings.fontLoadError}</Text>
      </View>
    );
  }

  if (!loaded) {
    return (
      <View style={layoutStyles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={layoutStyles.root}>
      <ThemeProvider value={NebulaTheme}>
        <View style={layoutStyles.root}>
          <StatusBar style="light" />
          <Stack screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
            gestureEnabled: true,
            contentStyle: { backgroundColor: colors.background },
          }}>
            <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
            <Stack.Screen name="ocr-result" />
          </Stack>
          <NebulaBackground />
        </View>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

const layoutStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  loading: {
    flex: 1, backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center',
  },
});
