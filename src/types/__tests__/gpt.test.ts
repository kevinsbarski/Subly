import { describe, it, expect } from 'vitest';
import type {
  EnrichWordResponse,
  EnrichPhraseResponse,
  EnrichedWord,
} from '@/types/gpt';

describe('GPT Types', () => {
  it('EnrichWordResponse has definition, translation, examples', () => {
    const response: EnrichWordResponse = {
      word_target: 'omnipr\u00e9sent',
      definition: 'Present everywhere',
      translation: 'Pr\u00e9sent partout',
      examples: ['example 1', 'example 2', 'example 3'],
    };
    expect(response.examples).toHaveLength(3);
    expect(typeof response.definition).toBe('string');
  });

  it('EnrichPhraseResponse has translation and context note', () => {
    const response: EnrichPhraseResponse = {
      translation: 'Il pleut des cordes',
      context_note: 'Idiom meaning heavy rain',
    };
    expect(response.translation).toBeDefined();
    expect(response.context_note).toBeDefined();
  });

  it('EnrichedWord extends EnrichWordResponse with from_cache', () => {
    const enriched: EnrichedWord = {
      word_target: 'mot',
      definition: 'def',
      translation: 'trans',
      examples: [],
      from_cache: true,
    };
    expect(enriched.from_cache).toBe(true);
  });
});
