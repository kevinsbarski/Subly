import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize } from '@/constants/design';

describe('WordCard Component', () => {
  it('exports WordCard component', async () => {
    const mod = await import('@/components/WordCard');
    expect(mod.WordCard).toBeDefined();
    expect(typeof mod.WordCard).toBe('function');
  });

  it('exports wordCardStyles with design token values', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles).toBeDefined();
    expect(wordCardStyles.title).toBeDefined();
    expect(wordCardStyles.definition).toBeDefined();
    expect(wordCardStyles.targetText).toBeDefined();
    expect(wordCardStyles.separator).toBeDefined();
  });

  it('title uses primary text color and large font', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.title.color).toBe(colors.textPrimary);
    expect(wordCardStyles.title.fontFamily).toBe(fonts.body);
    expect(wordCardStyles.title.fontSize).toBe(fontSize.xxl);
  });

  it('target text uses target text color', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.targetText.color).toBe(colors.textTarget);
  });

  it('CRITICAL-2: targetWord static style has no hardcoded RTL writingDirection', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.targetWord).not.toHaveProperty('writingDirection');
  });

  it('CRITICAL-2: targetWord static style has no hardcoded textAlign right', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.targetWord).not.toHaveProperty('textAlign');
  });

  it('CRITICAL-2: targetWord static style has no hardcoded fontFamily', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.targetWord).not.toHaveProperty('fontFamily');
  });

  it('CRITICAL-2: targetText static style has no hardcoded RTL writingDirection', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.targetText).not.toHaveProperty('writingDirection');
  });

  it('CRITICAL-2: targetText static style has no hardcoded textAlign right', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.targetText).not.toHaveProperty('textAlign');
  });

  it('CRITICAL-2: targetText static style has no hardcoded fontFamily', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.targetText).not.toHaveProperty('fontFamily');
  });

  it('separator uses border color from design tokens', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.separator.backgroundColor).toBe(colors.separator);
  });

  it('example text uses secondary text color', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.example.color).toBe(colors.textSecondary);
  });
});
