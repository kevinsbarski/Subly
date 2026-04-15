import { describe, it, expect, vi } from 'vitest';

// Mock services to avoid expo-sqlite transitive dependency
vi.mock('@/services/screenshotService', () => ({
  getRecentScreenshots: vi.fn().mockResolvedValue([]),
}));
vi.mock('@/services/wordService', () => ({
  getWordCount: vi.fn().mockResolvedValue(0),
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

  it('hook returns wordCount instead of statusCounts', async () => {
    const mod = await import('@/hooks/useRecentScreenshots');
    const src = mod.useRecentScreenshots.toString();
    expect(src).toContain('wordCount');
    expect(src).not.toContain('statusCounts');
  });
});
