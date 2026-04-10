// app/(tabs)/quiz.tsx — Quiz mode selection screen
import React from 'react';
import { Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { GlassCard } from '@/components/GlassCard';
import { useQuizSetup, MIN_WORDS_MC } from '@/hooks/useQuizSetup';
import { quizScreenStyles as s } from '@/screens/QuizScreenStyles';

export default function QuizScreen() {
  const router = useRouter();
  const { wordCount, canFlashcard, canMultipleChoice, isLoading } = useQuizSetup();

  if (isLoading) return <ScreenContainer><Text style={s.emptyText}>Loading...</Text></ScreenContainer>;

  if (!canFlashcard) {
    return (
      <ScreenContainer>
        <Text style={s.title}>Quiz</Text>
        <Text style={s.emptyText}>Add some words first to start quizzing!</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable>
      <Text style={s.title}>Quiz</Text>

      <Pressable onPress={() => router.push('/quiz/flashcard')}>
        <GlassCard variant="prominent" style={s.card}>
          <Text style={s.cardTitle}>Flashcards</Text>
          <Text style={s.cardDesc}>See English, flip to reveal Hebrew + definition</Text>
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
          <Text style={s.cardTitle}>English → Hebrew</Text>
          <Text style={s.cardDesc}>See an English word, pick the correct Hebrew translation</Text>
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
        onPress={() => canMultipleChoice && router.push({ pathname: '/quiz/multiple-choice', params: { direction: 'he_to_en' } })}
        disabled={!canMultipleChoice}
      >
        <GlassCard variant="prominent" style={[s.card, !canMultipleChoice && s.disabledCard]}>
          <Text style={s.cardTitle}>Hebrew → English</Text>
          <Text style={s.cardDesc}>See a Hebrew word, pick the correct English translation</Text>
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
