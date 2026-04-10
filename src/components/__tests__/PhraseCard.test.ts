import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize } from '@/constants/design';

describe('PhraseCard Component', () => {
  it('exports PhraseCard component', async () => {
    const mod = await import('@/components/PhraseCard');
    expect(mod.PhraseCard).toBeDefined();
    expect(typeof mod.PhraseCard).toBe('function');
  });

  it('exports phraseCardStyles with design token values', async () => {
    const { phraseCardStyles } = await import('@/components/PhraseCard');
    expect(phraseCardStyles).toBeDefined();
    expect(phraseCardStyles.header).toBeDefined();
    expect(phraseCardStyles.originalText).toBeDefined();
    expect(phraseCardStyles.hebrewText).toBeDefined();
    expect(phraseCardStyles.contextNote).toBeDefined();
  });

  it('header uses primary accent color', async () => {
    const { phraseCardStyles } = await import('@/components/PhraseCard');
    expect(phraseCardStyles.header.color).toBe(colors.primary);
    expect(phraseCardStyles.header.fontFamily).toBe(fonts.body);
  });

  it('hebrew text uses hebrew font', async () => {
    const { phraseCardStyles } = await import('@/components/PhraseCard');
    expect(phraseCardStyles.hebrewText.fontFamily).toBe(fonts.hebrew);
    expect(phraseCardStyles.hebrewText.color).toBe(colors.textHebrew);
  });

  it('hebrew text has writingDirection rtl', async () => {
    const { phraseCardStyles } = await import('@/components/PhraseCard');
    expect(phraseCardStyles.hebrewText.writingDirection).toBe('rtl');
  });

  it('context note uses muted text color and italic', async () => {
    const { phraseCardStyles } = await import('@/components/PhraseCard');
    expect(phraseCardStyles.contextNote.color).toBe(colors.textMuted);
    expect(phraseCardStyles.contextNote.fontStyle).toBe('italic');
  });

  it('separator uses separator color from design tokens', async () => {
    const { phraseCardStyles } = await import('@/components/PhraseCard');
    expect(phraseCardStyles.separator.backgroundColor).toBe(colors.separator);
  });
});
