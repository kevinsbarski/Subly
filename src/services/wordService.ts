// src/services/wordService.ts — Word CRUD operations
import { getDatabase } from '@/db/database';
import { generateId } from '@/db/generateId';
import type { Word } from '@/types/database';

export async function saveWord(
  word: string,
  definition: string,
  translation: string,
  examples: string[],
  screenshotId?: string,
  wordTarget?: string,
  sourceLang = 'en',
  targetLang = 'he',
): Promise<Word> {
  const db = await getDatabase();

  // Handle UNIQUE constraint — dedup scoped to language pair
  const existing = await db.getFirstAsync<Word>(
    'SELECT * FROM words WHERE word = ? COLLATE NOCASE AND source_lang = ? AND target_lang = ?',
    [word, sourceLang, targetLang],
  );
  if (existing) return existing;

  const id = generateId();
  await db.runAsync(
    `INSERT INTO words (id, screenshot_id, word, word_target, definition, translation, examples, source_lang, target_lang)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, screenshotId ?? null, word, wordTarget ?? '', definition, translation, JSON.stringify(examples), sourceLang, targetLang],
  );

  const saved = await db.getFirstAsync<Word>('SELECT * FROM words WHERE id = ?', [id]);
  return saved!;
}

export async function getWords(
  sourceLang?: string,
  targetLang?: string,
): Promise<Word[]> {
  const db = await getDatabase();
  if (sourceLang && targetLang) {
    return db.getAllAsync<Word>(
      `SELECT * FROM words WHERE
       (source_lang = ? AND target_lang = ?) OR (source_lang = ? AND target_lang = ?)
       ORDER BY created_at DESC`,
      [sourceLang, targetLang, targetLang, sourceLang],
    );
  }
  return db.getAllAsync<Word>('SELECT * FROM words ORDER BY created_at DESC');
}

export async function getWordById(id: string): Promise<Word | null> {
  const db = await getDatabase();
  return db.getFirstAsync<Word>('SELECT * FROM words WHERE id = ?', [id]);
}

export async function deleteWord(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM quiz_results WHERE word_id = ?', [id]);
  await db.runAsync('DELETE FROM words WHERE id = ?', [id]);
}

export async function getWordCount(): Promise<number> {
  const db = await getDatabase();
  const row = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM words');
  return row?.count ?? 0;
}

export interface EligiblePair {
  source_lang: string;
  target_lang: string;
  count: number;
}

export async function getQuizEligiblePairs(): Promise<EligiblePair[]> {
  const db = await getDatabase();
  return db.getAllAsync<EligiblePair>(
    `SELECT source_lang, target_lang, COUNT(*) as count
     FROM words
     GROUP BY source_lang, target_lang HAVING count >= 4`,
    [],
  );
}

