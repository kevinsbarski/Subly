// src/services/phraseService.ts — Phrase CRUD operations
import { getDatabase } from '@/db/database';
import { generateId } from '@/db/generateId';
import type { Phrase } from '@/types/database';

export async function savePhrase(
  originalText: string,
  translation: string,
  contextNote: string | null,
  screenshotId?: string,
  sourceLang = 'en',
  targetLang = 'he',
): Promise<Phrase> {
  const db = await getDatabase();
  const id = generateId();

  await db.runAsync(
    `INSERT INTO phrases (id, screenshot_id, original_text, translation, context_note, source_lang, target_lang)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, screenshotId ?? null, originalText, translation, contextNote, sourceLang, targetLang],
  );

  const saved = await db.getFirstAsync<Phrase>(
    'SELECT * FROM phrases WHERE id = ?',
    [id],
  );
  return saved!;
}

export async function getPhrases(
  sourceLang?: string,
  targetLang?: string,
): Promise<Phrase[]> {
  const db = await getDatabase();
  if (sourceLang && targetLang) {
    return db.getAllAsync<Phrase>(
      'SELECT * FROM phrases WHERE source_lang = ? AND target_lang = ? ORDER BY created_at DESC',
      [sourceLang, targetLang],
    );
  }
  return db.getAllAsync<Phrase>(
    'SELECT * FROM phrases ORDER BY created_at DESC',
  );
}

export async function deletePhrase(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM phrases WHERE id = ?', [id]);
}
