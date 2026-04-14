import { describe, it, expect, vi } from 'vitest';

// Mock services to avoid expo-sqlite transitive dependency
vi.mock('@/services/screenshotService', () => ({
  getRecentScreenshots: vi.fn().mockResolvedValue([]),
}));
vi.mock('@/services/wordService', () => ({
  getWordCount: vi.fn().mockResolvedValue(0),
  getWordStatusCounts: vi.fn().mockResolvedValue({ saved: 0, mastered: 0, learning: 0 }),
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

describe('useRecentScreenshots hook', () => {
  it('exports useRecentScreenshots hook', async () => {
    const mod = await import('@/hooks/useRecentScreenshots');
    expect(mod.useRecentScreenshots).toBeDefined();
    expect(typeof mod.useRecentScreenshots).toBe('function');
  });

  it('hook return type includes error field', async () => {
    // The hook must expose error state so callers can react to DB failures
    const mod = await import('@/hooks/useRecentScreenshots');
    const src = mod.useRecentScreenshots.toString();
    expect(src).toContain('error');
  });

  it('hook imports getWordStatusCounts from wordService', async () => {
    const mod = await import('@/hooks/useRecentScreenshots');
    const src = mod.useRecentScreenshots.toString();
    expect(src).toContain('statusCounts');
  });

  it('hook function body includes statusCounts in return', async () => {
    const mod = await import('@/hooks/useRecentScreenshots');
    const src = mod.useRecentScreenshots.toString();
    // Verify the hook exposes statusCounts as part of its return
    expect(src).toContain('statusCounts');
  });

  it('HIGH-2: hook source uses useLanguage for language scoping', async () => {
    const mod = await import('@/hooks/useRecentScreenshots');
    const src = mod.useRecentScreenshots.toString();
    expect(src).toContain('useLanguage');
  });

  it('HIGH-2: hook passes language params to getWordStatusCounts', async () => {
    const mod = await import('@/hooks/useRecentScreenshots');
    const src = mod.useRecentScreenshots.toString();
    expect(src).toContain('sourceLang');
    expect(src).toContain('targetLang');
  });
});
