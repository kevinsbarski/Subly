// src/types/gpt.ts — GPT API response types

export interface EnrichWordResponse {
  word_he: string;
  definition_en: string;
  translation_he: string;
  examples: string[];
}

export interface EnrichPhraseResponse {
  translation_he: string;
  context_note: string;
}

export interface EnrichedWord extends EnrichWordResponse {
  from_cache: boolean;
}
