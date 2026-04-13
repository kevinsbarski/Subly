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
    expect(wordListItemStyles.primaryText).toBeDefined();
    expect(wordListItemStyles.secondaryText).toBeDefined();
    expect(wordListItemStyles.row).toBeDefined();
  });

  it('primary text uses primary color and body font', async () => {
    const { wordListItemStyles } = await import('@/components/WordListItem');
    expect(wordListItemStyles.primaryText.color).toBe(colors.textPrimary);
    expect(wordListItemStyles.primaryText.fontFamily).toBe(fonts.body);
    expect(wordListItemStyles.primaryText.fontSize).toBe(fontSize.lg);
  });

  it('secondary text uses target color', async () => {
    const { wordListItemStyles } = await import('@/components/WordListItem');
    expect(wordListItemStyles.secondaryText.color).toBe(colors.textTarget);
  });

  it('container uses correct vertical spacing', async () => {
    const { wordListItemStyles } = await import('@/components/WordListItem');
    expect(wordListItemStyles.container.paddingVertical).toBe(spacing.md);
  });

  it('row uses horizontal layout', async () => {
    const { wordListItemStyles } = await import('@/components/WordListItem');
    expect(wordListItemStyles.row.flexDirection).toBe('row');
    expect(wordListItemStyles.row.justifyContent).toBe('space-between');
  });
});
