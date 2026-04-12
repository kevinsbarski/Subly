import { describe, it, expect } from 'vitest';
import { colors, radii, fontSize, fonts, spacing } from '@/constants/design';

describe('LanguageTile component', () => {
  it('exports LanguageTile component', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.LanguageTile).toBeDefined();
    expect(typeof mod.LanguageTile).toBe('function');
  });

  it('exports tileStyles', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles).toBeDefined();
  });

  it('tile has glass background and border from design tokens', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles.tile.backgroundColor).toBe('rgba(255,255,255,0.04)');
    expect(mod.tileStyles.tile.borderColor).toBe('rgba(255,255,255,0.08)');
    expect(mod.tileStyles.tile.borderWidth).toBe(1);
  });

  it('tile has 12px border radius', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles.tile.borderRadius).toBe(radii.md);
  });

  it('flag text is 22px', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles.flag.fontSize).toBe(22);
  });

  it('name uses 13px bold body font', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles.name.fontSize).toBe(fontSize.sm);
    expect(mod.tileStyles.name.fontWeight).toBe('600');
    expect(mod.tileStyles.name.fontFamily).toBe(fonts.body);
  });

  it('nativeName uses 11px gray text', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles.nativeName.fontSize).toBe(fontSize.xs);
    expect(mod.tileStyles.nativeName.color).toBe(colors.textSecondary);
  });

  it('selected tile uses primary border and primaryBgSubtle background', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles.selected.borderColor).toBe(colors.primary);
    expect(mod.tileStyles.selected.backgroundColor).toBe(colors.primaryBgSubtle);
  });

  it('auto badge uses 9px purple text with primaryBgSubtle background', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles.autoBadge.fontSize).toBe(9);
    expect(mod.tileStyles.autoBadge.color).toBe(colors.primary);
    expect(mod.tileStyles.autoBadge.backgroundColor).toBe(colors.primaryBgSubtle);
  });

  it('tile has overflow hidden for Android border safety', async () => {
    const mod = await import('@/components/LanguageTile');
    expect(mod.tileStyles.tile.overflow).toBe('hidden');
  });
});
