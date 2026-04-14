// src/hooks/useQuizSetup.ts — Checks word availability for quiz modes
import { useState, useEffect, useCallback } from 'react';
import { getWords, getQuizEligiblePairs } from '@/services/wordService';
import type { EligiblePair } from '@/services/wordService';
import { useLanguage } from '@/hooks/useLanguage';

export const MIN_WORDS_MC = 4;

export function useQuizSetup() {
  const { sourceLang, targetLang } = useLanguage();
  const [wordCount, setWordCount] = useState(0);
  const [eligiblePairs, setEligiblePairs] = useState<EligiblePair[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [all, pairs] = await Promise.all([
        getWords(sourceLang, targetLang),
        getQuizEligiblePairs(),
      ]);
      const quizPool = all.filter((w) => w.status !== 'mastered');
      setWordCount(quizPool.length);
      setEligiblePairs(pairs);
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
  const canMultipleChoice = eligiblePairs.length > 0;

  return { wordCount, canFlashcard, canMultipleChoice, eligiblePairs, isLoading, error, refresh };
}
