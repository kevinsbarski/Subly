import { describe, it, expect } from 'vitest';
import type {
  Screenshot,
  Word,
  WordStatus,
  Phrase,
  QuizSession,
  QuizResult,
} from '@/types/database';

describe('Database Types', () => {
  it('Screenshot type has required fields', () => {
    const screenshot: Screenshot = {
      id: 'test-1',
      raw_text: 'Hello world',
      source: 'anime.mp4',
      created_at: '2026-01-01',
    };
    expect(screenshot.id).toBe('test-1');
    expect(screenshot.raw_text).toBe('Hello world');
    expect(screenshot.source).toBe('anime.mp4');
  });

  it('Screenshot source can be null', () => {
    const screenshot: Screenshot = {
      id: 'test-2',
      raw_text: 'text',
      source: null,
      created_at: '2026-01-01',
    };
    expect(screenshot.source).toBeNull();
  });

  it('Word type has all fields including lang pair', () => {
    const word: Word = {
      id: 'w1',
      screenshot_id: 's1',
      word: 'ubiquitous',
      word_target: 'omnipr\u00e9sent',
      definition: 'Present everywhere',
      translation: 'Pr\u00e9sent partout',
      examples: '["example 1"]',
      source_lang: 'en',
      target_lang: 'fr',
      status: 'new',
      created_at: '2026-01-01',
    };
    expect(word.status).toBe('new');
    expect(word.source_lang).toBe('en');
    expect(word.target_lang).toBe('fr');
    expect(typeof word.examples).toBe('string');
  });

  it('WordStatus is union of new | learning | mastered', () => {
    const statuses: WordStatus[] = ['new', 'learning', 'mastered'];
    expect(statuses).toHaveLength(3);
  });

  it('Word screenshot_id can be null', () => {
    const word: Word = {
      id: 'w2',
      screenshot_id: null,
      word: 'test',
      word_target: '',
      definition: 'def',
      translation: 'trans',
      examples: '[]',
      source_lang: 'en',
      target_lang: 'he',
      status: 'learning',
      created_at: '2026-01-01',
    };
    expect(word.screenshot_id).toBeNull();
  });

  it('Phrase type has required fields including lang pair', () => {
    const phrase: Phrase = {
      id: 'p1',
      screenshot_id: 's1',
      original_text: 'It is raining cats and dogs',
      translation: 'Il pleut des cordes',
      context_note: 'Idiom meaning heavy rain',
      source_lang: 'en',
      target_lang: 'fr',
      created_at: '2026-01-01',
    };
    expect(phrase.original_text).toBe('It is raining cats and dogs');
    expect(phrase.source_lang).toBe('en');
    expect(phrase.target_lang).toBe('fr');
  });

  it('QuizSession uses number for completed (SQLite boolean)', () => {
    const session: QuizSession = {
      id: 'qs1',
      mode: 'flashcard',
      score: 8,
      total: 10,
      completed: 1,
      created_at: '2026-01-01',
    };
    expect(session.completed).toBe(1);
    expect(typeof session.completed).toBe('number');
  });

  it('QuizResult uses number for correct (SQLite boolean)', () => {
    const result: QuizResult = {
      id: 'qr1',
      session_id: 'qs1',
      word_id: 'w1',
      correct: 0,
      created_at: '2026-01-01',
    };
    expect(result.correct).toBe(0);
    expect(typeof result.correct).toBe('number');
  });
});
