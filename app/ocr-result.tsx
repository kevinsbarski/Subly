// app/ocr-result.tsx — OCR Result screen: tappable words + word/phrase lookup
import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, ActivityIndicator, Platform } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { TappableText } from '@/components/TappableText';
import { Button } from '@/components/Button';
import { WordCard } from '@/components/WordCard';
import { PhraseCard } from '@/components/PhraseCard';
import { BottomSheet } from '@/components/BottomSheet';
import { Toast } from '@/components/Toast';
import { useToast } from '@/hooks/useToast';
import { useWordLookup } from '@/hooks/useWordLookup';
import { useLanguage } from '@/hooks/useLanguage';
import { saveWord } from '@/services/wordService';
import { savePhrase } from '@/services/phraseService';
import { ocrResultStyles as styles } from '@/screens/OCRResultScreenStyles';
import { colors, spacing } from '@/constants/design';
import { strings } from '@/constants/strings';

export default function OCRResultScreen() {
  const { text, screenshotId } = useLocalSearchParams<{ text: string; screenshotId: string }>();
  const router = useRouter();
  const { toast, showToast, hideToast } = useToast();
  const { sourceLang, targetLang } = useLanguage();
  const { isLoading, wordResult, phraseResult, lookupWord, lookupPhrase, clearResult, error } =
    useWordLookup();
  const [savedWords, setSavedWords] = useState<Set<string>>(new Set());
  const [currentWord, setCurrentWord] = useState('');
  const [showHint, setShowHint] = useState(true);
  const hintOpacity = useSharedValue(1);
  const hintAnimatedStyle = useAnimatedStyle(() => ({ opacity: hintOpacity.value }));

  const displayText = text ?? '';

  const handleWordTap = (word: string) => {
    if (showHint) {
      hintOpacity.value = withTiming(0, { duration: 400 });
      setShowHint(false);
    }
    setCurrentWord(word);
    lookupWord(word, displayText);
  };

  const handleSaveWord = async () => {
    if (!wordResult) return;
    try {
      await saveWord(currentWord, wordResult.definition, wordResult.translation,
        wordResult.examples, screenshotId, wordResult.word_target, sourceLang, targetLang);
      setSavedWords((prev) => new Set(prev).add(currentWord.toLowerCase()));
      showToast(strings.wordSaved, 'success');
      clearResult();
    } catch {
      showToast(strings.failedToSaveWord, 'error');
    }
  };

  const handleSavePhrase = async () => {
    if (!phraseResult) return;
    try {
      await savePhrase(phraseResult.originalText, phraseResult.translation,
        phraseResult.context_note, screenshotId, sourceLang, targetLang);
      showToast(strings.phraseSaved, 'success');
      clearResult();
    } catch {
      showToast(strings.failedToSavePhrase, 'error');
    }
  };

  React.useEffect(() => {
    if (error) showToast(error, 'error');
  }, [error, showToast]);

  const sheetVisible = isLoading || !!wordResult || !!phraseResult;

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.backBtn}>{strings.back}</Text>
        </Pressable>
        <Text style={styles.headerTitle}>{strings.subtitle}</Text>
        <View style={{ width: spacing.xxxl + spacing.sm }} />
      </View>
      {showHint && (
        <Animated.View style={[styles.hintBanner, hintAnimatedStyle]}>
          <Ionicons name="hand-left-outline" size={16} color={colors.primary} />
          <Text style={styles.hintText}>{strings.tapToTranslate}</Text>
        </Animated.View>
      )}
      <ScrollView style={styles.textContainer}
        renderToHardwareTextureAndroid={Platform.OS === 'android'}>
        <TappableText text={displayText} savedWords={savedWords} onWordTap={handleWordTap} />
      </ScrollView>
      <View style={styles.actions}>
        <Button label={strings.translatePhrase} onPress={() => lookupPhrase(displayText)}
          variant="secondary" loading={isLoading && !wordResult} />
      </View>
      <BottomSheet visible={sheetVisible} onDismiss={clearResult}>
        {isLoading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.loadingText}>Looking up...</Text>
          </View>
        )}
        {wordResult && (
          <WordCard word={currentWord} wordTarget={wordResult.word_target}
            definition={wordResult.definition}
            translation={wordResult.translation} examples={wordResult.examples}
            showActions onSave={handleSaveWord} onSkip={clearResult} />
        )}
        {phraseResult && (
          <PhraseCard originalText={phraseResult.originalText}
            translation={phraseResult.translation}
            contextNote={phraseResult.context_note}
            showSave onSave={handleSavePhrase} />
        )}
      </BottomSheet>
      <Toast message={toast.message} type={toast.type} visible={toast.visible}
        onDismiss={hideToast} />
    </ScreenContainer>
  );
}
