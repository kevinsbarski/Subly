// app/_layout.tsx — Root layout with font loading, onboarding redirect, NebulaBackground
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Slot, useRouter } from 'expo-router';
import { ThemeProvider, DarkTheme } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';
import { useLoadFonts } from '@/hooks/useLoadFonts';
import { NebulaBackground } from '@/components/NebulaBackground';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { isOnboardingComplete } from '@/services/languageStorage';
import { colors } from '@/constants/design';
import { strings } from '@/constants/strings';

type AppState = 'loading' | 'needs-onboarding' | 'ready';

const NebulaTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: 'transparent', card: 'transparent' },
};

export default function RootLayout() {
  const { loaded, error } = useLoadFonts();
  const [appState, setAppState] = useState<AppState>('loading');
  const router = useRouter();
  const hasRedirected = useRef(false);

  const checkOnboarding = useCallback(async () => {
    const done = await isOnboardingComplete();
    setAppState(done ? 'ready' : 'needs-onboarding');
  }, []);

  useEffect(() => {
    if (!loaded) return;
    checkOnboarding();
  }, [loaded, checkOnboarding]);

  useEffect(() => {
    if (appState === 'needs-onboarding' && !hasRedirected.current) {
      hasRedirected.current = true;
      router.replace('/onboarding/source-language');
    }
  }, [appState, router]);

  if (error) {
    return (
      <View style={layoutStyles.loading}>
        <Text style={{ color: colors.textPrimary }}>{strings.fontLoadError}</Text>
      </View>
    );
  }

  if (!loaded || appState === 'loading') {
    return (
      <View style={layoutStyles.loading}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={layoutStyles.root}>
      <ThemeProvider value={NebulaTheme}>
        <LanguageProvider>
          <View style={layoutStyles.root}>
            <StatusBar style="light" />
            <Slot />
            <NebulaBackground />
          </View>
        </LanguageProvider>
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
