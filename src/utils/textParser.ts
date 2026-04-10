// src/utils/textParser.ts — Split OCR text into tappable words

export function splitIntoWords(text: string): string[] {
  if (!text.trim()) return [];
  return text.split(/\s+/).filter(Boolean);
}

export function cleanWord(displayWord: string): string {
  return displayWord.replace(/^[^a-zA-Z0-9]+/, '').replace(/[^a-zA-Z0-9]+$/, '');
}
