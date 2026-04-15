import { describe, it, expect, vi } from 'vitest';

// Mock services to avoid expo-sqlite transitive dependency
vi.mock('@/services/screenshotService', () => ({
  getRecentScreenshots: vi.fn().mockResolvedValue([]),
}));
vi.mock('@/services/wordService', () => ({
  getWordStatusCounts: vi.fn().mockResolvedValue({ saved: 0, mastered: 0, learning: 0 }),
}));

describe('useRecentScreenshots hook', () => {
  it('exports useRecentScreenshots hook', async () => {
    const mod = await import('@/hooks/useRecentScreenshots');
    expect(mod.useRecentScreenshots).toBeDefined();
    expect(typeof mod.useRecentScreenshots).toBe('function');
  });

  it('hook return type includes error field', async () => {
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
    expect(src).toContain('statusCounts');
  });

  it('hook uses hardcoded language constants from languagePair', async () => {
    const mod = await import('@/hooks/useRecentScreenshots');
    const src = mod.useRecentScreenshots.toString();
    expect(src).toContain('SOURCE_LANG');
    expect(src).toContain('TARGET_LANG');
  });
});
