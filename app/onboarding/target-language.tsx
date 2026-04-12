// app/onboarding/target-language.tsx — Step 2: "I speak..."
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS } from 'react-native-reanimated';
import { LanguagePickerGrid } from '@/components/LanguagePickerGrid';
import { Toast } from '@/components/Toast';
import { LANGUAGES, getLanguageConfig } from '@/constants/languages';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/hooks/useToast';
import { markOnboardingComplete } from '@/services/languageStorage';
import { onboardingStyles as styles } from '@/screens/OnboardingScreenStyles';
import { strings } from '@/constants/strings';

function getDeviceLanguageCode(): string | null {
  try {
    const { getLocales } = require('expo-localization');
    const locales = getLocales();
    if (locales.length > 0 && locales[0].languageCode) {
      const code = locales[0].languageCode;
      return getLanguageConfig(code) ? code : null;
    }
  } catch {
    // expo-localization may not be available
  }
  return null;
}

export default function TargetLanguageScreen() {
  const router = useRouter();
  const { source } = useLocalSearchParams<{ source: string }>();
  const { setLanguagePair } = useLanguage();
  const { toast, showToast, hideToast } = useToast();
  const deviceLangCode = getDeviceLanguageCode();
  const filteredLanguages = LANGUAGES.filter((l) => l.code !== source);
  const defaultSelection = deviceLangCode && deviceLangCode !== source ? deviceLangCode : null;
  const [selected, setSelected] = useState<string | null>(defaultSelection);

  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const exitStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const navigateToHome = () => {
    router.replace('/(tabs)/');
  };

  const handleStart = async () => {
    if (!selected || !source) return;
    try {
      await setLanguagePair(source, selected);
      await markOnboardingComplete();
      scale.value = withTiming(0.8, { duration: 400 });
      opacity.value = withTiming(0, { duration: 400 }, (finished) => {
        if (finished) {
          runOnJS(navigateToHome)();
        }
      });
    } catch {
      showToast(strings.failedToCompleteSetup, 'error');
    }
  };

  return (
    <Animated.View style={[{ flex: 1 }, exitStyle]}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>{strings.back}</Text>
        </Pressable>
        <View style={styles.stepRow}>
          <View style={styles.stepDot} />
          <View style={styles.stepDotActive} />
        </View>
        <Text style={styles.title}>{strings.selectTargetLang}</Text>
        <Text style={styles.subtitle}>{strings.onboardingTargetSub}</Text>
        <View style={styles.gridWrapper}>
          <LanguagePickerGrid
            languages={filteredLanguages}
            selected={selected}
            onSelect={setSelected}
            autoDetectedCode={deviceLangCode ?? undefined}
          />
        </View>
        <Pressable
          style={[styles.continueButton, !selected && styles.continueButtonDisabled]}
          onPress={handleStart}
          disabled={!selected}
        >
          <Text style={styles.continueButtonText}>{strings.startLearning}</Text>
        </Pressable>
        <Toast
          message={toast.message}
          type={toast.type}
          visible={toast.visible}
          onDismiss={hideToast}
        />
      </SafeAreaView>
    </Animated.View>
  );
}
