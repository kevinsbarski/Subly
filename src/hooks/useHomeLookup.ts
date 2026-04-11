// src/hooks/useHomeLookup.ts — Word lookup state for Home screen search bar
import { useState, useCallback, useEffect } from 'react';
import { Keyboard } from 'react-native';
import { useWordLookup } from '@/hooks/useWordLookup';
import { saveWord } from '@/services/wordService';
import { strings } from '@/constants/strings';

export function useHomeLookup(
  showToast: (msg: string, type: 'success' | 'error') => void,
  onSaveComplete?: () => void,
) {
  const { isLoading, wordResult, error, lookupWord, clearResult } = useWordLookup();
  const [query, setQuery] = useState('');
  const [submittedWord, setSubmittedWord] = useState('');

  useEffect(() => {
    if (error) showToast(error, 'error');
  }, [error, showToast]);

  const submit = useCallback(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setSubmittedWord(trimmed);
    Keyboard.dismiss();
    lookupWord(trimmed, '');
  }, [query, lookupWord]);

  const dismiss = useCallback(() => {
    clearResult();
    setQuery('');
    setSubmittedWord('');
  }, [clearResult]);

  const handleSave = useCallback(async () => {
    if (!wordResult) return;
    try {
      await saveWord(
        submittedWord, wordResult.definition_en, wordResult.translation_he,
        wordResult.examples, undefined, wordResult.word_he,
      );
      showToast(wordResult.from_cache ? strings.alreadyInCollection : strings.wordSaved, 'success');
      dismiss();
      onSaveComplete?.();
    } catch {
      showToast(strings.failedToSaveWord, 'error');
    }
  }, [wordResult, submittedWord, showToast, dismiss, onSaveComplete]);

  const sheetVisible = isLoading || !!wordResult;

  return { query, setQuery, submit, dismiss, handleSave, isLoading, wordResult, submittedWord, sheetVisible };
}
