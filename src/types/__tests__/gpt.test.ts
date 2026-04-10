import { describe, it, expect } from 'vitest';
import type {
  EnrichWordResponse,
  EnrichPhraseResponse,
  EnrichedWord,
} from '@/types/gpt';

describe('GPT Types', () => {
  it('EnrichWordResponse has definition, translation, examples', () => {
    const response: EnrichWordResponse = {
      word_he: 'נפוץ',
      definition_en: 'Present everywhere',
      translation_he: 'נפוץ',
      examples: ['example 1', 'example 2', 'example 3'],
    };
    expect(response.examples).toHaveLength(3);
    expect(typeof response.definition_en).toBe('string');
  });

  it('EnrichPhraseResponse has translation and context note', () => {
    const response: EnrichPhraseResponse = {
      translation_he: 'יורד גשם חזק',
      context_note: 'Idiom meaning heavy rain',
    };
    expect(response.translation_he).toBeDefined();
    expect(response.context_note).toBeDefined();
  });

  it('EnrichedWord extends EnrichWordResponse with from_cache', () => {
    const enriched: EnrichedWord = {
      word_he: 'מילה',
      definition_en: 'def',
      translation_he: 'trans',
      examples: [],
      from_cache: true,
    };
    expect(enriched.from_cache).toBe(true);
  });
});
