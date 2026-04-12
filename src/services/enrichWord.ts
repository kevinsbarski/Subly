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
): string {
  return `For the ${sourceLangName} word "${word}" from this subtitle: "${subtitleText}"
Return JSON only:
{
  "word_target": "The single ${targetLangName} word translation",
  "definition": "1-2 sentence definition in ${sourceLangName}",
  "translation": "1-2 sentence ${targetLangName} explanation",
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
          { role: 'user', content: buildPrompt(word, subtitleText, sourceLangName, targetLangName) },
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
  // Check DB cache first — scope to language pair
  try {
    const db = await getDatabase();
    const cached = await db.getFirstAsync<Word>(
      'SELECT * FROM words WHERE word = ? COLLATE NOCASE AND source_lang = ? AND target_lang = ?',
      [word, sourceLang, targetLang],
    );
    if (cached) {
      return {
        word_target: cached.word_target,
        definition: cached.definition,
        translation: cached.translation,
        examples: JSON.parse(cached.examples),
        from_cache: true,
      };
    }
  } catch {
    // DB unavailable — fall through to GPT
  }

  try {
    return await callGPT(word, subtitleText, sourceLangName, targetLangName);
  } catch (error) {
    if (!isRetryable(error)) throw error;
    return await callGPT(word, subtitleText, sourceLangName, targetLangName);
  }
}
