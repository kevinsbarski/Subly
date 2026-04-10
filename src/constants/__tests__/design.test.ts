import { describe, it, expect } from 'vitest';
import { colors, spacing, radii, shadows, fonts, fontSize } from '@/constants/design';

describe('Design Tokens (Nebula Theme)', () => {
  it('exports Nebula background color', () => {
    expect(colors.background).toBe('#08060f');
  });

  it('exports orb colors for animated background', () => {
    expect(colors.orbPurple).toBe('#6d28d9');
    expect(colors.orbPink).toBe('#ec4899');
    expect(colors.orbBlue).toBe('#0ea5e9');
  });

  it('exports accent colors', () => {
    expect(colors.primary).toBe('#c084fc');
    expect(colors.secondary).toBe('#38bdf8');
    expect(colors.tertiary).toBe('#f472b6');
  });

  it('exports glass card values', () => {
    expect(colors.glassBg).toBe('rgba(255,255,255,0.08)');
    expect(colors.glassBorder).toBe('rgba(255,255,255,0.12)');
  });

  it('exports status colors', () => {
    expect(colors.statusNew).toBe('#f472b6');
    expect(colors.statusLearning).toBe('#38bdf8');
    expect(colors.statusMastered).toBe('#4ade80');
  });

  it('exports text colors', () => {
    expect(colors.textPrimary).toBe('rgba(255,255,255,0.85)');
    expect(colors.textSecondary).toBe('rgba(255,255,255,0.6)');
    expect(colors.textMuted).toBe('rgba(255,255,255,0.3)');
    expect(colors.textHebrew).toBe('#c084fc');
    expect(colors.textLabel).toBe('rgba(192,132,252,0.5)');
  });

  it('exports spacing scale', () => {
    expect(spacing.xs).toBe(4);
    expect(spacing.sm).toBe(8);
    expect(spacing.md).toBe(12);
    expect(spacing.lg).toBe(16);
    expect(spacing.xl).toBe(20);
    expect(spacing.xxl).toBe(24);
    expect(spacing.xxxl).toBe(32);
  });

  it('exports integer-only radii (Android safety)', () => {
    Object.values(radii).forEach((value) => {
      expect(Number.isInteger(value)).toBe(true);
    });
    expect(radii.sm).toBe(8);
    expect(radii.md).toBe(12);
    expect(radii.lg).toBe(16);
    expect(radii.pill).toBe(100);
  });

  it('exports boxShadow strings for New Architecture', () => {
    expect(shadows.card).toContain('rgba');
    expect(shadows.button).toContain('rgba');
  });

  it('exports font family names', () => {
    expect(fonts.body).toBe('Exo2');
    expect(fonts.hebrew).toBe('NotoSansHebrew');
  });

  it('exports font size scale', () => {
    expect(fontSize.sm).toBe(13);
    expect(fontSize.md).toBe(15);
    expect(fontSize.hero).toBe(36);
  });
});
