// src/db/migrations.ts — SQL migration statements for schema evolution

export const MIGRATE_WORDS_SET_NULL = `
CREATE TABLE IF NOT EXISTS words_new (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  word            TEXT NOT NULL,
  word_target     TEXT DEFAULT '',
  definition      TEXT NOT NULL,
  translation     TEXT NOT NULL,
  examples        TEXT NOT NULL,
  source_lang     TEXT NOT NULL DEFAULT 'en',
  target_lang     TEXT NOT NULL DEFAULT 'he',
  created_at      TEXT DEFAULT (datetime('now')),
  UNIQUE(word, source_lang, target_lang)
);`;

export const MIGRATE_PHRASES_SET_NULL = `
CREATE TABLE IF NOT EXISTS phrases_new (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  original_text   TEXT NOT NULL,
  translation     TEXT NOT NULL,
  context_note    TEXT,
  source_lang     TEXT NOT NULL DEFAULT 'en',
  target_lang     TEXT NOT NULL DEFAULT 'he',
  created_at      TEXT DEFAULT (datetime('now'))
);`;

export const MIGRATE_MULTI_LANG = `
PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS words_v2 (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  word            TEXT NOT NULL,
  word_target     TEXT DEFAULT '',
  definition      TEXT NOT NULL,
  translation     TEXT NOT NULL,
  examples        TEXT NOT NULL,
  source_lang     TEXT NOT NULL DEFAULT 'en',
  target_lang     TEXT NOT NULL DEFAULT 'he',
  created_at      TEXT DEFAULT (datetime('now')),
  UNIQUE(word, source_lang, target_lang)
);

INSERT INTO words_v2 (id, screenshot_id, word, word_target, definition, translation, examples, source_lang, target_lang, created_at)
  SELECT id, screenshot_id, word, word_he, definition_en, translation_he, examples, 'en', 'he', created_at FROM words;

DROP TABLE words;
ALTER TABLE words_v2 RENAME TO words;

CREATE TABLE IF NOT EXISTS phrases_v2 (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  original_text   TEXT NOT NULL,
  translation     TEXT NOT NULL,
  context_note    TEXT,
  source_lang     TEXT NOT NULL DEFAULT 'en',
  target_lang     TEXT NOT NULL DEFAULT 'he',
  created_at      TEXT DEFAULT (datetime('now'))
);

INSERT INTO phrases_v2 (id, screenshot_id, original_text, translation, context_note, source_lang, target_lang, created_at)
  SELECT id, screenshot_id, original_text, translation_he, context_note, 'en', 'he', created_at FROM phrases;

DROP TABLE phrases;
ALTER TABLE phrases_v2 RENAME TO phrases;

COMMIT;
PRAGMA foreign_keys = ON;
`;

export const MIGRATE_REMOVE_STATUS = `
CREATE TABLE IF NOT EXISTS words_no_status (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  word            TEXT NOT NULL,
  word_target     TEXT DEFAULT '',
  definition      TEXT NOT NULL,
  translation     TEXT NOT NULL,
  examples        TEXT NOT NULL,
  source_lang     TEXT NOT NULL DEFAULT 'en',
  target_lang     TEXT NOT NULL DEFAULT 'he',
  created_at      TEXT DEFAULT (datetime('now')),
  UNIQUE(word, source_lang, target_lang)
);`;
