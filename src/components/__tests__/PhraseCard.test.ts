import { describe, it, expect } from 'vitest';
import { colors, fonts } from '@/constants/design';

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
    expect(phraseCardStyles.targetText).toBeDefined();
    expect(phraseCardStyles.contextNote).toBeDefined();
  });

  it('header uses primary accent color', async () => {
    const { phraseCardStyles } = await import('@/components/PhraseCard');
    expect(phraseCardStyles.header.color).toBe(colors.primary);
    expect(phraseCardStyles.header.fontFamily).toBe(fonts.body);
  });

  it('target text uses target font and target color', async () => {
    const { phraseCardStyles } = await import('@/components/PhraseCard');
    expect(phraseCardStyles.targetText.fontFamily).toBe(fonts.target);
    expect(phraseCardStyles.targetText.color).toBe(colors.textTarget);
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
