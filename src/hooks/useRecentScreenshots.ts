// src/hooks/useRecentScreenshots.ts — Load recent screenshots + word/status counts
import { useState, useEffect, useCallback } from 'react';
import type { Screenshot } from '@/types/database';
import { getRecentScreenshots } from '@/services/screenshotService';
import { getWordCount, getWordStatusCounts } from '@/services/wordService';
import { useLanguage } from '@/hooks/useLanguage';

interface StatusCounts {
  saved: number;
  mastered: number;
  learning: number;
}

export function useRecentScreenshots() {
  const { sourceLang, targetLang } = useLanguage();
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [wordCount, setWordCount] = useState(0);
  const [statusCounts, setStatusCounts] = useState<StatusCounts>({ saved: 0, mastered: 0, learning: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [shots, count, counts] = await Promise.all([
        getRecentScreenshots(10),
        getWordCount(),
        getWordStatusCounts(sourceLang, targetLang),
      ]);
      setScreenshots(shots);
      setWordCount(count);
      setStatusCounts(counts);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load data';
      console.error('useRecentScreenshots error:', msg);
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [sourceLang, targetLang]);

  useEffect(() => { refresh(); }, [refresh]);

  return { screenshots, wordCount, statusCounts, isLoading, error, refresh };
}
