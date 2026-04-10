import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize, spacing, radii } from '@/constants/design';

describe('OCRResultScreen styles', () => {
  it('exports ocrResultStyles with correct design tokens', async () => {
    const mod = await import('@/screens/OCRResultScreenStyles');
    expect(mod.ocrResultStyles).toBeDefined();
    expect(mod.ocrResultStyles.header).toBeDefined();
    expect(mod.ocrResultStyles.textContainer).toBeDefined();
  });

  it('header title uses primary text color', async () => {
    const { ocrResultStyles } = await import('@/screens/OCRResultScreenStyles');
    expect(ocrResultStyles.headerTitle.color).toBe(colors.textPrimary);
    expect(ocrResultStyles.headerTitle.fontFamily).toBe(fonts.body);
  });

  it('text container uses glass background', async () => {
    const { ocrResultStyles } = await import('@/screens/OCRResultScreenStyles');
    expect(ocrResultStyles.textContainer.backgroundColor).toBe(colors.glassBg);
  });

  it('translate button area has proper spacing', async () => {
    const { ocrResultStyles } = await import('@/screens/OCRResultScreenStyles');
    expect(ocrResultStyles.actions.marginTop).toBe(spacing.md);
  });

  it('textContainer has overflow hidden for borderRadius clipping (FIX 2)', async () => {
    const { ocrResultStyles } = await import('@/screens/OCRResultScreenStyles');
    expect(ocrResultStyles.textContainer.borderRadius).toBe(radii.lg);
    expect(ocrResultStyles.textContainer.overflow).toBe('hidden');
  });
});
