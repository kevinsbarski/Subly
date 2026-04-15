// src/db/database.ts — Database singleton with migration runner
import * as SQLite from 'expo-sqlite';
import {
  ALL_TABLES,
  MIGRATE_MULTI_LANG,
  MIGRATE_WORDS_SET_NULL,
  MIGRATE_PHRASES_SET_NULL,
} from './schema';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync('subly.db');
        await runMigrations(db);
        return db;
      } catch (error) {
        dbPromise = null; // Reset so next call can retry
        throw error;
      }
    })();
  }
  return dbPromise;
}

async function runMigrations(
  database: SQLite.SQLiteDatabase,
): Promise<void> {
  await database.execAsync('PRAGMA journal_mode = WAL;');
  await database.execAsync('PRAGMA foreign_keys = ON;');
  for (const sql of ALL_TABLES) {
    await database.execAsync(sql);
  }

  // Migration: old word_he columns -> multi-language schema
  try {
    const wordsDdl = await database.getFirstAsync<{ sql: string }>(
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='words'",
    );
    if (wordsDdl?.sql && wordsDdl.sql.includes('word_he')) {
      await database.execAsync(MIGRATE_MULTI_LANG);
    }
  } catch (e) {
    console.warn('Multi-lang migration skipped:', e instanceof Error ? e.message : e);
  }

  // Migration: Change FK to ON DELETE SET NULL for words and phrases
  try {
    const wordsFk = await database.getFirstAsync<{ sql: string }>(
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='words'",
    );
    if (wordsFk?.sql && !wordsFk.sql.includes('ON DELETE SET NULL')) {
      await database.execAsync('PRAGMA foreign_keys = OFF;');
      await database.execAsync('BEGIN TRANSACTION;');
      try {
        await database.execAsync(MIGRATE_WORDS_SET_NULL);
        await database.execAsync(
          `INSERT INTO words_new (id, screenshot_id, word, word_target, definition, translation, examples, source_lang, target_lang, status, created_at)
           SELECT id, screenshot_id, word, word_target, definition, translation, examples, source_lang, target_lang, status, created_at FROM words;`,
        );
        await database.execAsync('DROP TABLE words;');
        await database.execAsync('ALTER TABLE words_new RENAME TO words;');
        await database.execAsync(MIGRATE_PHRASES_SET_NULL);
        await database.execAsync(
          `INSERT INTO phrases_new (id, screenshot_id, original_text, translation, context_note, source_lang, target_lang, created_at)
           SELECT id, screenshot_id, original_text, translation, context_note, source_lang, target_lang, created_at FROM phrases;`,
        );
        await database.execAsync('DROP TABLE phrases;');
        await database.execAsync('ALTER TABLE phrases_new RENAME TO phrases;');
        await database.execAsync('COMMIT;');
      } catch (migrationError) {
        await database.execAsync('ROLLBACK;');
        throw migrationError;
      }
      await database.execAsync('PRAGMA foreign_keys = ON;');
    }
  } catch (e) {
    console.warn('FK migration skipped:', e instanceof Error ? e.message : e);
  }
}
