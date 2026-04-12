import { describe, it, expect } from 'vitest';
import { LANGUAGES, getLanguageConfig } from '@/constants/languages';
import type { LanguageConfig } from '@/constants/languages';

describe('Language Registry', () => {
  it('exports at least 20 supported languages', () => {
    expect(LANGUAGES.length).toBeGreaterThanOrEqual(20);
  });

  it('each language has required fields', () => {
    for (const lang of LANGUAGES) {
      expect(lang.code).toBeTruthy();
      expect(lang.name).toBeTruthy();
      expect(lang.nativeName).toBeTruthy();
      expect(lang.flag).toBeTruthy();
      expect(typeof lang.isRtl).toBe('boolean');
      expect(lang.fontFamily).toBeTruthy();
      expect(lang.script).toBeTruthy();
    }
  });

  it('includes English and Hebrew with correct codes', () => {
    const en = LANGUAGES.find((l) => l.code === 'en');
    const he = LANGUAGES.find((l) => l.code === 'he');
    expect(en).toBeDefined();
    expect(he).toBeDefined();
    expect(en!.isRtl).toBe(false);
    expect(he!.isRtl).toBe(true);
  });

  it('Latin-script languages reuse Exo2 font', () => {
    const latinCodes = ['es', 'fr', 'de', 'it', 'pt', 'tr', 'pl', 'nl', 'sv'];
    for (const code of latinCodes) {
      const lang = LANGUAGES.find((l) => l.code === code);
      expect(lang?.fontFamily).toBe('Exo2');
    }
  });

  it('getLanguageConfig returns config for valid code', () => {
    const config = getLanguageConfig('en');
    expect(config).toBeDefined();
    expect(config!.name).toBe('English');
  });

  it('getLanguageConfig returns undefined for invalid code', () => {
    const config = getLanguageConfig('xx');
    expect(config).toBeUndefined();
  });

  it('CJK languages have correct scripts', () => {
    const ja = LANGUAGES.find((l) => l.code === 'ja');
    const ko = LANGUAGES.find((l) => l.code === 'ko');
    const zh = LANGUAGES.find((l) => l.code === 'zh');
    expect(ja?.script).toBe('cjk');
    expect(ko?.script).toBe('cjk');
    expect(zh?.script).toBe('cjk');
  });

  it('Arabic is RTL', () => {
    const ar = LANGUAGES.find((l) => l.code === 'ar');
    expect(ar?.isRtl).toBe(true);
  });

  it('all language codes are unique', () => {
    const codes = LANGUAGES.map((l) => l.code);
    expect(new Set(codes).size).toBe(codes.length);
  });
});
