// src/constants/languages.ts — Language registry (English + Hebrew only)

export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  isRtl: boolean;
  fontFamily: string;
  script: string;
}

export const LANGUAGES: LanguageConfig[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '\ud83c\uddfa\ud83c\uddf8', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'he', name: 'Hebrew', nativeName: '\u05e2\u05d1\u05e8\u05d9\u05ea', flag: '\ud83c\uddee\ud83c\uddf1', isRtl: true, fontFamily: 'NotoSansHebrew', script: 'hebrew' },
];

export function getLanguageConfig(code: string): LanguageConfig | undefined {
  return LANGUAGES.find((l) => l.code === code);
}
