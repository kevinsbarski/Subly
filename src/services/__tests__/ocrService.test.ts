import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock fetch
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('ocrService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.EXPO_PUBLIC_OPENAI_API_KEY = 'test-api-key';
  });

  it('exports extractText function', async () => {
    const mod = await import('@/services/ocrService');
    expect(mod.extractText).toBeDefined();
    expect(typeof mod.extractText).toBe('function');
  });

  it('returns extracted subtitle text on success', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        choices: [{
          message: {
            content: JSON.stringify({ subtitleText: 'Hello world' }),
          },
        }],
      }),
    });

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('fakeBase64Data');
    expect(result).toEqual({ text: 'Hello world' });
  });

  it('returns null text when no subtitles detected', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        choices: [{
          message: {
            content: JSON.stringify({ subtitleText: null }),
          },
        }],
      }),
    });

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('fakeBase64Data');
    expect(result).toEqual({ text: null });
  });

  it('returns error on API failure', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
      json: () => Promise.resolve({}),
    });

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('fakeBase64Data');
    expect(result).toEqual({ text: null, error: 'Vision API error: 500' });
  });

  it('returns error when API key is missing', async () => {
    delete process.env.EXPO_PUBLIC_OPENAI_API_KEY;

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('fakeBase64Data');
    expect(result).toEqual({
      text: null,
      error: 'Missing EXPO_PUBLIC_OPENAI_API_KEY in .env',
    });
  });
});
