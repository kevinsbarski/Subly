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
    expect(phraseListItemStyles.hebrewText).toBeDefined();
  });

  it('original text uses primary color and body font', async () => {
    const { phraseListItemStyles } = await import('@/components/PhraseListItem');
    expect(phraseListItemStyles.originalText.color).toBe(colors.textPrimary);
    expect(phraseListItemStyles.originalText.fontFamily).toBe(fonts.body);
    expect(phraseListItemStyles.originalText.fontSize).toBe(fontSize.md);
  });

  it('hebrew text uses RTL writing direction and hebrew font', async () => {
    const { phraseListItemStyles } = await import('@/components/PhraseListItem');
    expect(phraseListItemStyles.hebrewText.writingDirection).toBe('rtl');
    expect(phraseListItemStyles.hebrewText.fontFamily).toBe(fonts.hebrew);
    expect(phraseListItemStyles.hebrewText.color).toBe(colors.textHebrew);
  });

  it('container uses correct vertical spacing', async () => {
    const { phraseListItemStyles } = await import('@/components/PhraseListItem');
    expect(phraseListItemStyles.container.paddingVertical).toBe(spacing.md);
  });
});
