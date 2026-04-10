// app/quiz/multiple-choice.tsx — Multiple choice quiz screen
import React, { useState, useEffect, useCallback } from 'react';
import { Text, View, Pressable, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ChoiceButton } from '@/components/ChoiceButton';
import { QuizSummary } from '@/components/QuizSummary';
import { useQuiz } from '@/hooks/useQuiz';
import type { QuizDirection } from '@/hooks/useQuiz';
import { mcScreenStyles as s } from '@/screens/MultipleChoiceScreenStyles';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

const FEEDBACK_DELAY_MS = 1200;

export default function MultipleChoiceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ direction?: string }>();
  const direction: QuizDirection = params.direction === 'he_to_en' ? 'he_to_en' : 'en_to_he';
  const quiz = useQuiz('multiple_choice', direction);
  const isReverse = direction === 'he_to_en';
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  useEffect(() => { setSelectedIdx(null); setAnswered(false); }, [quiz.questionIndex]);

  const handleSelect = useCallback((idx: number) => {
    if (answered) return;
    setSelectedIdx(idx);
    setAnswered(true);
    const isCorrect = quiz.options[idx]?.correct ?? false;
    quiz.answerQuestion(isCorrect);
  }, [answered, quiz]);

  useEffect(() => {
    if (!answered) return;
    const timer = setTimeout(() => { setSelectedIdx(null); setAnswered(false); }, FEEDBACK_DELAY_MS);
    return () => clearTimeout(timer);
  }, [answered]);

  if (quiz.isLoading) {
    return <ScreenContainer><Text style={s.progressText}>Loading quiz...</Text></ScreenContainer>;
  }
  if (quiz.error) {
    return (
      <ScreenContainer>
        <Text style={{ color: colors.error, fontFamily: fonts.body, fontSize: fontSize.lg,
          textAlign: 'center', marginBottom: spacing.lg }}>{quiz.error}</Text>
        <Pressable style={s.closeButton} onPress={() => router.back()}>
          <Text style={s.closeText}>Go Back</Text>
        </Pressable>
      </ScreenContainer>
    );
  }
  if (!quiz.isComplete && quiz.options.length === 0 && quiz.currentWord) {
    return (
      <ScreenContainer>
        <Text style={{ color: colors.textSecondary, fontFamily: fonts.body,
          fontSize: fontSize.lg, textAlign: 'center', marginBottom: spacing.lg }}>
          Not enough words for multiple choice
        </Text>
        <Pressable style={s.closeButton} onPress={() => router.back()}>
          <Text style={s.closeText}>Go Back</Text>
        </Pressable>
      </ScreenContainer>
    );
  }
  if (quiz.isComplete) {
    return (
      <ScreenContainer scrollable>
        <QuizSummary score={quiz.score} total={quiz.totalQuestions}
          promotions={quiz.promotions}
          onPlayAgain={() => router.replace({ pathname: '/quiz/multiple-choice', params: { direction } })}
          onGoBack={() => router.back()} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={s.header}>
        <Text style={s.progressText}>{quiz.questionIndex + 1} / {quiz.totalQuestions}</Text>
        <Pressable style={s.closeButton} onPress={() => router.back()}
          renderToHardwareTextureAndroid={Platform.OS === 'android'}>
          <Text style={s.closeText}>X</Text>
        </Pressable>
      </View>
      <View style={s.questionArea}>
        {quiz.currentWord && (
          <Text style={isReverse ? s.questionTextHe : s.questionText}>
            {isReverse ? (quiz.currentWord.word_he || quiz.currentWord.translation_he) : quiz.currentWord.word}
          </Text>
        )}
      </View>
      <View style={s.optionsContainer}>
        {quiz.options.map((opt, idx) => {
          let state: 'default' | 'correct' | 'wrong' = 'default';
          if (answered && idx === selectedIdx) state = opt.correct ? 'correct' : 'wrong';
          else if (answered && opt.correct) state = 'correct';
          return (
            <ChoiceButton key={opt.wordId} label={opt.displayLabel} state={state}
              onPress={() => handleSelect(idx)} disabled={answered}
              language={isReverse ? 'en' : 'he'} />
          );
        })}
      </View>
    </ScreenContainer>
  );
}
