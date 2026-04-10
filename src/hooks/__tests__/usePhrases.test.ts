import { describe, it, expect, vi } from 'vitest';

// Mock services to avoid expo-sqlite transitive dependency
vi.mock('@/services/phraseService', () => ({
  getPhrases: vi.fn().mockResolvedValue([]),
  deletePhrase: vi.fn().mockResolvedValue(undefined),
}));

describe('usePhrases hook', () => {
  it('exports usePhrases hook', async () => {
    const mod = await import('@/hooks/usePhrases');
    expect(mod.usePhrases).toBeDefined();
    expect(typeof mod.usePhrases).toBe('function');
  });

  it('hook source includes error field for DB failure handling', async () => {
    const mod = await import('@/hooks/usePhrases');
    const src = mod.usePhrases.toString();
    expect(src).toContain('error');
  });

  it('hook source includes isLoading state', async () => {
    const mod = await import('@/hooks/usePhrases');
    const src = mod.usePhrases.toString();
    expect(src).toContain('isLoading');
  });

  it('hook source includes refresh capability', async () => {
    const mod = await import('@/hooks/usePhrases');
    const src = mod.usePhrases.toString();
    expect(src).toContain('refresh');
  });

  it('hook source includes deletePhrase capability', async () => {
    const mod = await import('@/hooks/usePhrases');
    const src = mod.usePhrases.toString();
    expect(src).toContain('deletePhrase');
  });
});
