// src/services/enrichWord.ts — GPT-5.4 Nano word enrichment

import type { EnrichedWord } from '@/types/gpt';
import type { Word } from '@/types/database';
import { getDatabase } from '@/db/database';

const API_URL = 'https://api.openai.com/v1/chat/completions';

// Status codes that should NOT be retried (client errors)
const NO_RETRY_STATUSES = new Set([400, 401, 403, 404]);

function getApiKey(): string {
  const key = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';
  if (!key) {
    throw new Error('Missing EXPO_PUBLIC_OPENAI_API_KEY in .env');
  }
  return key;
}

function buildPrompt(
  word: string,
  subtitleText: string,
  sourceLangName: string,
  targetLangName: string,
  sourceLangCode: string,
  targetLangCode: string,
): string {
  const context = subtitleText ? `\nContext subtitle: "${subtitleText}"` : '';
  return `The user's language pair is ${sourceLangName} <-> ${targetLangName}.
The word is: "${word}"${context}

Detect which language the word is in. If it's ${sourceLangName}, translate to ${targetLangName}. If it's ${targetLangName}, translate to ${sourceLangName}.

Return JSON only:
{
  "detected_language": "${sourceLangCode}" or "${targetLangCode}",
  "word_target": "The single-word translation in the OTHER language",
  "definition": "1-2 sentence definition in ${sourceLangName}",
  "translation": "1-2 sentence explanation in ${targetLangName}",
  "examples": ["example 1", "example 2", "example 3"]
}`;
}

function isRetryable(error: unknown): boolean {
  if (error instanceof Error && error.message.startsWith('GPT API error:')) {
    const status = parseInt(error.message.split(': ')[1], 10);
    return !NO_RETRY_STATUSES.has(status);
  }
  return true; // Network errors are retryable
}

async function callGPT(
  word: string,
  subtitleText: string,
  sourceLangName: string,
  targetLangName: string,
  sourceLangCode: string,
  targetLangCode: string,
): Promise<EnrichedWord> {
  const apiKey = getApiKey();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  let response: Response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-5.4-nano',
        temperature: 0,
        messages: [
          { role: 'user', content: buildPrompt(word, subtitleText, sourceLangName, targetLangName, sourceLangCode, targetLangCode) },
        ],
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error('GPT API error: ' + response.status);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error('GPT response missing content');
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Failed to parse GPT response as JSON');
  }

  if (!parsed.definition || !parsed.translation) {
    throw new Error('GPT response missing required fields');
  }

  return {
    detected_language: (parsed.detected_language as string) ?? undefined,
    word_target: (parsed.word_target as string) ?? '',
    definition: parsed.definition as string,
    translation: parsed.translation as string,
    examples: (parsed.examples as string[]) ?? [],
    from_cache: false,
  };
}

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
  } catch {
    // DB unavailable — fall through to GPT
  }

  try {
    return await callGPT(word, subtitleText, sourceLangName, targetLangName, sourceLang, targetLang);
  } catch (error) {
    if (!isRetryable(error)) throw error;
    return await callGPT(word, subtitleText, sourceLangName, targetLangName, sourceLang, targetLang);
  }
}
