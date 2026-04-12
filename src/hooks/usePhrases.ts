// src/hooks/usePhrases.ts — Fetch and manage saved phrases
import { useState, useEffect, useCallback } from 'react';
import type { Phrase } from '@/types/database';
import { getPhrases, deletePhrase as removePhrase } from '@/services/phraseService';

export function usePhrases(sourceLang?: string, targetLang?: string) {
  const [phrases, setPhrases] = useState<Phrase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getPhrases(sourceLang, targetLang);
      setPhrases(data);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load phrases';
      console.error('usePhrases error:', msg);
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [sourceLang, targetLang]);

  useEffect(() => { refresh(); }, [refresh]);

  const deletePhrase = useCallback(async (id: string) => {
    await removePhrase(id);
    await refresh();
  }, [refresh]);

  return { phrases, isLoading, error, refresh, deletePhrase };
}
