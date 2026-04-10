import { describe, it, expect } from 'vitest';
import { colors, radii, fonts, fontSize, spacing } from '@/constants/design';

describe('ActionMenu Component', () => {
  it('exports ActionMenu component', async () => {
    const mod = await import('@/components/ActionMenu');
    expect(mod.ActionMenu).toBeDefined();
    expect(typeof mod.ActionMenu).toBe('function');
  });

  it('exports actionMenuStyles with design tokens', async () => {
    const { actionMenuStyles } = await import('@/components/ActionMenu');
    expect(actionMenuStyles).toBeDefined();
    expect(actionMenuStyles.actionButton).toBeDefined();
    expect(actionMenuStyles.actionText).toBeDefined();
    expect(actionMenuStyles.destructiveText).toBeDefined();
    expect(actionMenuStyles.separator).toBeDefined();
  });

  it('action button uses correct spacing and font', async () => {
    const { actionMenuStyles } = await import('@/components/ActionMenu');
    expect(actionMenuStyles.actionButton.paddingVertical).toBe(spacing.lg);
    expect(actionMenuStyles.actionText.fontFamily).toBe(fonts.body);
    expect(actionMenuStyles.actionText.fontSize).toBe(fontSize.md);
  });

  it('destructive text uses error color', async () => {
    const { actionMenuStyles } = await import('@/components/ActionMenu');
    expect(actionMenuStyles.destructiveText.color).toBe(colors.error);
  });

  it('separator uses design token color', async () => {
    const { actionMenuStyles } = await import('@/components/ActionMenu');
    expect(actionMenuStyles.separator.backgroundColor).toBe(colors.separator);
  });
});
