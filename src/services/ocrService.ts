// src/services/ocrService.ts — OpenAI Vision API subtitle text extraction

const API_URL = 'https://api.openai.com/v1/chat/completions';
const OCR_MODEL = 'gpt-4.1-nano';
const TIMEOUT_MS = 20000;

export interface ExtractTextResult {
  text: string | null;
  error?: string;
}

function getApiKey(): string {
  const key = process.env.EXPO_PUBLIC_OPENAI_API_KEY ?? '';
  if (!key) {
    throw new Error('Missing EXPO_PUBLIC_OPENAI_API_KEY in .env');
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
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: OCR_MODEL,
          temperature: 0,
          max_tokens: 300,
          messages: [{
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Extract the subtitle text visible in this screenshot. Return JSON only: { "subtitleText": "the extracted text" }. If no subtitle text is visible, return { "subtitleText": null }.',
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64}`,
                  detail: 'low',
                },
              },
            ],
          }],
          response_format: { type: 'json_object' },
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      throw new Error(`Vision API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('Vision API response missing content');
    }

    const parsed = JSON.parse(content);
    const subtitleText = parsed.subtitleText;

    if (!subtitleText || typeof subtitleText !== 'string') {
      return { text: null };
    }

    return { text: subtitleText.trim() };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'OCR failed';
    console.error('OCR error:', msg);
    return { text: null, error: msg };
  }
}
