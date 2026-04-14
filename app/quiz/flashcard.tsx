// app/quiz/flashcard.tsx — Flashcard quiz screen
import React, { useState, useCallback } from 'react';
import { Text, View, Pressable, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { Flashcard } from '@/components/Flashcard';
import { QuizSummary } from '@/components/QuizSummary';
import { useQuiz } from '@/hooks/useQuiz';
import { useLanguage } from '@/hooks/useLanguage';
import { flashcardScreenStyles as s } from '@/screens/FlashcardScreenStyles';
import { strings } from '@/constants/strings';

export default function FlashcardScreen() {
  const router = useRouter();
  const { sourceLang, targetLang } = useLanguage();
  const quiz = useQuiz('flashcard', 'source_to_target', sourceLang, targetLang);
  const [isAnswering, setIsAnswering] = useState(false);

  const handleAnswer = useCallback(async (correct: boolean) => {
    if (isAnswering) return;
    setIsAnswering(true);
    await quiz.answerQuestion(correct);
    setIsAnswering(false);
  }, [isAnswering, quiz.answerQuestion]);

  if (quiz.isLoading) {
    return <ScreenContainer><Text style={s.progressText}>{strings.loadingQuiz}</Text></ScreenContainer>;
  }
  if (quiz.error) {
    return (
      <ScreenContainer>
        <Text style={s.errorText}>{quiz.error}</Text>
        <Pressable style={s.closeButton} onPress={() => router.back()}>
          <Text style={s.closeText}>{strings.goBack}</Text>
        </Pressable>
      </ScreenContainer>
    );
  }
  if (quiz.isComplete) {
    return (
      <ScreenContainer scrollable>
        <QuizSummary score={quiz.score} total={quiz.totalQuestions}
          promotions={quiz.promotions} failedWords={quiz.failedWords} direction="source_to_target"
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
          <Text style={s.closeText}>{strings.closeButton}</Text>
        </Pressable>
      </View>
      <View style={s.cardArea}>
        {quiz.currentWord && (
          <Flashcard word={quiz.currentWord.word}
            wordTarget={quiz.currentWord.word_target}
            translation={quiz.currentWord.translation}
            definition={quiz.currentWord.definition} />
        )}
      </View>
      <View style={s.answerButtons}>
        <Pressable style={s.wrongButton} disabled={isAnswering}
          onPress={() => handleAnswer(false)}
          renderToHardwareTextureAndroid={Platform.OS === 'android'}>
          <Text style={s.buttonLabel}>{strings.wrong}</Text>
        </Pressable>
        <Pressable style={s.correctButton} disabled={isAnswering}
          onPress={() => handleAnswer(true)}
          renderToHardwareTextureAndroid={Platform.OS === 'android'}>
          <Text style={s.buttonLabel}>{strings.gotIt}</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
