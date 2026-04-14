// src/types/database.ts — Database entity types matching SQL schema
// Reference: docs/plans/2026-04-07-subtitlevocab-design.md

export interface Screenshot {
  id: string;
  raw_text: string;
  source: string | null;
  created_at: string;
}

export interface Word {
  id: string;
  screenshot_id: string | null;
  word: string;
  word_target: string;
  definition: string;
  translation: string;
  examples: string; // JSON string of string[]
  source_lang: string;
  target_lang: string;
  status: 'new' | 'learning' | 'mastered';
  created_at: string;
}

export type WordStatus = Word['status'];

export interface Phrase {
  id: string;
  screenshot_id: string | null;
  original_text: string;
  translation: string;
  context_note: string | null;
  source_lang: string;
  target_lang: string;
  created_at: string;
}

export interface QuizSession {
  id: string;
  mode: 'flashcard' | 'multiple_choice';
  score: number;
  total: number;
  completed: number; // 0 or 1 (SQLite boolean)
  created_at: string;
}

export interface QuizResult {
  id: string;
  session_id: string;
  word_id: string;
  correct: number; // 0 or 1 (SQLite boolean)
  created_at: string;
}
