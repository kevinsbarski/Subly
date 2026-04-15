import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock fetch
const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

describe('ocrService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.EXPO_PUBLIC_GOOGLE_AI_API_KEY = 'test-google-key';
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
        candidates: [{
          content: {
            parts: [{ text: 'Hello world' }],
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
        candidates: [{
          content: {
            parts: [{ text: 'NO_SUBTITLE' }],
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
      json: () => Promise.resolve({ error: { message: 'Internal server error' } }),
    });

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('fakeBase64Data');
    expect(result).toEqual({ text: null, error: 'Gemini API error: Internal server error' });
  });

  it('returns error when API key is missing', async () => {
    delete process.env.EXPO_PUBLIC_GOOGLE_AI_API_KEY;

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('fakeBase64Data');
    expect(result).toEqual({
      text: null,
      error: 'Missing EXPO_PUBLIC_GOOGLE_AI_API_KEY in .env',
    });
  });
});
