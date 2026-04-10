import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// CRITICAL-2: Validate API key presence at call time

const mockFetch = vi.fn();
global.fetch = mockFetch;

vi.mock('@/db/database', () => ({
  getDatabase: () => Promise.resolve({
    getFirstAsync: () => Promise.resolve(null),
  }),
}));

describe('API key guard', () => {
  const originalKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

  beforeEach(() => {
    vi.resetModules();
    mockFetch.mockReset();
  });

  afterEach(() => {
    if (originalKey !== undefined) {
      process.env.EXPO_PUBLIC_OPENAI_API_KEY = originalKey;
    } else {
      delete process.env.EXPO_PUBLIC_OPENAI_API_KEY;
    }
  });

  it('enrichWord throws if API key is missing', async () => {
    delete process.env.EXPO_PUBLIC_OPENAI_API_KEY;
    const { enrichWord } = await import('@/services/enrichWord');

    await expect(enrichWord('test', 'ctx')).rejects.toThrow(
      /Missing EXPO_PUBLIC_OPENAI_API_KEY/,
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('enrichWord throws if API key is empty string', async () => {
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = '';
    const { enrichWord } = await import('@/services/enrichWord');

    await expect(enrichWord('test', 'ctx')).rejects.toThrow(
      /Missing EXPO_PUBLIC_OPENAI_API_KEY/,
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('enrichPhrase throws if API key is missing', async () => {
    delete process.env.EXPO_PUBLIC_OPENAI_API_KEY;
    const { enrichPhrase } = await import('@/services/enrichPhrase');

    await expect(enrichPhrase('test')).rejects.toThrow(
      /Missing EXPO_PUBLIC_OPENAI_API_KEY/,
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('enrichPhrase throws if API key is empty string', async () => {
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = '';
    const { enrichPhrase } = await import('@/services/enrichPhrase');

    await expect(enrichPhrase('test')).rejects.toThrow(
      /Missing EXPO_PUBLIC_OPENAI_API_KEY/,
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
