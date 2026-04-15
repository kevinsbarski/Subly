// src/hooks/useQuiz.ts — Quiz engine hook managing full quiz lifecycle
import { useState, useCallback, useEffect, useMemo } from 'react';
import type { Word } from '@/types/database';
import { getWords } from '@/services/wordService';
import { createQuizSession, saveQuizResult, completeQuizSession } from '@/services/quizService';
import { shuffle, buildOptions, maybePromote } from '@/utils/quizHelpers';
import type { QuizDirection, QuizOption } from '@/utils/quizHelpers';

// Re-export constants and types so existing consumers don't break
export { QUIZ_POOL_SIZE, PROMOTION_THRESHOLD } from '@/utils/quizHelpers';
export type { QuizDirection, QuizOption } from '@/utils/quizHelpers';

type QuizMode = 'flashcard' | 'multiple_choice';

export function useQuiz(
  mode: QuizMode,
  direction: QuizDirection = 'source_to_target',
  sourceLang?: string,
  targetLang?: string,
) {
  const [words, setWords] = useState<Word[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [promotions, setPromotions] = useState<string[]>([]);
  const [failedWords, setFailedWords] = useState<Word[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const all = await getWords(sourceLang, targetLang);
        const eligible = all.filter((w) => {
          if (w.status === 'mastered') return false;
          if (direction === 'source_to_target' && !w.word_target.trim()) return false;
          return true;
        });
        const pool = shuffle(eligible).slice(0, 10);
        if (cancelled) return;
        setWords(pool);
        if (pool.length > 0) {
          const sid = await createQuizSession(mode, pool.length);
          if (!cancelled) setSessionId(sid);
        }
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Unknown error';
        console.error('useQuiz init error:', msg);
        if (!cancelled) setError(msg);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [mode, direction, sourceLang, targetLang]);

  const currentWord = words[index] ?? null;
  const isComplete = !isLoading && (words.length === 0 || index >= words.length);

  const options: QuizOption[] = useMemo(
    () => (currentWord && words.length >= 4 ? buildOptions(currentWord, words, direction) : []),
    [index, words, direction],
  );

  const answerQuestion = useCallback(async (correct: boolean) => {
    if (!currentWord || !sessionId) return;
    try {
      const newScore = correct ? score + 1 : score;
      await saveQuizResult(sessionId, currentWord.id, correct);
      if (correct) {
        try {
          const promoted = await maybePromote(currentWord.id, currentWord.status);
          if (promoted) setPromotions((prev) => [...prev, currentWord.word]);
        } catch (pe) {
          console.error('Promotion skipped:', pe instanceof Error ? pe.message : 'Unknown');
        }
      } else {
        setFailedWords((prev) => [...prev, currentWord]);
      }
      setScore(newScore);
      const nextIndex = index + 1;
      setIndex(nextIndex);
      if (nextIndex >= words.length) {
        await completeQuizSession(sessionId, newScore);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error';
      console.error('answerQuestion error:', msg);
      setError(msg);
    }
  }, [currentWord, sessionId, score, index, words.length]);

  return {
    currentWord,
    questionIndex: index,
    totalQuestions: words.length,
    score,
    isComplete,
    isLoading,
    error,
    options,
    promotions,
    failedWords,
    direction,
    answerQuestion,
  };
}
