import { describe, it, expect, vi } from 'vitest';

// Mock services to avoid expo-sqlite
vi.mock('@/services/wordService', () => ({
  getWords: vi.fn().mockResolvedValue([]),
  getQuizEligiblePairs: vi.fn().mockResolvedValue([]),
}));

describe('QuizScreen styles', () => {
  it('exports quizScreenStyles with title using design tokens', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles).toBeDefined();
    expect(mod.quizScreenStyles.title).toBeDefined();
  });

  it('has card style for mode selection cards', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.card).toBeDefined();
  });

  it('has cardTitle style', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.cardTitle).toBeDefined();
  });

  it('has cardDesc style', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.cardDesc).toBeDefined();
  });

  it('has statsRow style for word count stats', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.statsRow).toBeDefined();
  });

  it('has disabledCard style for insufficient words', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.disabledCard).toBeDefined();
  });

  it('has emptyText style for no-words state', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.emptyText).toBeDefined();
  });

  it('uses design token colors for text', async () => {
    const { colors, fonts } = await import('@/constants/design');
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.title.color).toBe(colors.textPrimary);
    expect(mod.quizScreenStyles.title.fontFamily).toBe(fonts.body);
  });

  it('has pairRow style for language pair rows in BottomSheet', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.pairRow).toBeDefined();
  });

  it('has pairRowText style for language pair text', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.pairRowText).toBeDefined();
  });

  it('has sheetTitle style for BottomSheet header', async () => {
    const mod = await import('@/screens/QuizScreenStyles');
    expect(mod.quizScreenStyles.sheetTitle).toBeDefined();
  });
});
