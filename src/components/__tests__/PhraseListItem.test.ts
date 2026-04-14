import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

describe('PhraseListItem Component', () => {
  it('exports PhraseListItem component', async () => {
    const mod = await import('@/components/PhraseListItem');
    expect(mod.PhraseListItem).toBeDefined();
    expect(typeof mod.PhraseListItem).toBe('function');
  });

  it('exports phraseListItemStyles with design tokens', async () => {
    const { phraseListItemStyles } = await import('@/components/PhraseListItem');
    expect(phraseListItemStyles).toBeDefined();
    expect(phraseListItemStyles.container).toBeDefined();
    expect(phraseListItemStyles.originalText).toBeDefined();
    expect(phraseListItemStyles.targetText).toBeDefined();
  });

  it('original text uses primary color and body font', async () => {
    const { phraseListItemStyles } = await import('@/components/PhraseListItem');
    expect(phraseListItemStyles.originalText.color).toBe(colors.textPrimary);
    expect(phraseListItemStyles.originalText.fontFamily).toBe(fonts.body);
    expect(phraseListItemStyles.originalText.fontSize).toBe(fontSize.md);
  });

  it('target text uses target font and target color', async () => {
    const { phraseListItemStyles } = await import('@/components/PhraseListItem');
    expect(phraseListItemStyles.targetText.fontFamily).toBe(fonts.target);
    expect(phraseListItemStyles.targetText.color).toBe(colors.textTarget);
  });

  it('container uses correct vertical spacing', async () => {
    const { phraseListItemStyles } = await import('@/components/PhraseListItem');
    expect(phraseListItemStyles.container.paddingVertical).toBe(spacing.md);
  });
});
