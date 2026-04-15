import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockFetch = vi.fn();
global.fetch = mockFetch;

function mockOkResponse(payload: object) {
  return {
    ok: true,
    status: 200,
    json: () =>
      Promise.resolve({
        choices: [{ message: { content: JSON.stringify(payload) } }],
      }),
  };
}

const VALID_GPT = {
  word_target: 'omnipresent',
  definition: 'Present everywhere',
  translation: 'Partout',
  examples: ['example 1', 'example 2'],
};

describe('enrichWordGPT', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-api-key';
  });

  it('exports buildPrompt function', async () => {
    const mod = await import('@/services/enrichWordGPT');
    expect(mod.buildPrompt).toBeDefined();
    expect(typeof mod.buildPrompt).toBe('function');
  });

  it('exports callGPT function', async () => {
    const mod = await import('@/services/enrichWordGPT');
    expect(mod.callGPT).toBeDefined();
    expect(typeof mod.callGPT).toBe('function');
  });

  it('exports isRetryable function', async () => {
    const mod = await import('@/services/enrichWordGPT');
    expect(mod.isRetryable).toBeDefined();
    expect(typeof mod.isRetryable).toBe('function');
  });

  it('buildPrompt includes word and language names', async () => {
    const { buildPrompt } = await import('@/services/enrichWordGPT');
    const prompt = buildPrompt('hello', 'some context', 'English', 'Hebrew', 'en', 'he');
    expect(prompt).toContain('hello');
    expect(prompt).toContain('English');
    expect(prompt).toContain('Hebrew');
  });

  it('callGPT returns enriched word data', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    const { callGPT } = await import('@/services/enrichWordGPT');
    const result = await callGPT('test', 'context', 'English', 'Hebrew', 'en', 'he');
    expect(result.definition).toBe('Present everywhere');
    expect(result.from_cache).toBe(false);
  });

  it('isRetryable returns false for 401 status', async () => {
    const { isRetryable } = await import('@/services/enrichWordGPT');
    const error = new Error('GPT API error: 401');
    expect(isRetryable(error)).toBe(false);
  });

  it('isRetryable returns true for network errors', async () => {
    const { isRetryable } = await import('@/services/enrichWordGPT');
    const error = new Error('Network error');
    expect(isRetryable(error)).toBe(true);
  });
});
