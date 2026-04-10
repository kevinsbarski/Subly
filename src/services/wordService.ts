// src/services/wordService.ts — Word CRUD operations
import { getDatabase } from '@/db/database';
import { generateId } from '@/db/generateId';
import type { Word, WordStatus } from '@/types/database';

export async function saveWord(
  word: string,
  definitionEn: string,
  translationHe: string,
  examples: string[],
  screenshotId?: string,
  wordHe?: string,
): Promise<Word> {
  const db = await getDatabase();

  // Handle UNIQUE constraint — return existing if duplicate
  const existing = await db.getFirstAsync<Word>(
    'SELECT * FROM words WHERE word = ? COLLATE NOCASE',
    [word],
  );
  if (existing) return existing;

  const id = generateId();
  await db.runAsync(
    `INSERT INTO words (id, screenshot_id, word, word_he, definition_en, translation_he, examples)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, screenshotId ?? null, word, wordHe ?? '', definitionEn, translationHe, JSON.stringify(examples)],
  );

  const saved = await db.getFirstAsync<Word>('SELECT * FROM words WHERE id = ?', [id]);
  return saved!;
}

export async function getWords(): Promise<Word[]> {
  const db = await getDatabase();
  return db.getAllAsync<Word>('SELECT * FROM words ORDER BY created_at DESC');
}

export async function getWordById(id: string): Promise<Word | null> {
  const db = await getDatabase();
  return db.getFirstAsync<Word>('SELECT * FROM words WHERE id = ?', [id]);
}

export async function updateWordStatus(id: string, status: WordStatus): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('UPDATE words SET status = ? WHERE id = ?', [status, id]);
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

export async function getWordStatusCounts(): Promise<{ saved: number; mastered: number; learning: number }> {
  const db = await getDatabase();
  const total = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM words');
  const mastered = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM words WHERE status = 'mastered'",
  );
  const learning = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM words WHERE status = 'learning'",
  );
  return {
    saved: total?.count ?? 0,
    mastered: mastered?.count ?? 0,
    learning: learning?.count ?? 0,
  };
}
