import { describe, it, expect } from 'vitest';
import { colors, radii, fontSize, fonts } from '@/constants/design';

describe('StatusBadge Component', () => {
  it('exports StatusBadge component', async () => {
    const mod = await import('@/components/StatusBadge');
    expect(mod.StatusBadge).toBeDefined();
    expect(typeof mod.StatusBadge).toBe('function');
  });

  it('exports STATUS_COLORS mapping with correct design tokens', async () => {
    const { STATUS_COLORS } = await import('@/components/StatusBadge');
    expect(STATUS_COLORS.new).toBe(colors.statusNew);
    expect(STATUS_COLORS.learning).toBe(colors.statusLearning);
    expect(STATUS_COLORS.mastered).toBe(colors.statusMastered);
  });

  it('exports badgeStyles with pill shape', async () => {
    const { badgeStyles } = await import('@/components/StatusBadge');
    expect(badgeStyles.badge.borderRadius).toBe(radii.pill);
    expect(badgeStyles.badge.overflow).toBe('hidden');
  });

  it('badge text uses correct font and size', async () => {
    const { badgeStyles } = await import('@/components/StatusBadge');
    expect(badgeStyles.text.fontSize).toBe(fontSize.xs);
    expect(badgeStyles.text.fontFamily).toBe(fonts.body);
  });

  it('badge text uses colors.white design token instead of hardcoded hex', async () => {
    const { badgeStyles } = await import('@/components/StatusBadge');
    const { colors } = await import('@/constants/design');
    expect(badgeStyles.text.color).toBe(colors.white);
  });
});
