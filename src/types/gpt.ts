// src/types/gpt.ts — GPT API response types

export interface EnrichWordResponse {
  detected_language?: string;
  word_target: string;
  definition: string;
  translation: string;
  examples: string[];
}

export interface EnrichPhraseResponse {
  translation: string;
  context_note: string;
}

export interface EnrichedWord extends EnrichWordResponse {
  from_cache: boolean;
}
