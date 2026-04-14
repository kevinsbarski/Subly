// app/settings/language.tsx — Change language flow reusing LanguagePickerGrid
import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LanguagePickerGrid } from '@/components/LanguagePickerGrid';
import { Toast } from '@/components/Toast';
import { LANGUAGES } from '@/constants/languages';
import { useLanguage } from '@/hooks/useLanguage';
import { useToast } from '@/hooks/useToast';
import { onboardingStyles as styles } from '@/screens/OnboardingScreenStyles';
import { strings } from '@/constants/strings';

type Step = 'source' | 'target';

export default function LanguageChangeScreen() {
  const router = useRouter();
  const { sourceLang, targetLang, setLanguagePair } = useLanguage();
  const { toast, showToast, hideToast } = useToast();
  const [step, setStep] = useState<Step>('source');
  const [source, setSource] = useState<string>(sourceLang);
  const [target, setTarget] = useState<string>(targetLang);

  const isSourceStep = step === 'source';
  const filteredLanguages = isSourceStep
    ? LANGUAGES
    : LANGUAGES.filter((l) => l.code !== source);

  const handleNext = async () => {
    if (isSourceStep) {
      setStep('target');
    } else {
      try {
        await setLanguagePair(source, target);
        router.back();
      } catch {
        showToast(strings.failedToSaveLanguage, 'error');
      }
    }
  };

  const selected = isSourceStep ? source : target;
  const onSelect = isSourceStep ? setSource : setTarget;
  const title = isSourceStep ? strings.selectSourceLang : strings.selectTargetLang;
  const subtitle = isSourceStep ? strings.onboardingSourceSub : strings.onboardingTargetSub;
  const buttonLabel = isSourceStep ? strings.continueButton : strings.save;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.stepRow}>
        <View style={isSourceStep ? styles.stepDotActive : styles.stepDot} />
        <View style={isSourceStep ? styles.stepDot : styles.stepDotActive} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      <View style={styles.gridWrapper}>
        <LanguagePickerGrid
          languages={filteredLanguages}
          selected={selected}
          onSelect={onSelect}
        />
      </View>
      <Pressable
        style={[styles.continueButton, !selected && styles.continueButtonDisabled]}
        onPress={handleNext}
        disabled={!selected}
      >
        <Text style={styles.continueButtonText}>{buttonLabel}</Text>
      </Pressable>
      <Toast
        message={toast.message}
        type={toast.type}
        visible={toast.visible}
        onDismiss={hideToast}
      />
    </SafeAreaView>
  );
}
