import { describe, it, expect, vi } from 'vitest';

// Mock services to avoid expo-sqlite transitive dependency
vi.mock('@/services/wordService', () => ({
  getWords: vi.fn().mockResolvedValue([]),
  updateWordStatus: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/services/quizService', () => ({
  createQuizSession: vi.fn().mockResolvedValue('session-1'),
  saveQuizResult: vi.fn().mockResolvedValue(undefined),
  completeQuizSession: vi.fn().mockResolvedValue(undefined),
  getWordCorrectCount: vi.fn().mockResolvedValue(0),
}));

describe('quizHelpers', () => {
  it('exports shuffle function', async () => {
    const mod = await import('@/utils/quizHelpers');
    expect(mod.shuffle).toBeDefined();
    expect(typeof mod.shuffle).toBe('function');
  });

  it('shuffle returns array of same length', async () => {
    const { shuffle } = await import('@/utils/quizHelpers');
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result).toHaveLength(5);
  });

  it('shuffle does not mutate original array', async () => {
    const { shuffle } = await import('@/utils/quizHelpers');
    const input = [1, 2, 3];
    const copy = [...input];
    shuffle(input);
    expect(input).toEqual(copy);
  });

  it('exports getLabel function', async () => {
    const mod = await import('@/utils/quizHelpers');
    expect(mod.getLabel).toBeDefined();
    expect(typeof mod.getLabel).toBe('function');
  });

  it('getLabel returns word for target_to_source direction', async () => {
    const { getLabel } = await import('@/utils/quizHelpers');
    const word = { word: 'hello', word_target: 'shalom', translation: 'peace' } as any;
    expect(getLabel(word, 'target_to_source')).toBe('hello');
  });

  it('getLabel returns word_target for source_to_target direction', async () => {
    const { getLabel } = await import('@/utils/quizHelpers');
    const word = { word: 'hello', word_target: 'shalom', translation: 'peace' } as any;
    expect(getLabel(word, 'source_to_target')).toBe('shalom');
  });

  it('exports buildOptions function', async () => {
    const mod = await import('@/utils/quizHelpers');
    expect(mod.buildOptions).toBeDefined();
    expect(typeof mod.buildOptions).toBe('function');
  });

  it('exports maybePromote function', async () => {
    const mod = await import('@/utils/quizHelpers');
    expect(mod.maybePromote).toBeDefined();
    expect(typeof mod.maybePromote).toBe('function');
  });

  it('exports QUIZ_POOL_SIZE constant', async () => {
    const mod = await import('@/utils/quizHelpers');
    expect(mod.QUIZ_POOL_SIZE).toBe(10);
  });

  it('exports PROMOTION_THRESHOLD constant', async () => {
    const mod = await import('@/utils/quizHelpers');
    expect(mod.PROMOTION_THRESHOLD).toBe(3);
  });
});
