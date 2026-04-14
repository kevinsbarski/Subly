// src/contexts/LanguageContext.tsx — Language pair React Context
import React, { createContext, useState, useEffect, useCallback } from 'react';
import { getLanguageConfig } from '@/constants/languages';
import type { LanguageConfig } from '@/constants/languages';
import { loadLanguagePair, saveLanguagePair } from '@/services/languageStorage';

const DEFAULT_SOURCE: LanguageConfig = getLanguageConfig('en')!;
const DEFAULT_TARGET: LanguageConfig = getLanguageConfig('he')!;

export interface LanguageContextValue {
  sourceLang: string;
  targetLang: string;
  sourceConfig: LanguageConfig;
  targetConfig: LanguageConfig;
  setLanguagePair: (source: string, target: string) => Promise<void>;
  isReady: boolean;
}

export const LanguageContext = createContext<LanguageContextValue>({
  sourceLang: 'en',
  targetLang: 'he',
  sourceConfig: DEFAULT_SOURCE,
  targetConfig: DEFAULT_TARGET,
  setLanguagePair: async () => {},
  isReady: false,
});

interface LanguageProviderProps {
  children: React.ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('he');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    (async () => {
      const pair = await loadLanguagePair();
      setSourceLang(pair.sourceLang);
      setTargetLang(pair.targetLang);
      setIsReady(true);
    })();
  }, []);

  const setLanguagePairFn = useCallback(
    async (source: string, target: string) => {
      try {
        await saveLanguagePair(source, target);
      } catch (e) {
        console.error('Failed to save language pair', e);
        throw new Error('Failed to save language pair');
      }
      setSourceLang(source);
      setTargetLang(target);
    },
    [],
  );

  const sourceConfig = getLanguageConfig(sourceLang) ?? DEFAULT_SOURCE;
  const targetConfig = getLanguageConfig(targetLang) ?? DEFAULT_TARGET;

  return (
    <LanguageContext.Provider
      value={{
        sourceLang,
        targetLang,
        sourceConfig,
        targetConfig,
        setLanguagePair: setLanguagePairFn,
        isReady,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}
