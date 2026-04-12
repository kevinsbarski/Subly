// app/onboarding/source-language.tsx — Step 1: "I'm learning from..."
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LanguagePickerGrid } from '@/components/LanguagePickerGrid';
import { LANGUAGES } from '@/constants/languages';
import { onboardingStyles as styles } from '@/screens/OnboardingScreenStyles';
import { strings } from '@/constants/strings';

export default function SourceLanguageScreen() {
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);

  const handleContinue = () => {
    if (!selected) return;
    router.push({
      pathname: '/onboarding/target-language',
      params: { source: selected },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.stepRow}>
        <View style={styles.stepDotActive} />
        <View style={styles.stepDot} />
      </View>
      <Text style={styles.title}>{strings.selectSourceLang}</Text>
      <Text style={styles.subtitle}>{strings.onboardingSourceSub}</Text>
      <View style={styles.gridWrapper}>
        <LanguagePickerGrid
          languages={LANGUAGES}
          selected={selected}
          onSelect={setSelected}
        />
      </View>
      <Pressable
        style={[styles.continueButton, !selected && styles.continueButtonDisabled]}
        onPress={handleContinue}
        disabled={!selected}
      >
        <Text style={styles.continueButtonText}>{strings.continueButton}</Text>
      </Pressable>
    </SafeAreaView>
  );
}
