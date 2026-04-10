import { describe, it, expect } from 'vitest';
import { colors, radii, shadows } from '@/constants/design';

describe('GlassCard Component', () => {
  it('exports GlassCard component and GlassCardProps type', async () => {
    const mod = await import('@/components/GlassCard');
    expect(mod.GlassCard).toBeDefined();
    expect(typeof mod.GlassCard).toBe('function');
  });

  it('exports glassCardStyles with correct design token values', async () => {
    const mod = await import('@/components/GlassCard');
    const styles = mod.glassCardStyles;
    expect(styles).toBeDefined();
    expect(styles.card).toBeDefined();
    expect(styles.prominent).toBeDefined();
  });

  it('card style uses glass background from design tokens', async () => {
    const { glassCardStyles } = await import('@/components/GlassCard');
    const card = glassCardStyles.card;
    expect(card.backgroundColor).toBe(colors.glassBg);
    expect(card.borderColor).toBe(colors.glassBorder);
    expect(card.borderRadius).toBe(radii.lg);
    expect(card.overflow).toBe('hidden');
    expect(card.borderWidth).toBe(1);
  });

  it('card style uses boxShadow from design tokens', async () => {
    const { glassCardStyles } = await import('@/components/GlassCard');
    expect(glassCardStyles.card.boxShadow).toBe(shadows.card);
    expect(glassCardStyles.prominent.boxShadow).toBe(shadows.cardHeavy);
  });

  it('prominent variant uses heavier glass background', async () => {
    const { glassCardStyles } = await import('@/components/GlassCard');
    expect(glassCardStyles.prominent.backgroundColor).toBe(colors.glassBgHeavy);
    expect(glassCardStyles.prominent.borderRadius).toBe(radii.xl);
  });
});
