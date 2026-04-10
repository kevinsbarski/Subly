import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

describe('WordListItem Component', () => {
  it('exports WordListItem component', async () => {
    const mod = await import('@/components/WordListItem');
    expect(mod.WordListItem).toBeDefined();
    expect(typeof mod.WordListItem).toBe('function');
  });

  it('exports wordListItemStyles with design tokens', async () => {
    const { wordListItemStyles } = await import('@/components/WordListItem');
    expect(wordListItemStyles).toBeDefined();
    expect(wordListItemStyles.container).toBeDefined();
    expect(wordListItemStyles.wordText).toBeDefined();
    expect(wordListItemStyles.hebrewText).toBeDefined();
    expect(wordListItemStyles.row).toBeDefined();
  });

  it('word text uses primary color and body font', async () => {
    const { wordListItemStyles } = await import('@/components/WordListItem');
    expect(wordListItemStyles.wordText.color).toBe(colors.textPrimary);
    expect(wordListItemStyles.wordText.fontFamily).toBe(fonts.body);
    expect(wordListItemStyles.wordText.fontSize).toBe(fontSize.lg);
  });

  it('hebrew text uses RTL writing direction', async () => {
    const { wordListItemStyles } = await import('@/components/WordListItem');
    expect(wordListItemStyles.hebrewText.writingDirection).toBe('rtl');
    expect(wordListItemStyles.hebrewText.fontFamily).toBe(fonts.hebrew);
    expect(wordListItemStyles.hebrewText.color).toBe(colors.textHebrew);
  });

  it('container uses correct vertical spacing', async () => {
    const { wordListItemStyles } = await import('@/components/WordListItem');
    expect(wordListItemStyles.container.paddingVertical).toBe(spacing.md);
  });
});
