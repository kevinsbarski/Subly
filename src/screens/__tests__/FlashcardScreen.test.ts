import { describe, it, expect, vi } from 'vitest';

// Mock services
vi.mock('@/services/wordService', () => ({
  getWords: vi.fn().mockResolvedValue([]),
  updateWordStatus: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/services/quizService', () => ({
  createQuizSession: vi.fn().mockResolvedValue('s-1'),
  saveQuizResult: vi.fn().mockResolvedValue(undefined),
  completeQuizSession: vi.fn().mockResolvedValue(undefined),
  getWordCorrectCount: vi.fn().mockResolvedValue(0),
}));

describe('FlashcardScreen styles', () => {
  it('exports flashcardScreenStyles', async () => {
    const mod = await import('@/screens/FlashcardScreenStyles');
    expect(mod.flashcardScreenStyles).toBeDefined();
  });

  it('has header style with progress text', async () => {
    const mod = await import('@/screens/FlashcardScreenStyles');
    expect(mod.flashcardScreenStyles.header).toBeDefined();
    expect(mod.flashcardScreenStyles.progressText).toBeDefined();
  });

  it('has closeButton style', async () => {
    const mod = await import('@/screens/FlashcardScreenStyles');
    expect(mod.flashcardScreenStyles.closeButton).toBeDefined();
  });

  it('has answerButtons style for wrong/correct buttons', async () => {
    const mod = await import('@/screens/FlashcardScreenStyles');
    expect(mod.flashcardScreenStyles.answerButtons).toBeDefined();
  });

  it('has wrongButton and correctButton styles', async () => {
    const mod = await import('@/screens/FlashcardScreenStyles');
    expect(mod.flashcardScreenStyles.wrongButton).toBeDefined();
    expect(mod.flashcardScreenStyles.correctButton).toBeDefined();
  });

  it('uses design token colors', async () => {
    const { colors } = await import('@/constants/design');
    const mod = await import('@/screens/FlashcardScreenStyles');
    expect(mod.flashcardScreenStyles.progressText.color).toBe(colors.textSecondary);
  });

  it('wrongButton uses errorBgSubtle token instead of hardcoded rgba', async () => {
    const { colors } = await import('@/constants/design');
    const mod = await import('@/screens/FlashcardScreenStyles');
    expect(mod.flashcardScreenStyles.wrongButton.backgroundColor).toBe(colors.errorBgSubtle);
  });

  it('correctButton uses successBgSubtle token instead of hardcoded rgba', async () => {
    const { colors } = await import('@/constants/design');
    const mod = await import('@/screens/FlashcardScreenStyles');
    expect(mod.flashcardScreenStyles.correctButton.backgroundColor).toBe(colors.successBgSubtle);
  });
});
