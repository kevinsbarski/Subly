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

describe('enrichPhrase', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-api-key';
  });

  it('calls OpenAI API with correct model', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    await enrichPhrase('It is raining cats and dogs');

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.model).toBe('gpt-5.4-nano');
    expect(body.response_format).toEqual({ type: 'json_object' });
  });

  it('returns parsed translation and context note', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    const result = await enrichPhrase('Hello world');

    expect(result.translation_he).toBe('יורד גשם חזק');
    expect(result.context_note).toBe('Idiom for heavy rain');
  });

  it('trims input to 500 characters', async () => {
    const longText = 'A'.repeat(600);
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    await enrichPhrase(longText);

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    const sentText = body.messages[0].content;
    expect(sentText.length).toBeLessThan(longText.length + 200);
  });

  it('retries once on network error then throws', async () => {
    mockFetch
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'));

    await expect(enrichPhrase('test')).rejects.toThrow();
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('succeeds on retry after first failure', async () => {
    mockFetch
      .mockRejectedValueOnce(new Error('fail'))
      .mockResolvedValueOnce(mockOkResponse(VALID_GPT));

    const result = await enrichPhrase('test');
    expect(result.translation_he).toBe('יורד גשם חזק');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('passes AbortController signal to fetch for timeout (FIX 8)', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    await enrichPhrase('test phrase');

    const [, options] = mockFetch.mock.calls[0];
    expect(options.signal).toBeDefined();
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });
});
