import { describe, it, expect } from 'vitest';
import { LANGUAGES, getLanguageConfig } from '@/constants/languages';

describe('Language Registry', () => {
  it('exports exactly 2 languages (en, he)', () => {
    expect(LANGUAGES.length).toBe(2);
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

  it('getLanguageConfig returns config for valid code', () => {
    const config = getLanguageConfig('en');
    expect(config).toBeDefined();
    expect(config!.name).toBe('English');
  });

  it('getLanguageConfig returns undefined for invalid code', () => {
    const config = getLanguageConfig('xx');
    expect(config).toBeUndefined();
  });

  it('all language codes are unique', () => {
    const codes = LANGUAGES.map((l) => l.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it('English uses Exo2 font', () => {
    const en = getLanguageConfig('en');
    expect(en?.fontFamily).toBe('Exo2');
  });

  it('Hebrew uses NotoSansHebrew font', () => {
    const he = getLanguageConfig('he');
    expect(he?.fontFamily).toBe('NotoSansHebrew');
  });
});
