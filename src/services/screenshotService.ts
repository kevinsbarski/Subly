// src/services/screenshotService.ts — Screenshot operations
import { getDatabase } from '@/db/database';
import { generateId } from '@/db/generateId';
import type { Screenshot } from '@/types/database';

export async function saveScreenshot(
  rawText: string,
  source?: string,
): Promise<Screenshot> {
  const db = await getDatabase();
  const id = generateId();

  await db.runAsync(
    `INSERT INTO screenshots (id, raw_text, source) VALUES (?, ?, ?)`,
    [id, rawText, source ?? null],
  );

  const saved = await db.getFirstAsync<Screenshot>(
    'SELECT * FROM screenshots WHERE id = ?',
    [id],
  );
  return saved!;
}

export async function getRecentScreenshots(
  limit: number = 20,
): Promise<Screenshot[]> {
  const db = await getDatabase();
  return db.getAllAsync<Screenshot>(
    'SELECT * FROM screenshots ORDER BY created_at DESC LIMIT ?',
    [limit],
  );
}

export async function deleteScreenshot(id: string): Promise<void> {
  const db = await getDatabase();
  // Only delete the screenshot row. ON DELETE SET NULL in the FK
  // automatically nulls words.screenshot_id and phrases.screenshot_id.
  // Words, phrases, and quiz data are preserved.
  await db.runAsync('DELETE FROM screenshots WHERE id = ?', [id]);
}

export async function deleteAllScreenshots(): Promise<void> {
  const db = await getDatabase();
  // Only delete screenshots. ON DELETE SET NULL handles FK references.
  // Words, phrases, quiz_sessions, and quiz_results are preserved.
  await db.runAsync('DELETE FROM screenshots');
}
