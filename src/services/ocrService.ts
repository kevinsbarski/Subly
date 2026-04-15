// src/services/ocrService.ts — Gemini 2.5 Flash subtitle text extraction

const API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
const TIMEOUT_MS = 20000;

export interface ExtractTextResult {
  text: string | null;
  error?: string;
}

function getApiKey(): string {
  const key = process.env.EXPO_PUBLIC_GOOGLE_AI_API_KEY ?? '';
  if (!key) {
    throw new Error('Missing EXPO_PUBLIC_GOOGLE_AI_API_KEY in .env');
  }
  return key;
}

export async function extractText(base64: string): Promise<ExtractTextResult> {
  try {
    const apiKey = getApiKey();

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

    let response: Response;
    try {
      response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          generationConfig: { temperature: 0, maxOutputTokens: 256 },
          contents: [{
            parts: [
              {
                inline_data: {
                  mime_type: 'image/jpeg',
                  data: base64,
                },
              },
              {
                text: 'Extract the subtitle text visible in this screenshot. Return ONLY the subtitle text, nothing else. If no subtitle text is visible, return exactly: NO_SUBTITLE',
              },
            ],
          }],
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const msg = errorData?.error?.message ?? `status ${response.status}`;
      throw new Error(`Gemini API error: ${msg}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error('Gemini response missing content');
    }

    const trimmed = text.trim();
    if (trimmed === 'NO_SUBTITLE' || !trimmed) {
      return { text: null };
    }

    return { text: trimmed };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'OCR failed';
    console.error('OCR error:', msg);
    return { text: null, error: msg };
  }
}
