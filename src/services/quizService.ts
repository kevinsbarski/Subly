// src/services/quizService.ts — Quiz session and result DB operations
import { getDatabase } from '@/db/database';
import { generateId } from '@/db/generateId';

export async function createQuizSession(
  mode: 'flashcard' | 'multiple_choice',
  total: number,
): Promise<string> {
  try {
    const db = await getDatabase();
    const id = generateId();
    await db.runAsync(
      'INSERT INTO quiz_sessions (id, mode, total) VALUES (?, ?, ?)',
      [id, mode, total],
    );
    return id;
  } catch (e) {
    console.error('createQuizSession:', e instanceof Error ? e.message : 'Unknown');
    throw new Error('Failed to create quiz session');
  }
}

export async function saveQuizResult(
  sessionId: string,
  wordId: string,
  correct: boolean,
): Promise<void> {
  try {
    const db = await getDatabase();
    const id = generateId();
    await db.runAsync(
      'INSERT INTO quiz_results (id, session_id, word_id, correct) VALUES (?, ?, ?, ?)',
      [id, sessionId, wordId, correct ? 1 : 0],
    );
  } catch (e) {
    console.error('saveQuizResult:', e instanceof Error ? e.message : 'Unknown');
    throw new Error('Failed to save quiz result');
  }
}

export async function completeQuizSession(
  sessionId: string,
  score: number,
): Promise<void> {
  try {
    const db = await getDatabase();
    await db.runAsync(
      'UPDATE quiz_sessions SET score = ?, completed = 1 WHERE id = ?',
      [score, sessionId],
    );
  } catch (e) {
    console.error('completeQuizSession:', e instanceof Error ? e.message : 'Unknown');
    throw new Error('Failed to complete quiz session');
  }
}

export async function getWordCorrectCount(wordId: string): Promise<number> {
  try {
    const db = await getDatabase();
    const row = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM quiz_results WHERE word_id = ? AND correct = 1',
      [wordId],
    );
    return row?.count ?? 0;
  } catch (e) {
    console.error('getWordCorrectCount:', e instanceof Error ? e.message : 'Unknown');
    throw new Error('Failed to get word correct count');
  }
}
