// src/utils/textParser.ts — Split OCR text into tappable words

const CJK_REGEX = /[\u3000-\u9fff\uac00-\ud7af]/;

export function splitIntoWords(text: string): string[] {
  if (!text.trim()) return [];
  // CJK text has no spaces — split per character
  if (CJK_REGEX.test(text)) {
    return text.split('').filter((ch) => ch.trim().length > 0);
  }
  return text.split(/\s+/).filter(Boolean);
}

export function cleanWord(displayWord: string): string {
  return displayWord
    .replace(/^[\p{P}\p{S}\p{Z}]+/u, '')
    .replace(/[\p{P}\p{S}\p{Z}]+$/u, '');
}
