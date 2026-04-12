// src/hooks/useWords.ts — Fetch and manage saved words
import { useState, useEffect, useCallback } from 'react';
import type { Word, WordStatus } from '@/types/database';
import { getWords, updateWordStatus, deleteWord as removeWord } from '@/services/wordService';

export function useWords(sourceLang?: string, targetLang?: string) {
  const [words, setWords] = useState<Word[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getWords(sourceLang, targetLang);
      setWords(data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load words';
      console.error('useWords error:', msg);
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [sourceLang, targetLang]);

  useEffect(() => { refresh(); }, [refresh]);

  const updateStatus = useCallback(async (id: string, status: WordStatus) => {
    await updateWordStatus(id, status);
    await refresh();
  }, [refresh]);

  const deleteWord = useCallback(async (id: string) => {
    await removeWord(id);
    await refresh();
  }, [refresh]);

  return { words, isLoading, error, refresh, updateStatus, deleteWord };
}
