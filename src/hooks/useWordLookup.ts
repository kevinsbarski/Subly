// src/hooks/useWordLookup.ts — Manages word/phrase lookup flow
import { useState, useCallback, useRef } from 'react';
import type { EnrichedWord, EnrichPhraseResponse } from '@/types/gpt';
import { enrichWord } from '@/services/enrichWord';
import { enrichPhrase } from '@/services/enrichPhrase';

interface LookupState {
  isLoading: boolean;
  wordResult: EnrichedWord | null;
  phraseResult: (EnrichPhraseResponse & { originalText: string }) | null;
  error: string | null;
}

export function useWordLookup() {
  const [state, setState] = useState<LookupState>({
    isLoading: false, wordResult: null, phraseResult: null, error: null,
  });
  const requestId = useRef(0);

  const lookupWord = useCallback(async (word: string, subtitleText: string) => {
    const id = ++requestId.current;
    setState({ isLoading: true, wordResult: null, phraseResult: null, error: null });
    try {
      const result = await enrichWord(word, subtitleText);
      if (requestId.current !== id) return;
      setState({ isLoading: false, wordResult: result, phraseResult: null, error: null });
    } catch (e) {
      if (requestId.current !== id) return;
      const msg = e instanceof Error ? e.message : 'Word lookup failed';
      setState({ isLoading: false, wordResult: null, phraseResult: null, error: msg });
    }
  }, []);

  const lookupPhrase = useCallback(async (phraseText: string) => {
    const id = ++requestId.current;
    setState({ isLoading: true, wordResult: null, phraseResult: null, error: null });
    try {
      const result = await enrichPhrase(phraseText);
      if (requestId.current !== id) return;
      setState({
        isLoading: false, wordResult: null,
        phraseResult: { ...result, originalText: phraseText }, error: null,
      });
    } catch (e) {
      if (requestId.current !== id) return;
      const msg = e instanceof Error ? e.message : 'Phrase lookup failed';
      setState({ isLoading: false, wordResult: null, phraseResult: null, error: msg });
    }
  }, []);

  const clearResult = useCallback(() => {
    requestId.current++;
    setState({ isLoading: false, wordResult: null, phraseResult: null, error: null });
  }, []);

  return { ...state, lookupWord, lookupPhrase, clearResult };
}
