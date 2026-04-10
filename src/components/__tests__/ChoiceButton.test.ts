import { describe, it, expect } from 'vitest';

describe('ChoiceButton component', () => {
  it('exports ChoiceButton component', async () => {
    const mod = await import('@/components/ChoiceButton');
    expect(mod.ChoiceButton).toBeDefined();
    expect(typeof mod.ChoiceButton).toBe('function');
  });

  it('exports choiceButtonStyles', async () => {
    const mod = await import('@/components/ChoiceButton');
    expect(mod.choiceButtonStyles).toBeDefined();
  });

  it('has base button style', async () => {
    const mod = await import('@/components/ChoiceButton');
    expect(mod.choiceButtonStyles.button).toBeDefined();
  });

  it('has correct state style with success color', async () => {
    const { colors } = await import('@/constants/design');
    const mod = await import('@/components/ChoiceButton');
    expect(mod.choiceButtonStyles.correct).toBeDefined();
    expect(mod.choiceButtonStyles.correct.borderColor).toBe(colors.success);
  });

  it('has wrong state style with error color', async () => {
    const { colors } = await import('@/constants/design');
    const mod = await import('@/components/ChoiceButton');
    expect(mod.choiceButtonStyles.wrong).toBeDefined();
    expect(mod.choiceButtonStyles.wrong.borderColor).toBe(colors.error);
  });

  it('has label style with RTL for Hebrew text', async () => {
    const mod = await import('@/components/ChoiceButton');
    expect(mod.choiceButtonStyles.label).toBeDefined();
    expect(mod.choiceButtonStyles.label.writingDirection).toBe('rtl');
  });

  it('uses design token fonts and colors', async () => {
    const { fonts, colors } = await import('@/constants/design');
    const mod = await import('@/components/ChoiceButton');
    expect(mod.choiceButtonStyles.label.fontFamily).toBe(fonts.hebrew);
    expect(mod.choiceButtonStyles.label.color).toBe(colors.textPrimary);
  });

  it('correct state uses successBgSubtle token instead of hardcoded rgba', async () => {
    const { colors } = await import('@/constants/design');
    const mod = await import('@/components/ChoiceButton');
    expect(mod.choiceButtonStyles.correct.backgroundColor).toBe(colors.successBgSubtle);
  });

  it('wrong state uses errorBgSubtle token instead of hardcoded rgba', async () => {
    const { colors } = await import('@/constants/design');
    const mod = await import('@/components/ChoiceButton');
    expect(mod.choiceButtonStyles.wrong.backgroundColor).toBe(colors.errorBgSubtle);
  });
});
