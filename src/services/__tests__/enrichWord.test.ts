import { describe, it, expect, vi, beforeEach } from 'vitest';
import { enrichWord } from '@/services/enrichWord';

const mockGetFirstAsync = vi.fn().mockResolvedValue(null);
vi.mock('@/db/database', () => ({
  getDatabase: () => Promise.resolve({
    getFirstAsync: mockGetFirstAsync,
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
  word_target: 'omnipr\u00e9sent',
  definition: 'Present everywhere',
  translation: 'Pr\u00e9sent partout',
  examples: ['example 1', 'example 2'],
};

describe('enrichWord', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-api-key';
  });

  it('calls OpenAI API with correct model and prompt', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    await enrichWord('ubiquitous', 'The word is ubiquitous');

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, options] = mockFetch.mock.calls[0];
    expect(url).toBe('https://api.openai.com/v1/chat/completions');
    expect(options.method).toBe('POST');

    const body = JSON.parse(options.body);
    expect(body.model).toBe('gpt-5.4-nano');
    expect(body.response_format).toEqual({ type: 'json_object' });
    expect(body.messages[0].content).toContain('ubiquitous');
  });

  it('returns parsed GPT response with from_cache false', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    const result = await enrichWord('ubiquitous', 'context');

    expect(result.definition).toBe('Present everywhere');
    expect(result.translation).toBe('Pr\u00e9sent partout');
    expect(result.examples).toEqual(['example 1', 'example 2']);
    expect(result.from_cache).toBe(false);
  });

  it('retries once on network error then throws', async () => {
    mockFetch
      .mockRejectedValueOnce(new Error('Network error'))
      .mockRejectedValueOnce(new Error('Network error'));

    await expect(enrichWord('test', 'context')).rejects.toThrow();
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('succeeds on retry after first failure', async () => {
    mockFetch
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce(mockOkResponse(VALID_GPT));

    const result = await enrichWord('test', 'context');
    expect(result.definition).toBe('Present everywhere');
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it('includes language names in prompt when provided', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    await enrichWord('test', 'context', 'en', 'fr', 'English', 'French');

    const body = JSON.parse(mockFetch.mock.calls[0][1].body);
    expect(body.messages[0].content).toContain('English');
    expect(body.messages[0].content).toContain('French');
  });

  it('includes Authorization header with API key', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    await enrichWord('test', 'context');

    const [, options] = mockFetch.mock.calls[0];
    expect(options.headers['Authorization']).toContain('Bearer');
    expect(options.headers['Content-Type']).toBe('application/json');
  });

  it('passes AbortController signal to fetch for timeout', async () => {
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    await enrichWord('test', 'context');

    const [, options] = mockFetch.mock.calls[0];
    expect(options.signal).toBeDefined();
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it('HIGH-3: cache lookup SQL has COLLATE NOCASE on word column, not at end', async () => {
    mockGetFirstAsync.mockResolvedValueOnce(null);
    mockFetch.mockResolvedValueOnce(mockOkResponse(VALID_GPT));
    await enrichWord('test', 'context', 'en', 'he', 'English', 'Hebrew');
    // The DB cache lookup should have COLLATE NOCASE right after word = ?
    const sql = mockGetFirstAsync.mock.calls[0][0] as string;
    expect(sql).toMatch(/word\s*=\s*\?\s*COLLATE\s+NOCASE\s+AND\s+source_lang/i);
  });
});
