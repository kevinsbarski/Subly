import { describe, it, expect } from 'vitest';
import {
  CREATE_SCREENSHOTS,
  CREATE_WORDS,
  CREATE_QUIZ_SESSIONS,
  CREATE_QUIZ_RESULTS,
  CREATE_PHRASES,
  CREATE_SETTINGS,
  ALL_TABLES,
} from '@/db/schema';

describe('Database Schema', () => {
  it('exports 6 CREATE TABLE statements', () => {
    expect(ALL_TABLES).toHaveLength(6);
  });

  it('screenshots table has IF NOT EXISTS', () => {
    expect(CREATE_SCREENSHOTS).toContain('CREATE TABLE IF NOT EXISTS screenshots');
    expect(CREATE_SCREENSHOTS).toContain('id');
    expect(CREATE_SCREENSHOTS).toContain('raw_text');
    expect(CREATE_SCREENSHOTS).toContain('TEXT PRIMARY KEY');
  });

  it('words table has composite UNIQUE on word + lang pair', () => {
    expect(CREATE_WORDS).toContain('UNIQUE(word, source_lang, target_lang)');
    expect(CREATE_WORDS).toContain('word');
    expect(CREATE_WORDS).toContain('definition');
    expect(CREATE_WORDS).toContain('translation');
    expect(CREATE_WORDS).toContain('examples');
    expect(CREATE_WORDS).toContain('source_lang');
    expect(CREATE_WORDS).toContain('target_lang');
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

  it('phrases table has translation and lang columns', () => {
    expect(CREATE_PHRASES).toContain('original_text');
    expect(CREATE_PHRASES).toContain('translation');
    expect(CREATE_PHRASES).toContain('context_note');
    expect(CREATE_PHRASES).toContain('source_lang');
    expect(CREATE_PHRASES).toContain('target_lang');
  });

  it('settings table has key-value structure', () => {
    expect(CREATE_SETTINGS).toContain('key');
    expect(CREATE_SETTINGS).toContain('value');
    expect(CREATE_SETTINGS).toContain('TEXT PRIMARY KEY');
  });

  it('all tables use datetime default for created_at', () => {
    const tablesWithDates = [CREATE_SCREENSHOTS, CREATE_WORDS, CREATE_QUIZ_SESSIONS, CREATE_QUIZ_RESULTS, CREATE_PHRASES];
    tablesWithDates.forEach((sql) => {
      expect(sql).toContain("datetime('now')");
    });
  });
});
