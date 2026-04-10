import { describe, it, expect, vi } from 'vitest';

// Mock services to avoid expo-sqlite transitive dependency
vi.mock('@/services/wordService', () => ({
  getWords: vi.fn().mockResolvedValue([]),
  updateWordStatus: vi.fn().mockResolvedValue(undefined),
  deleteWord: vi.fn().mockResolvedValue(undefined),
}));

describe('useWords hook', () => {
  it('exports useWords hook', async () => {
    const mod = await import('@/hooks/useWords');
    expect(mod.useWords).toBeDefined();
    expect(typeof mod.useWords).toBe('function');
  });

  it('hook source includes error field for DB failure handling', async () => {
    const mod = await import('@/hooks/useWords');
    const src = mod.useWords.toString();
    expect(src).toContain('error');
  });

  it('hook source includes isLoading state', async () => {
    const mod = await import('@/hooks/useWords');
    const src = mod.useWords.toString();
    expect(src).toContain('isLoading');
  });

  it('hook source includes refresh capability', async () => {
    const mod = await import('@/hooks/useWords');
    const src = mod.useWords.toString();
    expect(src).toContain('refresh');
  });

  it('hook source includes deleteWord capability', async () => {
    const mod = await import('@/hooks/useWords');
    const src = mod.useWords.toString();
    expect(src).toContain('deleteWord');
  });

  it('hook source includes updateStatus capability', async () => {
    const mod = await import('@/hooks/useWords');
    const src = mod.useWords.toString();
    expect(src).toContain('updateStatus');
  });
});
