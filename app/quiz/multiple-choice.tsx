// app/quiz/multiple-choice.tsx — Multiple choice quiz screen
import React, { useState, useEffect, useCallback } from 'react';
import { Text, View, Pressable, Platform } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ScreenContainer } from '@/components/ScreenContainer';
import { ChoiceButton } from '@/components/ChoiceButton';
import { QuizSummary } from '@/components/QuizSummary';
import { useQuiz } from '@/hooks/useQuiz';
import { useLanguage } from '@/hooks/useLanguage';
import type { QuizDirection } from '@/hooks/useQuiz';
import { mcScreenStyles as s } from '@/screens/MultipleChoiceScreenStyles';
import { strings } from '@/constants/strings';

const FEEDBACK_DELAY_MS = 1200;

export default function MultipleChoiceScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ direction?: string }>();
  const direction: QuizDirection = params.direction === 'target_to_source' ? 'target_to_source' : 'source_to_target';
  const { sourceLang, targetLang, sourceConfig, targetConfig } = useLanguage();
  const quiz = useQuiz('multiple_choice', direction, sourceLang, targetLang);
  const isReverse = direction === 'target_to_source';
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);

  // Choice button styling depends on direction
  const choiceIsRtl = isReverse ? false : targetConfig.isRtl;
  const choiceFont = isReverse ? sourceConfig.fontFamily : targetConfig.fontFamily;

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
  if (!quiz.isComplete && quiz.options.length === 0 && quiz.currentWord) {
    return (
      <ScreenContainer>
        <Text style={s.notEnoughText}>{strings.notEnoughWords}</Text>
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
          promotions={quiz.promotions}
          onPlayAgain={() => router.replace({ pathname: '/quiz/multiple-choice', params: { direction } })}
          onGoBack={() => router.back()} />
      </ScreenContainer>
    );
  }

  // Question text: show source word or target word depending on direction
  const questionWord = isReverse
    ? (quiz.currentWord?.word_target || quiz.currentWord?.translation || '')
    : (quiz.currentWord?.word || '');
  const questionStyle = isReverse
    ? [s.questionTextTarget, {
        fontFamily: targetConfig.fontFamily,
        writingDirection: targetConfig.isRtl ? 'rtl' as const : 'ltr' as const,
      }]
    : [s.questionText];

  return (
    <ScreenContainer>
      <View style={s.header}>
        <Text style={s.progressText}>{quiz.questionIndex + 1} / {quiz.totalQuestions}</Text>
        <Pressable style={s.closeButton} onPress={() => router.back()}
          renderToHardwareTextureAndroid={Platform.OS === 'android'}>
          <Text style={s.closeText}>{strings.closeButton}</Text>
        </Pressable>
      </View>
      <View style={s.questionArea}>
        {quiz.currentWord && (
          <Text style={questionStyle}>{questionWord}</Text>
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
              isRtl={choiceIsRtl} fontFamily={choiceFont} />
          );
        })}
      </View>
    </ScreenContainer>
  );
}
