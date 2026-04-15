// src/services/enrichWord.ts — Word enrichment with DB cache + GPT fallback

import type { EnrichedWord } from '@/types/gpt';
import type { Word } from '@/types/database';
import { getDatabase } from '@/db/database';
import { callGPT, isRetryable } from '@/services/enrichWordGPT';

export async function enrichWord(
  word: string,
  subtitleText: string,
  sourceLang = 'en',
  targetLang = 'he',
  sourceLangName = 'English',
  targetLangName = 'Hebrew',
): Promise<EnrichedWord> {
  // Check DB cache — try both directions (word could be source or target language)
  try {
    const db = await getDatabase();
    const forward = await db.getFirstAsync<Word>(
      'SELECT * FROM words WHERE word = ? COLLATE NOCASE AND source_lang = ? AND target_lang = ?',
      [word, sourceLang, targetLang],
    );
    if (forward) {
      return {
        detected_language: sourceLang,
        word_target: forward.word_target,
        definition: forward.definition,
        translation: forward.translation,
        examples: JSON.parse(forward.examples),
        from_cache: true,
      };
    }
    const reverse = await db.getFirstAsync<Word>(
      'SELECT * FROM words WHERE word_target = ? COLLATE NOCASE AND source_lang = ? AND target_lang = ?',
      [word, sourceLang, targetLang],
    );
    if (reverse) {
      return {
        detected_language: targetLang,
        word_target: reverse.word,
        definition: reverse.definition,
        translation: reverse.translation,
        examples: JSON.parse(reverse.examples),
        from_cache: true,
      };
    }
  } catch (e) {
    console.error('DB cache lookup failed:', e instanceof Error ? e.message : e);
  }

  try {
    return await callGPT(word, subtitleText, sourceLangName, targetLangName, sourceLang, targetLang);
  } catch (error) {
    if (!isRetryable(error)) throw error;
    return await callGPT(word, subtitleText, sourceLangName, targetLangName, sourceLang, targetLang);
  }
}
