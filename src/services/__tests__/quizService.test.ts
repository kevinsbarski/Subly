import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock database to avoid expo-sqlite transitive dependency
const mockRunAsync = vi.fn().mockResolvedValue({ changes: 1 });
const mockGetFirstAsync = vi.fn().mockResolvedValue({ count: 3 });
vi.mock('@/db/database', () => ({
  getDatabase: vi.fn().mockResolvedValue({
    runAsync: mockRunAsync,
    getFirstAsync: mockGetFirstAsync,
  }),
}));
vi.mock('@/db/generateId', () => ({
  generateId: vi.fn().mockReturnValue('test-id-123'),
}));

describe('quizService', () => {
  beforeEach(() => {
    mockRunAsync.mockClear();
    mockGetFirstAsync.mockClear();
  });

  it('exports createQuizSession function', async () => {
    const mod = await import('@/services/quizService');
    expect(mod.createQuizSession).toBeDefined();
    expect(typeof mod.createQuizSession).toBe('function');
  });

  it('exports saveQuizResult function', async () => {
    const mod = await import('@/services/quizService');
    expect(mod.saveQuizResult).toBeDefined();
    expect(typeof mod.saveQuizResult).toBe('function');
  });

  it('exports completeQuizSession function', async () => {
    const mod = await import('@/services/quizService');
    expect(mod.completeQuizSession).toBeDefined();
    expect(typeof mod.completeQuizSession).toBe('function');
  });

  it('exports getWordCorrectCount function', async () => {
    const mod = await import('@/services/quizService');
    expect(mod.getWordCorrectCount).toBeDefined();
    expect(typeof mod.getWordCorrectCount).toBe('function');
  });

  it('createQuizSession inserts session with mode and total', async () => {
    const mod = await import('@/services/quizService');
    const id = await mod.createQuizSession('flashcard', 10);
    expect(id).toBe('test-id-123');
    expect(mockRunAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO quiz_sessions'),
      expect.arrayContaining(['test-id-123', 'flashcard', 10]),
    );
  });

  it('saveQuizResult inserts result with session, word, correct', async () => {
    const mod = await import('@/services/quizService');
    await mod.saveQuizResult('session-1', 'word-1', true);
    expect(mockRunAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO quiz_results'),
      expect.arrayContaining(['test-id-123', 'session-1', 'word-1', 1]),
    );
  });

  it('completeQuizSession updates session with score and completed flag', async () => {
    const mod = await import('@/services/quizService');
    await mod.completeQuizSession('session-1', 8);
    expect(mockRunAsync).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE quiz_sessions'),
      expect.arrayContaining([8, 'session-1']),
    );
  });

  it('getWordCorrectCount returns count from DB', async () => {
    mockGetFirstAsync.mockResolvedValueOnce({ count: 5 });
    const mod = await import('@/services/quizService');
    const count = await mod.getWordCorrectCount('word-1');
    expect(count).toBe(5);
  });

  it('getWordCorrectCount returns 0 when no results', async () => {
    mockGetFirstAsync.mockResolvedValueOnce(null);
    const mod = await import('@/services/quizService');
    const count = await mod.getWordCorrectCount('word-1');
    expect(count).toBe(0);
  });

  it('createQuizSession rethrows with domain message on DB error', async () => {
    mockRunAsync.mockRejectedValueOnce(new Error('DB locked'));
    const mod = await import('@/services/quizService');
    await expect(mod.createQuizSession('flashcard', 5)).rejects.toThrow('Failed to create quiz session');
  });

  it('saveQuizResult rethrows with domain message on DB error', async () => {
    mockRunAsync.mockRejectedValueOnce(new Error('DB locked'));
    const mod = await import('@/services/quizService');
    await expect(mod.saveQuizResult('s-1', 'w-1', true)).rejects.toThrow('Failed to save quiz result');
  });

  it('completeQuizSession rethrows with domain message on DB error', async () => {
    mockRunAsync.mockRejectedValueOnce(new Error('DB locked'));
    const mod = await import('@/services/quizService');
    await expect(mod.completeQuizSession('s-1', 5)).rejects.toThrow('Failed to complete quiz session');
  });

  it('getWordCorrectCount rethrows with domain message on DB error', async () => {
    mockGetFirstAsync.mockRejectedValueOnce(new Error('DB locked'));
    const mod = await import('@/services/quizService');
    await expect(mod.getWordCorrectCount('w-1')).rejects.toThrow('Failed to get word correct count');
  });
});
