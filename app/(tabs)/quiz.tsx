// app/(tabs)/quiz.tsx — Quiz mode selection screen
import React, { useState, useCallback } from 'react';
import { Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { GlassCard } from '@/components/GlassCard';
import { BottomSheet } from '@/components/BottomSheet';
import { useQuizSetup } from '@/hooks/useQuizSetup';
import { getLanguageConfig } from '@/constants/languages';
import { quizScreenStyles as s } from '@/screens/QuizScreenStyles';
import { strings } from '@/constants/strings';

export default function QuizScreen() {
  const router = useRouter();
  const { wordCount, canFlashcard, canMultipleChoice, eligiblePairs, isLoading } = useQuizSetup();
  const [sheetVisible, setSheetVisible] = useState(false);

  const handleMCPress = useCallback(() => {
    if (!canMultipleChoice) return;
    setSheetVisible(true);
  }, [canMultipleChoice]);

  const handlePairSelect = useCallback((sourceLang: string, targetLang: string, direction: string) => {
    setSheetVisible(false);
    router.push({
      pathname: '/quiz/multiple-choice',
      params: { direction, sourceLang, targetLang },
    });
  }, [router]);

  if (isLoading) return <ScreenContainer><Text style={s.emptyText}>{strings.loading}</Text></ScreenContainer>;

  if (!canFlashcard && !canMultipleChoice) {
    return (
      <ScreenContainer>
        <Text style={s.title}>{strings.quiz}</Text>
        <Text style={s.emptyText}>{strings.emptyQuiz}</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <Text style={s.title}>{strings.quiz}</Text>

      {canFlashcard && (
        <Pressable onPress={() => router.push('/quiz/flashcard')}>
          <GlassCard variant="prominent" style={s.card}>
            <Text style={s.cardTitle}>{strings.flashcards}</Text>
            <Text style={s.cardDesc}>{strings.flashcardsDesc}</Text>
            <View style={s.statsRow}>
              <Text style={s.statsText}>{wordCount} words available</Text>
            </View>
          </GlassCard>
        </Pressable>
      )}

      <Pressable onPress={handleMCPress} disabled={!canMultipleChoice}>
        <GlassCard variant="prominent" style={[s.card, !canMultipleChoice && s.disabledCard]}>
          <Text style={s.cardTitle}>{strings.multipleChoice}</Text>
          <Text style={s.cardDesc}>{strings.multipleChoiceDesc}</Text>
          <View style={s.statsRow}>
            <Text style={s.statsText}>
              {canMultipleChoice
                ? `${eligiblePairs.length} language pair${eligiblePairs.length > 1 ? 's' : ''}`
                : 'Need 4+ words in a language pair'}
            </Text>
          </View>
        </GlassCard>
      </Pressable>

      <BottomSheet visible={sheetVisible} onDismiss={() => setSheetVisible(false)}>
        <View style={{ paddingBottom: 40 }}>
        <Text style={s.sheetTitle}>{strings.chooseLanguagePair}</Text>
        {eligiblePairs.map((pair) => {
          const srcCfg = getLanguageConfig(pair.source_lang);
          const tgtCfg = getLanguageConfig(pair.target_lang);
          const srcName = srcCfg?.name ?? pair.source_lang;
          const tgtName = tgtCfg?.name ?? pair.target_lang;
          const srcFlag = srcCfg?.flag ?? '';
          const tgtFlag = tgtCfg?.flag ?? '';
          return (
            <View key={`${pair.source_lang}-${pair.target_lang}`}>
              <Pressable style={s.pairRow}
                onPress={() => handlePairSelect(pair.source_lang, pair.target_lang, 'source_to_target')}>
                <Text style={s.pairRowText}>{srcFlag} {srcName} → {tgtFlag} {tgtName}</Text>
              </Pressable>
              <Pressable style={s.pairRow}
                onPress={() => handlePairSelect(pair.source_lang, pair.target_lang, 'target_to_source')}>
                <Text style={s.pairRowText}>{tgtFlag} {tgtName} → {srcFlag} {srcName}</Text>
              </Pressable>
            </View>
          );
        })}
        </View>
      </BottomSheet>
    </ScreenContainer>
  );
}
