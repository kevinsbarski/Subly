// src/services/phraseService.ts — Phrase CRUD operations
import { getDatabase } from '@/db/database';
import { generateId } from '@/db/generateId';
import type { Phrase } from '@/types/database';

export async function savePhrase(
  originalText: string,
  translationHe: string,
  contextNote: string | null,
  screenshotId?: string,
): Promise<Phrase> {
  const db = await getDatabase();
  const id = generateId();

  await db.runAsync(
    `INSERT INTO phrases (id, screenshot_id, original_text, translation_he, context_note)
     VALUES (?, ?, ?, ?, ?)`,
    [id, screenshotId ?? null, originalText, translationHe, contextNote],
  );

  const saved = await db.getFirstAsync<Phrase>(
    'SELECT * FROM phrases WHERE id = ?',
    [id],
  );
  return saved!;
}

export async function getPhrases(): Promise<Phrase[]> {
  const db = await getDatabase();
  return db.getAllAsync<Phrase>(
    'SELECT * FROM phrases ORDER BY created_at DESC',
  );
}

export async function deletePhrase(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM phrases WHERE id = ?', [id]);
}
