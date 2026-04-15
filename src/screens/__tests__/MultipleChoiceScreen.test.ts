import { describe, it, expect, vi } from 'vitest';

// Mock services
vi.mock('@/services/wordService', () => ({
  getWords: vi.fn().mockResolvedValue([]),
  getQuizEligiblePairs: vi.fn().mockResolvedValue([]),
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

  it('multiple-choice screen uses hardcoded languagePair constants', async () => {
    const fs = await import('fs');
    const path = await import('path');
    const screenSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'app/quiz/multiple-choice.tsx'),
      'utf8',
    );
    // Must import from languagePair, not useLanguage
    expect(screenSrc).toContain('languagePair');
    expect(screenSrc).toContain('SOURCE_LANG');
    expect(screenSrc).toContain('TARGET_LANG');
    expect(screenSrc).toContain('TARGET_FONT');
    expect(screenSrc).not.toContain('useLanguage');
    expect(screenSrc).not.toContain('getLanguageConfig');
  });
});
