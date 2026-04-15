// src/hooks/useRecentScreenshots.ts — Load recent screenshots + word/status counts
import { useState, useEffect, useCallback } from 'react';
import type { Screenshot } from '@/types/database';
import { getRecentScreenshots } from '@/services/screenshotService';
import { getWordStatusCounts } from '@/services/wordService';
import { SOURCE_LANG, TARGET_LANG } from '@/constants/languagePair';

interface StatusCounts {
  saved: number;
  mastered: number;
  learning: number;
}

export function useRecentScreenshots() {
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [statusCounts, setStatusCounts] = useState<StatusCounts>({ saved: 0, mastered: 0, learning: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [shots, counts] = await Promise.all([
        getRecentScreenshots(10),
        getWordStatusCounts(SOURCE_LANG, TARGET_LANG),
      ]);
      setScreenshots(shots);
      setStatusCounts(counts);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load data';
      console.error('useRecentScreenshots error:', msg);
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { screenshots, statusCounts, isLoading, error, refresh };
}
