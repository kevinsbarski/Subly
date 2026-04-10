import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

describe('TappableText Component', () => {
  it('exports TappableText component', async () => {
    const mod = await import('@/components/TappableText');
    expect(mod.TappableText).toBeDefined();
    expect(typeof mod.TappableText).toBe('function');
  });

  it('exports tappableTextStyles with correct tokens', async () => {
    const { tappableTextStyles } = await import('@/components/TappableText');
    expect(tappableTextStyles).toBeDefined();
    expect(tappableTextStyles.container).toBeDefined();
    expect(tappableTextStyles.word).toBeDefined();
    expect(tappableTextStyles.activeWord).toBeDefined();
  });

  it('word style uses design tokens', async () => {
    const { tappableTextStyles } = await import('@/components/TappableText');
    expect(tappableTextStyles.word.fontFamily).toBe(fonts.body);
    expect(tappableTextStyles.word.fontSize).toBe(fontSize.lg);
    expect(tappableTextStyles.word.color).toBe(colors.textPrimary);
  });

  it('active word uses primary accent color', async () => {
    const { tappableTextStyles } = await import('@/components/TappableText');
    expect(tappableTextStyles.activeWord.color).toBe(colors.primary);
  });

  it('saved word style uses secondary accent with underline', async () => {
    const { tappableTextStyles } = await import('@/components/TappableText');
    expect(tappableTextStyles.savedWord.color).toBe(colors.secondary);
    expect(tappableTextStyles.savedWord.textDecorationLine).toBe('underline');
  });
});
