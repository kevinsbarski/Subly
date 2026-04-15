// src/hooks/useRecentScreenshots.ts — Load recent screenshots + word count
import { useState, useEffect, useCallback } from 'react';
import type { Screenshot } from '@/types/database';
import { getRecentScreenshots } from '@/services/screenshotService';
import { getWordCount } from '@/services/wordService';

export function useRecentScreenshots() {
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [wordCount, setWordCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [shots, count] = await Promise.all([
        getRecentScreenshots(10),
        getWordCount(),
      ]);
      setScreenshots(shots);
      setWordCount(count);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load data';
      console.error('useRecentScreenshots error:', msg);
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { screenshots, wordCount, isLoading, error, refresh };
}
