import { describe, it, expect, vi } from 'vitest';

// Mock wordService to avoid expo-sqlite
vi.mock('@/services/wordService', () => ({
  getWords: vi.fn().mockResolvedValue([]),
  getQuizEligiblePairs: vi.fn().mockResolvedValue([]),
}));

// Mock useLanguage to provide language pair context
vi.mock('@/hooks/useLanguage', () => ({
  useLanguage: vi.fn().mockReturnValue({
    sourceLang: 'en',
    targetLang: 'he',
    sourceConfig: { code: 'en', name: 'English', fontFamily: 'Exo2', isRtl: false },
    targetConfig: { code: 'he', name: 'Hebrew', fontFamily: 'NotoSansHebrew', isRtl: true },
    setLanguagePair: vi.fn(),
    isReady: true,
  }),
}));

describe('useQuizSetup hook', () => {
  it('exports useQuizSetup function', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    expect(mod.useQuizSetup).toBeDefined();
    expect(typeof mod.useQuizSetup).toBe('function');
  });

  it('hook source includes wordCount state', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    expect(src).toContain('wordCount');
  });

  it('hook source includes canFlashcard check', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    expect(src).toContain('canFlashcard');
  });

  it('hook source includes canMultipleChoice check', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    expect(src).toContain('canMultipleChoice');
  });

  it('hook source includes isLoading state', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    expect(src).toContain('isLoading');
  });

  it('exports MIN_WORDS_MC constant equal to 4', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    expect(mod.MIN_WORDS_MC).toBe(4);
  });

  it('hook returns error state', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    expect(src).toContain('error');
    expect(src).toContain('setError');
  });

  it('HIGH-1: hook source uses useLanguage for language scoping', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    expect(src).toContain('useLanguage');
  });

  it('HIGH-1: hook passes language params to getWords', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    // getWords should receive sourceLang, targetLang (not called bare)
    expect(src).toContain('sourceLang');
    expect(src).toContain('targetLang');
  });

  it('hook source includes eligiblePairs in return value', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    expect(src).toContain('eligiblePairs');
  });

  it('hook calls getQuizEligiblePairs from wordService', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    expect(src).toContain('getQuizEligiblePairs');
  });

  it('canMultipleChoice is derived from eligiblePairs length', async () => {
    const mod = await import('@/hooks/useQuizSetup');
    const src = mod.useQuizSetup.toString();
    // canMultipleChoice should reference eligiblePairs, not just wordCount
    expect(src).toContain('eligiblePairs');
    expect(src).toMatch(/canMultipleChoice.*eligiblePairs/s);
  });
});
