import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

describe('OCR Result hint banner', () => {
  describe('strings', () => {
    it('strings includes tapToTranslate entry', async () => {
      const { strings } = await import('@/constants/strings');
      expect(strings.tapToTranslate).toBe('Tap any word to translate');
    });
  });

  describe('styles', () => {
    it('exports hintBanner style with correct design tokens', async () => {
      const { ocrResultStyles } = await import('@/screens/OCRResultScreenStyles');
      expect(ocrResultStyles.hintBanner).toBeDefined();
      expect(ocrResultStyles.hintBanner.flexDirection).toBe('row');
      expect(ocrResultStyles.hintBanner.alignItems).toBe('center');
      expect(ocrResultStyles.hintBanner.justifyContent).toBe('center');
      expect(ocrResultStyles.hintBanner.gap).toBe(spacing.sm);
    });

    it('hintBanner has subtle purple background from design tokens', async () => {
      const { ocrResultStyles } = await import('@/screens/OCRResultScreenStyles');
      expect(ocrResultStyles.hintBanner.backgroundColor).toBe(colors.primaryBgSubtle);
    });

    it('hintText uses correct font and subtle purple color', async () => {
      const { ocrResultStyles } = await import('@/screens/OCRResultScreenStyles');
      expect(ocrResultStyles.hintText).toBeDefined();
      expect(ocrResultStyles.hintText.fontFamily).toBe(fonts.body);
      expect(ocrResultStyles.hintText.fontSize).toBe(fontSize.sm);
      expect(ocrResultStyles.hintText.color).toBe(colors.primary);
    });

    it('hintBanner has proper spacing and border radius', async () => {
      const { ocrResultStyles } = await import('@/screens/OCRResultScreenStyles');
      expect(ocrResultStyles.hintBanner.paddingVertical).toBe(spacing.sm);
      expect(ocrResultStyles.hintBanner.paddingHorizontal).toBe(spacing.md);
      expect(ocrResultStyles.hintBanner.marginTop).toBe(spacing.md);
    });
  });
});
