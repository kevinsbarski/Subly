import { describe, it, expect, vi, beforeEach } from 'vitest';
import { enrichPhrase } from '@/services/enrichPhrase';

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
  translation_he: 'יורד גשם חזק',
  context_note: 'Idiom for heavy rain',
};

describe('enrichPhrase error handling', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-api-key';
  });

  it('throws on non-200 HTTP response', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValueOnce({ ok: false, status: 500 });

    await expect(enrichPhrase('test')).rejects.toThrow('GPT API error: 500');
  });

  it('does NOT retry on 401 auth error', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 401 });

    await expect(enrichPhrase('test')).rejects.toThrow('GPT API error: 401');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('does NOT retry on 403 forbidden', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false, status: 403 });

    await expect(enrichPhrase('test')).rejects.toThrow('GPT API error: 403');
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });

  it('retries on 429 rate limit', async () => {
    mockFetch
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce(mockOkResponse(VALID_GPT));

    const result = await enrichPhrase('test');
    expect(result.translation_he).toBe('יורד גשם חזק');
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

    await expect(enrichPhrase('test')).rejects.toThrow(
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
                content: JSON.stringify({ translation_he: 'trans' }),
              },
            },
          ],
        }),
    };
    mockFetch.mockResolvedValueOnce(partial).mockResolvedValueOnce(partial);

    await expect(enrichPhrase('test')).rejects.toThrow(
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

    await expect(enrichPhrase('test')).rejects.toThrow();
  });
});
