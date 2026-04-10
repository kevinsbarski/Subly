import { describe, it, expect } from 'vitest';
import { colors, radii, shadows, fonts, fontSize } from '@/constants/design';

describe('Button Component', () => {
  it('exports Button component', async () => {
    const mod = await import('@/components/Button');
    expect(mod.Button).toBeDefined();
    expect(typeof mod.Button).toBe('function');
  });

  it('exports buttonStyles with design token values', async () => {
    const { buttonStyles } = await import('@/components/Button');
    expect(buttonStyles).toBeDefined();
    expect(buttonStyles.base).toBeDefined();
    expect(buttonStyles.primary).toBeDefined();
    expect(buttonStyles.secondary).toBeDefined();
  });

  it('base style uses correct border radius', async () => {
    const { buttonStyles } = await import('@/components/Button');
    expect(buttonStyles.base.borderRadius).toBe(radii.md);
  });

  it('primary style uses design token colors and shadow', async () => {
    const { buttonStyles } = await import('@/components/Button');
    expect(buttonStyles.primary.backgroundColor).toBe(colors.buttonPrimary);
    expect(buttonStyles.primary.boxShadow).toBe(shadows.button);
  });

  it('secondary style uses transparent background with border', async () => {
    const { buttonStyles } = await import('@/components/Button');
    expect(buttonStyles.secondary.backgroundColor).toBe('transparent');
    expect(buttonStyles.secondary.borderColor).toBe(colors.buttonSecondaryBorder);
    expect(buttonStyles.secondary.borderWidth).toBe(1.5);
  });

  it('label style uses body font', async () => {
    const { buttonStyles } = await import('@/components/Button');
    expect(buttonStyles.label.fontFamily).toBe(fonts.body);
    expect(buttonStyles.label.fontSize).toBe(fontSize.md);
  });

  it('pressed style reduces opacity', async () => {
    const { buttonStyles } = await import('@/components/Button');
    expect(buttonStyles.pressed.opacity).toBe(0.75);
  });

  it('disabled style reduces opacity further', async () => {
    const { buttonStyles } = await import('@/components/Button');
    expect(buttonStyles.disabled.opacity).toBeLessThan(0.75);
  });

  it('labelPrimary uses colors.white design token instead of hardcoded hex', async () => {
    const { buttonStyles } = await import('@/components/Button');
    const { colors } = await import('@/constants/design');
    expect(buttonStyles.labelPrimary.color).toBe(colors.white);
  });
});
