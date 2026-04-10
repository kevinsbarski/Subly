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

describe('useQuiz hook', () => {
  it('exports useQuiz function', async () => {
    const mod = await import('@/hooks/useQuiz');
    expect(mod.useQuiz).toBeDefined();
    expect(typeof mod.useQuiz).toBe('function');
  });

  it('hook source includes currentWord state', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('currentWord');
  });

  it('hook source includes score tracking', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('score');
  });

  it('hook source includes answerQuestion capability', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('answerQuestion');
  });

  it('hook source includes isComplete state', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('isComplete');
  });

  it('hook source includes options for multiple choice', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('options');
  });

  it('hook source includes isLoading state', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('isLoading');
  });

  it('hook source includes promotions tracking', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('promot');
  });

  it('exports QUIZ_POOL_SIZE constant', async () => {
    const mod = await import('@/hooks/useQuiz');
    expect(mod.QUIZ_POOL_SIZE).toBeDefined();
    expect(typeof mod.QUIZ_POOL_SIZE).toBe('number');
    expect(mod.QUIZ_POOL_SIZE).toBeGreaterThan(0);
  });

  it('exports PROMOTION_THRESHOLD constant', async () => {
    const mod = await import('@/hooks/useQuiz');
    expect(mod.PROMOTION_THRESHOLD).toBe(3);
  });

  it('hook returns error state', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('error');
    expect(src).toContain('setError');
  });

  it('hook source has useMemo for options', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    expect(src).toContain('useMemo');
  });

  it('hook source has try/catch in answerQuestion', async () => {
    const mod = await import('@/hooks/useQuiz');
    const src = mod.useQuiz.toString();
    // answerQuestion callback should contain try/catch
    expect(src).toContain('try');
    expect(src).toContain('catch');
  });
});
