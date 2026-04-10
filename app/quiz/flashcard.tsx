// app/quiz/flashcard.tsx — Flashcard quiz screen
import React, { useState, useCallback } from 'react';
import { Text, View, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Flashcard } from '@/components/Flashcard';
import { QuizSummary } from '@/components/QuizSummary';
import { useQuiz } from '@/hooks/useQuiz';
import { flashcardScreenStyles as s } from '@/screens/FlashcardScreenStyles';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

export default function FlashcardScreen() {
  const router = useRouter();
  const quiz = useQuiz('flashcard');
  const [isAnswering, setIsAnswering] = useState(false);

  const handleAnswer = useCallback(async (correct: boolean) => {
    if (isAnswering) return;
    setIsAnswering(true);
    await quiz.answerQuestion(correct);
    setIsAnswering(false);
  }, [isAnswering, quiz.answerQuestion]);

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
  if (quiz.isComplete) {
    return (
      <ScreenContainer scrollable>
        <QuizSummary score={quiz.score} total={quiz.totalQuestions}
          promotions={quiz.promotions}
          onPlayAgain={() => router.replace('/quiz/flashcard')}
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
      <View style={s.cardArea}>
        {quiz.currentWord && (
          <Flashcard word={quiz.currentWord.word}
            wordHe={quiz.currentWord.word_he}
            translationHe={quiz.currentWord.translation_he}
            definitionEn={quiz.currentWord.definition_en} />
        )}
      </View>
      <View style={s.answerButtons}>
        <Pressable style={s.wrongButton} disabled={isAnswering}
          onPress={() => handleAnswer(false)}
          renderToHardwareTextureAndroid={Platform.OS === 'android'}>
          <Text style={s.buttonLabel}>Wrong</Text>
        </Pressable>
        <Pressable style={s.correctButton} disabled={isAnswering}
          onPress={() => handleAnswer(true)}
          renderToHardwareTextureAndroid={Platform.OS === 'android'}>
          <Text style={s.buttonLabel}>Got It</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
