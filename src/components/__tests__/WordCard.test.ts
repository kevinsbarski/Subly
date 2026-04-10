import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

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
    expect(wordCardStyles.hebrewText).toBeDefined();
    expect(wordCardStyles.separator).toBeDefined();
  });

  it('title uses primary text color and large font', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.title.color).toBe(colors.textPrimary);
    expect(wordCardStyles.title.fontFamily).toBe(fonts.body);
    expect(wordCardStyles.title.fontSize).toBe(fontSize.xxl);
  });

  it('hebrew text uses hebrew font and hebrew text color', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.hebrewText.fontFamily).toBe(fonts.hebrew);
    expect(wordCardStyles.hebrewText.color).toBe(colors.textHebrew);
  });

  it('hebrew text has writingDirection rtl', async () => {
    const { wordCardStyles } = await import('@/components/WordCard');
    expect(wordCardStyles.hebrewText.writingDirection).toBe('rtl');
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
