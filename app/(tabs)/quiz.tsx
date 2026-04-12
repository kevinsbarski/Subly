// app/(tabs)/quiz.tsx — Quiz mode selection screen
import React from 'react';
import { Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { GlassCard } from '@/components/GlassCard';
import { useQuizSetup, MIN_WORDS_MC } from '@/hooks/useQuizSetup';
import { useLanguage } from '@/hooks/useLanguage';
import { quizScreenStyles as s } from '@/screens/QuizScreenStyles';
import { strings } from '@/constants/strings';

export default function QuizScreen() {
  const router = useRouter();
  const { wordCount, canFlashcard, canMultipleChoice, isLoading } = useQuizSetup();
  const { sourceConfig, targetConfig } = useLanguage();
  const sName = sourceConfig.name;
  const tName = targetConfig.name;

  if (isLoading) return <ScreenContainer><Text style={s.emptyText}>{strings.loading}</Text></ScreenContainer>;

  if (!canFlashcard) {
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

      <Pressable onPress={() => router.push('/quiz/flashcard')}>
        <GlassCard variant="prominent" style={s.card}>
          <Text style={s.cardTitle}>{strings.flashcards}</Text>
          <Text style={s.cardDesc}>{strings.flashcardsDesc}</Text>
          <View style={s.statsRow}>
            <Text style={s.statsText}>{wordCount} words available</Text>
          </View>
        </GlassCard>
      </Pressable>

      <Pressable
        onPress={() => canMultipleChoice && router.push('/quiz/multiple-choice')}
        disabled={!canMultipleChoice}
      >
        <GlassCard variant="prominent" style={[s.card, !canMultipleChoice && s.disabledCard]}>
          <Text style={s.cardTitle}>{strings.sourceToTarget(sName, tName)}</Text>
          <Text style={s.cardDesc}>{strings.sourceToTargetDesc(sName, tName)}</Text>
          <View style={s.statsRow}>
            <Text style={s.statsText}>
              {canMultipleChoice
                ? `${wordCount} words available`
                : `Need ${MIN_WORDS_MC} words (have ${wordCount})`}
            </Text>
          </View>
        </GlassCard>
      </Pressable>

      <Pressable
        onPress={() => canMultipleChoice && router.push({ pathname: '/quiz/multiple-choice', params: { direction: 'target_to_source' } })}
        disabled={!canMultipleChoice}
      >
        <GlassCard variant="prominent" style={[s.card, !canMultipleChoice && s.disabledCard]}>
          <Text style={s.cardTitle}>{strings.targetToSource(tName, sName)}</Text>
          <Text style={s.cardDesc}>{strings.targetToSourceDesc(tName, sName)}</Text>
          <View style={s.statsRow}>
            <Text style={s.statsText}>
              {canMultipleChoice
                ? `${wordCount} words available`
                : `Need ${MIN_WORDS_MC} words (have ${wordCount})`}
            </Text>
          </View>
        </GlassCard>
      </Pressable>
    </ScreenContainer>
  );
}
