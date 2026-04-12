// src/services/languageStorage.ts — Language pair persistence via settings table
import { getDatabase } from '@/db/database';

interface LanguagePair {
  sourceLang: string;
  targetLang: string;
}

const DEFAULT_PAIR: LanguagePair = { sourceLang: 'en', targetLang: 'he' };

export async function loadLanguagePair(): Promise<LanguagePair> {
  try {
    const db = await getDatabase();
    const source = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM settings WHERE key = 'source_lang'",
    );
    const target = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM settings WHERE key = 'target_lang'",
    );
    if (source?.value && target?.value) {
      return { sourceLang: source.value, targetLang: target.value };
    }
    return DEFAULT_PAIR;
  } catch {
    return DEFAULT_PAIR;
  }
}

export async function saveLanguagePair(
  sourceLang: string,
  targetLang: string,
): Promise<void> {
  try {
    const db = await getDatabase();
    await db.runAsync(
      "INSERT OR REPLACE INTO settings (key, value) VALUES ('source_lang', ?)",
      [sourceLang],
    );
    await db.runAsync(
      "INSERT OR REPLACE INTO settings (key, value) VALUES ('target_lang', ?)",
      [targetLang],
    );
  } catch (e) {
    console.error('Failed to save language pair', e);
    throw new Error('Failed to save language pair');
  }
}

export async function isOnboardingComplete(): Promise<boolean> {
  try {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM settings WHERE key = 'onboarding_complete'",
    );
    return row?.value === 'true';
  } catch {
    return false;
  }
}

export async function markOnboardingComplete(): Promise<void> {
  try {
    const db = await getDatabase();
    await db.runAsync(
      "INSERT OR REPLACE INTO settings (key, value) VALUES ('onboarding_complete', 'true')",
    );
  } catch (e) {
    console.error('Failed to mark onboarding complete', e);
    throw new Error('Failed to mark onboarding complete');
  }
}
