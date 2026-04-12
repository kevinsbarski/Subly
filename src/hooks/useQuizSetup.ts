// src/hooks/useQuizSetup.ts — Checks word availability for quiz modes
import { useState, useEffect, useCallback } from 'react';
import { getWords } from '@/services/wordService';
import { useLanguage } from '@/hooks/useLanguage';

export const MIN_WORDS_MC = 4;

export function useQuizSetup() {
  const { sourceLang, targetLang } = useLanguage();
  const [wordCount, setWordCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const all = await getWords(sourceLang, targetLang);
      const quizPool = all.filter((w) => w.status !== 'mastered');
      setWordCount(quizPool.length);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Unknown error';
      console.error('useQuizSetup:', msg);
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [sourceLang, targetLang]);

  useEffect(() => { refresh(); }, [refresh]);

  const canFlashcard = wordCount >= 1;
  const canMultipleChoice = wordCount >= MIN_WORDS_MC;

  return { wordCount, canFlashcard, canMultipleChoice, isLoading, error, refresh };
}
