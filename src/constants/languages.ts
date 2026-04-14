// src/constants/languages.ts — Language registry for multi-language support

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
  { code: 'ar', name: 'Arabic', nativeName: '\u0627\u0644\u0639\u0631\u0628\u064a\u0629', flag: '\ud83c\uddf8\ud83c\udde6', isRtl: true, fontFamily: 'NotoSansArabic', script: 'arabic' },
  { code: 'es', name: 'Spanish', nativeName: 'Espa\u00f1ol', flag: '\ud83c\uddea\ud83c\uddf8', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'fr', name: 'French', nativeName: 'Fran\u00e7ais', flag: '\ud83c\uddeb\ud83c\uddf7', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '\ud83c\udde9\ud83c\uddea', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '\ud83c\uddee\ud83c\uddf9', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Portugu\u00eas', flag: '\ud83c\udde7\ud83c\uddf7', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'ru', name: 'Russian', nativeName: '\u0420\u0443\u0441\u0441\u043a\u0438\u0439', flag: '\ud83c\uddf7\ud83c\uddfa', isRtl: false, fontFamily: 'Exo2', script: 'cyrillic' },
  { code: 'ja', name: 'Japanese', nativeName: '\u65e5\u672c\u8a9e', flag: '\ud83c\uddef\ud83c\uddf5', isRtl: false, fontFamily: 'NotoSansJP', script: 'cjk' },
  { code: 'ko', name: 'Korean', nativeName: '\ud55c\uad6d\uc5b4', flag: '\ud83c\uddf0\ud83c\uddf7', isRtl: false, fontFamily: 'NotoSansKR', script: 'cjk' },
  { code: 'zh', name: 'Chinese', nativeName: '\u4e2d\u6587', flag: '\ud83c\udde8\ud83c\uddf3', isRtl: false, fontFamily: 'NotoSansSC', script: 'cjk' },
  { code: 'hi', name: 'Hindi', nativeName: '\u0939\u093f\u0928\u094d\u0926\u0940', flag: '\ud83c\uddee\ud83c\uddf3', isRtl: false, fontFamily: 'NotoSansDevanagari', script: 'devanagari' },
  { code: 'th', name: 'Thai', nativeName: '\u0e44\u0e17\u0e22', flag: '\ud83c\uddf9\ud83c\udded', isRtl: false, fontFamily: 'NotoSansThai', script: 'thai' },
  { code: 'tr', name: 'Turkish', nativeName: 'T\u00fcrk\u00e7e', flag: '\ud83c\uddf9\ud83c\uddf7', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', flag: '\ud83c\uddf5\ud83c\uddf1', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '\ud83c\uddf3\ud83c\uddf1', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', flag: '\ud83c\uddf8\ud83c\uddea', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
  { code: 'uk', name: 'Ukrainian', nativeName: '\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430', flag: '\ud83c\uddfa\ud83c\udde6', isRtl: false, fontFamily: 'Exo2', script: 'cyrillic' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Ti\u1ebfng Vi\u1ec7t', flag: '\ud83c\uddfb\ud83c\uddf3', isRtl: false, fontFamily: 'Exo2', script: 'latin' },
];

export function getLanguageConfig(code: string): LanguageConfig | undefined {
  return LANGUAGES.find((l) => l.code === code);
}
