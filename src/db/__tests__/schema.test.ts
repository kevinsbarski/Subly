import { describe, it, expect } from 'vitest';
import {
  CREATE_SCREENSHOTS,
  CREATE_WORDS,
  CREATE_QUIZ_SESSIONS,
  CREATE_QUIZ_RESULTS,
  CREATE_PHRASES,
  ALL_TABLES,
} from '@/db/schema';

describe('Database Schema', () => {
  it('exports 5 CREATE TABLE statements', () => {
    expect(ALL_TABLES).toHaveLength(5);
  });

  it('screenshots table has IF NOT EXISTS', () => {
    expect(CREATE_SCREENSHOTS).toContain('CREATE TABLE IF NOT EXISTS screenshots');
    expect(CREATE_SCREENSHOTS).toContain('id');
    expect(CREATE_SCREENSHOTS).toContain('raw_text');
    expect(CREATE_SCREENSHOTS).toContain('TEXT PRIMARY KEY');
  });

  it('words table has UNIQUE on word column', () => {
    expect(CREATE_WORDS).toContain('UNIQUE');
    expect(CREATE_WORDS).toContain('word');
    expect(CREATE_WORDS).toContain('definition_en');
    expect(CREATE_WORDS).toContain('translation_he');
    expect(CREATE_WORDS).toContain('examples');
  });

  it('words table has status CHECK constraint', () => {
    expect(CREATE_WORDS).toContain("CHECK (status IN ('new', 'learning', 'mastered'))");
  });

  it('words table references screenshots', () => {
    expect(CREATE_WORDS).toContain('REFERENCES screenshots(id)');
  });

  it('quiz_sessions table has mode CHECK constraint', () => {
    expect(CREATE_QUIZ_SESSIONS).toContain(
      "CHECK (mode IN ('flashcard', 'multiple_choice'))"
    );
  });

  it('quiz_results table references both sessions and words', () => {
    expect(CREATE_QUIZ_RESULTS).toContain('REFERENCES quiz_sessions(id)');
    expect(CREATE_QUIZ_RESULTS).toContain('REFERENCES words(id)');
  });

  it('phrases table has original_text and translation_he', () => {
    expect(CREATE_PHRASES).toContain('original_text');
    expect(CREATE_PHRASES).toContain('translation_he');
    expect(CREATE_PHRASES).toContain('context_note');
  });

  it('all tables use datetime default for created_at', () => {
    ALL_TABLES.forEach((sql) => {
      expect(sql).toContain("datetime('now')");
    });
  });
});
