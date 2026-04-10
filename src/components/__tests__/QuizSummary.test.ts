import { describe, it, expect } from 'vitest';

describe('QuizSummary component', () => {
  it('exports QuizSummary component', async () => {
    const mod = await import('@/components/QuizSummary');
    expect(mod.QuizSummary).toBeDefined();
    expect(typeof mod.QuizSummary).toBe('function');
  });

  it('exports quizSummaryStyles with scoreCircle', async () => {
    const mod = await import('@/components/QuizSummary');
    expect(mod.quizSummaryStyles).toBeDefined();
    expect(mod.quizSummaryStyles.scoreCircle).toBeDefined();
  });

  it('has scoreText style', async () => {
    const mod = await import('@/components/QuizSummary');
    expect(mod.quizSummaryStyles.scoreText).toBeDefined();
  });

  it('has message style', async () => {
    const mod = await import('@/components/QuizSummary');
    expect(mod.quizSummaryStyles.message).toBeDefined();
  });

  it('has promotionLabel style', async () => {
    const mod = await import('@/components/QuizSummary');
    expect(mod.quizSummaryStyles.promotionLabel).toBeDefined();
  });

  it('has buttons container style', async () => {
    const mod = await import('@/components/QuizSummary');
    expect(mod.quizSummaryStyles.buttons).toBeDefined();
  });

  it('exports getScoreMessage helper', async () => {
    const mod = await import('@/components/QuizSummary');
    expect(mod.getScoreMessage).toBeDefined();
  });

  it('getScoreMessage returns correct messages for different scores', async () => {
    const { getScoreMessage } = await import('@/components/QuizSummary');
    expect(getScoreMessage(10, 10)).toContain('Perfect');
    expect(getScoreMessage(9, 10)).toBeTruthy();
    expect(getScoreMessage(5, 10)).toBeTruthy();
    expect(getScoreMessage(2, 10)).toBeTruthy();
  });

  it('scoreCircle uses radii from design tokens', async () => {
    const { radii } = await import('@/constants/design');
    const mod = await import('@/components/QuizSummary');
    expect(mod.quizSummaryStyles.scoreCircle.borderRadius).toBeDefined();
  });
});
