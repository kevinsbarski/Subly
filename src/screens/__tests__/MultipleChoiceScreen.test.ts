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

describe('MultipleChoiceScreen styles', () => {
  it('exports mcScreenStyles', async () => {
    const mod = await import('@/screens/MultipleChoiceScreenStyles');
    expect(mod.mcScreenStyles).toBeDefined();
  });

  it('has header style', async () => {
    const mod = await import('@/screens/MultipleChoiceScreenStyles');
    expect(mod.mcScreenStyles.header).toBeDefined();
  });

  it('has questionText style for English word', async () => {
    const { fonts, colors } = await import('@/constants/design');
    const mod = await import('@/screens/MultipleChoiceScreenStyles');
    expect(mod.mcScreenStyles.questionText).toBeDefined();
    expect(mod.mcScreenStyles.questionText.fontFamily).toBe(fonts.body);
    expect(mod.mcScreenStyles.questionText.color).toBe(colors.textPrimary);
  });

  it('has optionsContainer style', async () => {
    const mod = await import('@/screens/MultipleChoiceScreenStyles');
    expect(mod.mcScreenStyles.optionsContainer).toBeDefined();
  });

  it('has closeButton style', async () => {
    const mod = await import('@/screens/MultipleChoiceScreenStyles');
    expect(mod.mcScreenStyles.closeButton).toBeDefined();
  });

  it('has progressText style', async () => {
    const mod = await import('@/screens/MultipleChoiceScreenStyles');
    expect(mod.mcScreenStyles.progressText).toBeDefined();
  });
});
