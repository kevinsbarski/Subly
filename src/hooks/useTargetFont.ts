// src/hooks/useTargetFont.ts — Load target language font dynamically
// For now, this is a structural hook. Bundled fonts are loaded in useLoadFonts.
// CJK lazy-load from CDN will be added in a future iteration.
import { useLanguage } from '@/hooks/useLanguage';

const BUNDLED_FONTS = new Set([
  'Exo2',
  'NotoSansHebrew',
  'NotoSansArabic',
  'NotoSansThai',
]);

export function useTargetFont(): { fontFamily: string; isLoaded: boolean } {
  const { targetConfig } = useLanguage();
  const fontFamily = targetConfig.fontFamily;
  const isLoaded = BUNDLED_FONTS.has(fontFamily);

  // CJK fonts (NotoSansJP, NotoSansKR, NotoSansSC) would be lazy-loaded here
  // For now, they fall back to system font if not bundled
  return { fontFamily, isLoaded };
}
