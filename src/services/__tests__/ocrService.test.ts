import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock @react-native-ml-kit/text-recognition
const mockRecognize = vi.fn();

vi.mock('@react-native-ml-kit/text-recognition', () => ({
  default: { recognize: (...args: unknown[]) => mockRecognize(...args) },
}));

describe('ocrService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exports extractText function', async () => {
    const mod = await import('@/services/ocrService');
    expect(mod.extractText).toBeDefined();
    expect(typeof mod.extractText).toBe('function');
  });

  it('returns multi-block text joined by newlines (FIX 3)', async () => {
    mockRecognize.mockResolvedValue({
      blocks: [
        { text: 'Hello world' },
        { text: 'foo bar' },
      ],
    });

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('file:///screenshot.png');
    expect(result).toEqual({ text: 'Hello world\nfoo bar' });
    expect(mockRecognize).toHaveBeenCalledWith('file:///screenshot.png');
  });

  it('returns object with error string on failure (FIX 3)', async () => {
    mockRecognize.mockRejectedValue(new Error('ML Kit failed'));

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('file:///bad.png');
    expect(result).toEqual({ text: null, error: 'ML Kit failed' });
  });

  it('returns object with text on success (FIX 3)', async () => {
    mockRecognize.mockResolvedValue({
      blocks: [{ text: 'Hello' }],
    });

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('file:///ok.png');
    expect(result).toEqual({ text: 'Hello' });
  });

  it('returns object with null text when no blocks (FIX 3)', async () => {
    mockRecognize.mockResolvedValue({ blocks: [] });

    const { extractText } = await import('@/services/ocrService');
    const result = await extractText('file:///empty.png');
    expect(result).toEqual({ text: null });
  });
});
