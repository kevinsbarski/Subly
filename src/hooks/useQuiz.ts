// src/hooks/useQuiz.ts — Quiz engine hook managing full quiz lifecycle
import { useState, useCallback, useEffect, useMemo } from 'react';
import type { Word, WordStatus } from '@/types/database';
import { getWords, updateWordStatus } from '@/services/wordService';
import {
  createQuizSession,
  saveQuizResult,
  completeQuizSession,
  getWordCorrectCount,
} from '@/services/quizService';

export const QUIZ_POOL_SIZE = 10;
export const PROMOTION_THRESHOLD = 3;

type QuizMode = 'flashcard' | 'multiple_choice';
export type QuizDirection = 'source_to_target' | 'target_to_source';

export interface QuizOption {
  wordId: string;
  displayLabel: string;
  correct: boolean;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getLabel(w: Word, direction: QuizDirection): string {
  if (direction === 'target_to_source') return w.word;
  return w.word_target || w.translation;
}

function buildOptions(current: Word, pool: Word[], direction: QuizDirection): QuizOption[] {
  const currentLabel = getLabel(current, direction);
  const distractors = shuffle(
    pool.filter((w) => w.id !== current.id && getLabel(w, direction) !== currentLabel),
  ).slice(0, 3);
  const options: QuizOption[] = [
    { wordId: current.id, displayLabel: currentLabel, correct: true },
    ...distractors.map((w) => ({
      wordId: w.id,
      displayLabel: getLabel(w, direction),
      correct: false,
    })),
  ];
  return shuffle(options);
}

async function maybePromote(wordId: string, currentStatus: WordStatus): Promise<WordStatus | null> {
  if (currentStatus === 'mastered') return null;
  const count = await getWordCorrectCount(wordId);
  const next: WordStatus = currentStatus === 'new' ? 'learning' : 'mastered';
  if (count >= PROMOTION_THRESHOLD) {
    await updateWordStatus(wordId, next);
    return next;
  }
  return null;
}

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
        const pool = shuffle(eligible).slice(0, QUIZ_POOL_SIZE);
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
  }, [mode, sourceLang, targetLang]);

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
