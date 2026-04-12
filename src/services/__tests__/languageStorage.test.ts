import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockRunAsync = vi.fn().mockResolvedValue({ changes: 1 });
const mockGetFirstAsync = vi.fn().mockResolvedValue(null);
vi.mock('@/db/database', () => ({
  getDatabase: vi.fn().mockResolvedValue({
    runAsync: mockRunAsync,
    getFirstAsync: mockGetFirstAsync,
  }),
}));

describe('languageStorage', () => {
  beforeEach(() => {
    mockRunAsync.mockClear();
    mockGetFirstAsync.mockClear();
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  describe('saveLanguagePair', () => {
    it('saves source and target languages to DB', async () => {
      const { saveLanguagePair } = await import('@/services/languageStorage');
      await saveLanguagePair('en', 'he');
      expect(mockRunAsync).toHaveBeenCalledTimes(2);
    });

    it('logs error and re-throws on DB failure', async () => {
      mockRunAsync.mockRejectedValueOnce(new Error('DB write failed'));
      const { saveLanguagePair } = await import('@/services/languageStorage');
      await expect(saveLanguagePair('en', 'he')).rejects.toThrow(
        'Failed to save language pair',
      );
      expect(console.error).toHaveBeenCalledWith(
        'Failed to save language pair',
        expect.any(Error),
      );
    });
  });

  describe('markOnboardingComplete', () => {
    it('writes onboarding_complete setting to DB', async () => {
      const { markOnboardingComplete } = await import(
        '@/services/languageStorage'
      );
      await markOnboardingComplete();
      expect(mockRunAsync).toHaveBeenCalledWith(
        expect.stringContaining('onboarding_complete'),
      );
    });

    it('logs error and re-throws on DB failure', async () => {
      mockRunAsync.mockRejectedValueOnce(new Error('DB write failed'));
      const { markOnboardingComplete } = await import(
        '@/services/languageStorage'
      );
      await expect(markOnboardingComplete()).rejects.toThrow(
        'Failed to mark onboarding complete',
      );
      expect(console.error).toHaveBeenCalledWith(
        'Failed to mark onboarding complete',
        expect.any(Error),
      );
    });
  });
});
