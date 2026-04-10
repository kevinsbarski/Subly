// src/services/enrichWord.ts — GPT-5.4 Nano word enrichment
// Reference: docs/plans/2026-04-07-subtitlevocab-design.md "GPT-5.4 Nano Integration"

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

function buildPrompt(word: string, subtitleText: string): string {
  return `For the English word "${word}" from this subtitle: "${subtitleText}"
Return JSON only:
{
  "word_he": "The single Hebrew word translation (e.g. for 'beautiful' return 'יפה')",
  "definition_en": "1-2 sentence definition in context. If slang, define the slang meaning.",
  "translation_he": "1-2 sentence Hebrew explanation of the meaning",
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
        messages: [{ role: 'user', content: buildPrompt(word, subtitleText) }],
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

  if (!parsed.definition_en || !parsed.translation_he) {
    throw new Error('GPT response missing required fields');
  }

  return {
    word_he: (parsed.word_he as string) ?? '',
    definition_en: parsed.definition_en as string,
    translation_he: parsed.translation_he as string,
    examples: (parsed.examples as string[]) ?? [],
    from_cache: false,
  };
}

export async function enrichWord(
  word: string,
  subtitleText: string,
): Promise<EnrichedWord> {
  // Check DB cache first — skip GPT if word already saved
  try {
    const db = await getDatabase();
    const cached = await db.getFirstAsync<Word>(
      'SELECT * FROM words WHERE word = ? COLLATE NOCASE',
      [word],
    );
    if (cached) {
      return {
        word_he: cached.word_he,
        definition_en: cached.definition_en,
        translation_he: cached.translation_he,
        examples: JSON.parse(cached.examples),
        from_cache: true,
      };
    }
  } catch {
    // DB unavailable — fall through to GPT
  }

  try {
    return await callGPT(word, subtitleText);
  } catch (error) {
    if (!isRetryable(error)) throw error;
    return await callGPT(word, subtitleText);
  }
}
