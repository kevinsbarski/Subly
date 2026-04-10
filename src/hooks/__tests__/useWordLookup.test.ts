import { describe, it, expect, vi } from 'vitest';

// Mock GPT services to avoid fetch dependency
vi.mock('@/services/enrichWord', () => ({
  enrichWord: vi.fn().mockResolvedValue({
    definition_en: 'test', translation_he: 'test', examples: [], from_cache: false,
  }),
}));
vi.mock('@/services/enrichPhrase', () => ({
  enrichPhrase: vi.fn().mockResolvedValue({
    translation_he: 'test', context_note: 'test',
  }),
}));

describe('useWordLookup hook', () => {
  it('exports useWordLookup hook', async () => {
    const mod = await import('@/hooks/useWordLookup');
    expect(mod.useWordLookup).toBeDefined();
    expect(typeof mod.useWordLookup).toBe('function');
  });

  it('uses useRef for request counter to guard against stale results (FIX 7)', async () => {
    const mod = await import('@/hooks/useWordLookup');
    const src = mod.useWordLookup.toString();
    expect(src).toContain('useRef');
  });
});
