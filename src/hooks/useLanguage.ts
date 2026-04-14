// src/hooks/useLanguage.ts — Consume LanguageContext
import { useContext } from 'react';
import { LanguageContext } from '@/contexts/LanguageContext';
import type { LanguageContextValue } from '@/contexts/LanguageContext';

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
