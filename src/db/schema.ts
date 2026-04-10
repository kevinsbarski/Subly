// src/db/schema.ts — SQL schema for all tables
// Reference: docs/plans/2026-04-07-subtitlevocab-design.md

export const CREATE_SCREENSHOTS = `
CREATE TABLE IF NOT EXISTS screenshots (
  id          TEXT PRIMARY KEY,
  raw_text    TEXT NOT NULL,
  source      TEXT,
  created_at  TEXT DEFAULT (datetime('now'))
);`;

export const CREATE_WORDS = `
CREATE TABLE IF NOT EXISTS words (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  word            TEXT NOT NULL UNIQUE,
  word_he         TEXT DEFAULT '',
  definition_en   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  examples        TEXT NOT NULL,
  status          TEXT DEFAULT 'new'
                  CHECK (status IN ('new', 'learning', 'mastered')),
  created_at      TEXT DEFAULT (datetime('now'))
);`;

export const MIGRATE_ADD_WORD_HE = `
ALTER TABLE words ADD COLUMN word_he TEXT DEFAULT '';
`;

export const CREATE_QUIZ_SESSIONS = `
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id          TEXT PRIMARY KEY,
  mode        TEXT NOT NULL
              CHECK (mode IN ('flashcard', 'multiple_choice')),
  score       INTEGER DEFAULT 0,
  total       INTEGER NOT NULL,
  completed   INTEGER DEFAULT 0,
  created_at  TEXT DEFAULT (datetime('now'))
);`;

export const CREATE_QUIZ_RESULTS = `
CREATE TABLE IF NOT EXISTS quiz_results (
  id          TEXT PRIMARY KEY,
  session_id  TEXT REFERENCES quiz_sessions(id),
  word_id     TEXT REFERENCES words(id),
  correct     INTEGER NOT NULL,
  created_at  TEXT DEFAULT (datetime('now'))
);`;

export const CREATE_PHRASES = `
CREATE TABLE IF NOT EXISTS phrases (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  original_text   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  context_note    TEXT,
  created_at      TEXT DEFAULT (datetime('now'))
);`;

export const MIGRATE_WORDS_SET_NULL = `
CREATE TABLE IF NOT EXISTS words_new (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  word            TEXT NOT NULL UNIQUE,
  word_he         TEXT DEFAULT '',
  definition_en   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  examples        TEXT NOT NULL,
  status          TEXT DEFAULT 'new'
                  CHECK (status IN ('new', 'learning', 'mastered')),
  created_at      TEXT DEFAULT (datetime('now'))
);`;

export const MIGRATE_PHRASES_SET_NULL = `
CREATE TABLE IF NOT EXISTS phrases_new (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  original_text   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  context_note    TEXT,
  created_at      TEXT DEFAULT (datetime('now'))
);`;

export const ALL_TABLES = [
  CREATE_SCREENSHOTS,
  CREATE_WORDS,
  CREATE_QUIZ_SESSIONS,
  CREATE_QUIZ_RESULTS,
  CREATE_PHRASES,
];
