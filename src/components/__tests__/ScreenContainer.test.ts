import { describe, it, expect } from 'vitest';
import { spacing } from '@/constants/design';

describe('ScreenContainer Component', () => {
  it('exports ScreenContainer component', async () => {
    const mod = await import('@/components/ScreenContainer');
    expect(mod.ScreenContainer).toBeDefined();
    expect(typeof mod.ScreenContainer).toBe('function');
  });

  it('exports screenStyles with correct padding from design tokens', async () => {
    const { screenStyles } = await import('@/components/ScreenContainer');
    expect(screenStyles.container.flex).toBe(1);
    expect(screenStyles.container.paddingHorizontal).toBe(spacing.lg);
  });

  it('container has transparent background (NebulaBackground shows through)', async () => {
    const { screenStyles } = await import('@/components/ScreenContainer');
    expect(screenStyles.container.backgroundColor).toBe('transparent');
  });
});
