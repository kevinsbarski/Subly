// src/services/ocrService.ts — ML Kit on-device text recognition
import TextRecognition from '@react-native-ml-kit/text-recognition';

interface TextBlock {
  text: string;
}

interface RecognitionResult {
  blocks: TextBlock[];
}

export interface ExtractTextResult {
  text: string | null;
  error?: string;
}

export async function extractText(imageUri: string): Promise<ExtractTextResult> {
  try {
    const result: RecognitionResult = await TextRecognition.recognize(imageUri);
    if (!result.blocks.length) return { text: null };
    return { text: result.blocks.map((b) => b.text).join('\n') };
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'OCR failed';
    console.error('OCR error:', msg);
    return { text: null, error: msg };
  }
}
