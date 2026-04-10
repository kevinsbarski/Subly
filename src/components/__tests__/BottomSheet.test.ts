import { describe, it, expect } from 'vitest';
import { colors, radii, shadows, spacing } from '@/constants/design';

describe('BottomSheet Component', () => {
  it('exports BottomSheet component', async () => {
    const mod = await import('@/components/BottomSheet');
    expect(mod.BottomSheet).toBeDefined();
    expect(typeof mod.BottomSheet).toBe('function');
  });

  it('exports bottomSheetStyles with correct design tokens', async () => {
    const { bottomSheetStyles } = await import('@/components/BottomSheet');
    expect(bottomSheetStyles).toBeDefined();
    expect(bottomSheetStyles.overlay).toBeDefined();
    expect(bottomSheetStyles.sheet).toBeDefined();
    expect(bottomSheetStyles.handle).toBeDefined();
  });

  it('overlay uses semi-transparent black background', async () => {
    const { bottomSheetStyles } = await import('@/components/BottomSheet');
    expect(bottomSheetStyles.overlay.backgroundColor).toBe('rgba(0,0,0,0.8)');
  });

  it('sheet uses glass background and rounded top corners', async () => {
    const { bottomSheetStyles } = await import('@/components/BottomSheet');
    expect(bottomSheetStyles.sheet.backgroundColor).toBe(colors.glassBgHeavy);
    expect(bottomSheetStyles.sheet.borderTopLeftRadius).toBe(radii.sheet);
    expect(bottomSheetStyles.sheet.borderTopRightRadius).toBe(radii.sheet);
    expect(bottomSheetStyles.sheet.boxShadow).toBe(shadows.sheet);
  });

  it('handle uses muted color indicator', async () => {
    const { bottomSheetStyles } = await import('@/components/BottomSheet');
    expect(bottomSheetStyles.handle.backgroundColor).toBe(colors.textMuted);
    expect(bottomSheetStyles.handle.borderRadius).toBe(2);
  });

  it('sheet has overflow hidden for borderRadius clipping (FIX 2)', async () => {
    const { bottomSheetStyles } = await import('@/components/BottomSheet');
    expect(bottomSheetStyles.sheet.overflow).toBe('hidden');
  });
});
