// src/hooks/useHomeLookup.ts — Word lookup state for Home screen search bar
import { useState, useCallback, useEffect } from 'react';
import { Keyboard } from 'react-native';
import { useWordLookup } from '@/hooks/useWordLookup';
import { useLanguage } from '@/hooks/useLanguage';
import { saveWord } from '@/services/wordService';
import { strings } from '@/constants/strings';

export function useHomeLookup(
  showToast: (msg: string, type: 'success' | 'error') => void,
  onSaveComplete?: () => void,
) {
  const { sourceLang, targetLang } = useLanguage();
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
      // If user typed in the target language, swap word fields but keep language pair
      const isReversed = wordResult.detected_language === targetLang;
      const wordToSave = isReversed ? wordResult.word_target : submittedWord;
      const targetWord = isReversed ? submittedWord : wordResult.word_target;

      await saveWord(
        wordToSave, wordResult.definition, wordResult.translation,
        wordResult.examples, undefined, targetWord,
        sourceLang, targetLang,
      );
      showToast(wordResult.from_cache ? strings.alreadyInCollection : strings.wordSaved, 'success');
      dismiss();
      onSaveComplete?.();
    } catch {
      showToast(strings.failedToSaveWord, 'error');
    }
  }, [wordResult, submittedWord, showToast, dismiss, onSaveComplete, sourceLang, targetLang]);

  const sheetVisible = isLoading || !!wordResult;

  return { query, setQuery, submit, dismiss, handleSave, isLoading, wordResult, submittedWord, sheetVisible };
}
