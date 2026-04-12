// src/services/enrichPhrase.ts — GPT-5.4 Nano phrase translation

import type { EnrichPhraseResponse } from '@/types/gpt';

const API_URL = 'https://api.openai.com/v1/chat/completions';
const MAX_PHRASE_LENGTH = 500;

// Status codes that should NOT be retried (client errors)
const NO_RETRY_STATUSES = new Set([400, 401, 403, 404]);

function getApiKey(): string {
  const key = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';
  if (!key) {
    throw new Error('Missing EXPO_PUBLIC_OPENAI_API_KEY in .env');
  }
  return key;
}

function buildPrompt(phraseText: string, targetLangName: string): string {
  const trimmed = phraseText.slice(0, MAX_PHRASE_LENGTH);
  return `Translate this subtitle sentence to ${targetLangName} and explain its meaning:
"${trimmed}"

Return JSON only:
{
  "translation": "Full ${targetLangName} translation of the sentence",
  "context_note": "1-2 sentence explanation of what this phrase means or its emotional tone"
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
  phraseText: string,
  targetLangName: string,
): Promise<EnrichPhraseResponse> {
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
        messages: [{ role: 'user', content: buildPrompt(phraseText, targetLangName) }],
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

  if (!parsed.translation || !parsed.context_note) {
    throw new Error('GPT response missing required fields');
  }

  return {
    translation: parsed.translation as string,
    context_note: parsed.context_note as string,
  };
}

export async function enrichPhrase(
  phraseText: string,
  targetLangName = 'Hebrew',
): Promise<EnrichPhraseResponse> {
  try {
    return await callGPT(phraseText, targetLangName);
  } catch (error) {
    if (!isRetryable(error)) throw error;
    return await callGPT(phraseText, targetLangName);
  }
}
