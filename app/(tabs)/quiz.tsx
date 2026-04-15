// app/(tabs)/quiz.tsx — Quiz mode selection screen
import React, { useCallback } from 'react';
import { Text, View, Pressable } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { GlassCard } from '@/components/GlassCard';
import { useQuizSetup } from '@/hooks/useQuizSetup';
import { SOURCE_LANG, TARGET_LANG, SOURCE_NAME, TARGET_NAME } from '@/constants/languagePair';
import { quizScreenStyles as s } from '@/screens/QuizScreenStyles';
import { strings } from '@/constants/strings';

export default function QuizScreen() {
  const router = useRouter();
  const { wordCount, canFlashcard, canMultipleChoice, eligiblePairs, isLoading, refresh } = useQuizSetup();

  useFocusEffect(useCallback(() => { refresh(); }, [refresh]));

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
              <Text style={s.statsText}>{strings.wordsAvailable(wordCount)}</Text>
            </View>
          </GlassCard>
        </Pressable>
      )}

      {canMultipleChoice && (
        <>
          <Pressable onPress={() => router.push({
            pathname: '/quiz/multiple-choice',
            params: { direction: 'source_to_target', sourceLang: SOURCE_LANG, targetLang: TARGET_LANG },
          })}>
            <GlassCard variant="prominent" style={s.card}>
              <Text style={s.cardTitle}>{strings.multipleChoice}</Text>
              <Text style={s.cardDesc}>
                {strings.sourceToTarget(SOURCE_NAME, TARGET_NAME)}
              </Text>
              <View style={s.statsRow}>
                <Text style={s.statsText}>
                  {strings.sourceToTargetDesc(SOURCE_NAME, TARGET_NAME)}
                </Text>
              </View>
            </GlassCard>
          </Pressable>

          <Pressable onPress={() => router.push({
            pathname: '/quiz/multiple-choice',
            params: { direction: 'target_to_source', sourceLang: SOURCE_LANG, targetLang: TARGET_LANG },
          })}>
            <GlassCard variant="prominent" style={s.card}>
              <Text style={s.cardTitle}>{strings.multipleChoice}</Text>
              <Text style={s.cardDesc}>
                {strings.targetToSource(TARGET_NAME, SOURCE_NAME)}
              </Text>
              <View style={s.statsRow}>
                <Text style={s.statsText}>
                  {strings.targetToSourceDesc(TARGET_NAME, SOURCE_NAME)}
                </Text>
              </View>
            </GlassCard>
          </Pressable>
        </>
      )}

      {!canMultipleChoice && (
        <GlassCard variant="prominent" style={[s.card, s.disabledCard]}>
          <Text style={s.cardTitle}>{strings.multipleChoice}</Text>
          <Text style={s.cardDesc}>{strings.multipleChoiceDesc}</Text>
          <View style={s.statsRow}>
            <Text style={s.statsText}>{strings.needMoreWords}</Text>
          </View>
        </GlassCard>
      )}
    </ScreenContainer>
  );
}
