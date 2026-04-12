import { describe, it, expect, vi, beforeEach } from 'vitest';
import { enrichWord } from '@/services/enrichWord';

vi.mock('@/db/database', () => ({
  getDatabase: () => Promise.resolve({
    getFirstAsync: () => Promise.resolve(null),
  }),
}));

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
  word_target: 'mot',
  definition: 'Present everywhere',
  translation: 'Pr\u00e9sent partout',
  examples: ['example 1', 'example 2'],
};

describe('enrichWord error handling', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-api-key';
  });

  it('throws on non-200 HTTP response', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: false, status: 500 });

    await expect(enrichWord('test', 'ctx')).rejects.toThrow(
      'GPT API error: 500',
    );
  });

  it('does NOT retry on 401 auth error', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 401 });

    await expect(enrichWord('test', 'ctx')).rejects.toThrow(
      'GPT API error: 401',
    );
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('does NOT retry on 400 bad request', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 400 });

    await expect(enrichWord('test', 'ctx')).rejects.toThrow(
      'GPT API error: 400',
    );
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('retries on 429 rate limit', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce(mockOkResponse(VALID_GPT));

    const result = await enrichWord('test', 'ctx');
    expect(result.definition).toBe('Present everywhere');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('throws on malformed JSON in GPT content', async () => {
    const badJson = {
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          choices: [{ message: { content: 'not json' } }],
        }),
    };
    mockFetch.mockResolvedValueOnce(badJson).mockResolvedValueOnce(badJson);

    await expect(enrichWord('test', 'ctx')).rejects.toThrow(
      /Failed to parse GPT response/,
    );
  });

  it('throws on missing required fields', async () => {
    const partial = {
      ok: true,
      status: 200,
      json: () =>
        Promise.resolve({
          choices: [
            {
              message: {
                content: JSON.stringify({ definition: 'def' }),
              },
            },
          ],
        }),
    };
    mockFetch.mockResolvedValueOnce(partial).mockResolvedValueOnce(partial);

    await expect(enrichWord('test', 'ctx')).rejects.toThrow(
      /missing required fields/i,
    );
  });

  it('throws on null choices in GPT response', async () => {
    const nullChoices = {
      ok: true,
      status: 200,
      json: () => Promise.resolve({ choices: null }),
    };
    mockFetch
      .mockResolvedValueOnce(nullChoices)
      .mockResolvedValueOnce(nullChoices);

    await expect(enrichWord('test', 'ctx')).rejects.toThrow();
  });
});
