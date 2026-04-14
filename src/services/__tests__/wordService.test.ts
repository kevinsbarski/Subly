import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock database to avoid expo-sqlite transitive dependency
const mockRunAsync = vi.fn().mockResolvedValue({ changes: 1 });
const mockGetFirstAsync = vi.fn().mockResolvedValue({ count: 0 });
const mockGetAllAsync = vi.fn().mockResolvedValue([]);
vi.mock('@/db/database', () => ({
  getDatabase: vi.fn().mockResolvedValue({
    runAsync: mockRunAsync,
    getFirstAsync: mockGetFirstAsync,
    getAllAsync: mockGetAllAsync,
  }),
}));
vi.mock('@/db/generateId', () => ({
  generateId: vi.fn().mockReturnValue('test-id-123'),
}));

describe('wordService', () => {
  beforeEach(() => {
    mockRunAsync.mockClear();
    mockGetFirstAsync.mockClear();
    mockGetAllAsync.mockClear();
  });

  it('exports getWordStatusCounts function', async () => {
    const mod = await import('@/services/wordService');
    expect(mod.getWordStatusCounts).toBeDefined();
    expect(typeof mod.getWordStatusCounts).toBe('function');
  });

  it('getWordStatusCounts returns saved, mastered, learning counts', async () => {
    mockGetFirstAsync
      .mockResolvedValueOnce({ count: 47 })  // total
      .mockResolvedValueOnce({ count: 17 })  // mastered
      .mockResolvedValueOnce({ count: 18 }); // learning
    const mod = await import('@/services/wordService');
    const result = await mod.getWordStatusCounts();
    expect(result).toEqual({ saved: 47, mastered: 17, learning: 18 });
  });

  it('getWordStatusCounts returns zeros when DB returns null', async () => {
    mockGetFirstAsync
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);
    const mod = await import('@/services/wordService');
    const result = await mod.getWordStatusCounts();
    expect(result).toEqual({ saved: 0, mastered: 0, learning: 0 });
  });

  it('getWordStatusCounts queries correct SQL for each status', async () => {
    mockGetFirstAsync
      .mockResolvedValueOnce({ count: 10 })
      .mockResolvedValueOnce({ count: 5 })
      .mockResolvedValueOnce({ count: 3 });
    const mod = await import('@/services/wordService');
    await mod.getWordStatusCounts();
    expect(mockGetFirstAsync).toHaveBeenCalledTimes(3);
    expect(mockGetFirstAsync).toHaveBeenNthCalledWith(1, expect.stringContaining('COUNT(*)'), []);
    expect(mockGetFirstAsync).toHaveBeenNthCalledWith(2, expect.stringContaining("status = 'mastered'"), []);
    expect(mockGetFirstAsync).toHaveBeenNthCalledWith(3, expect.stringContaining("status = 'learning'"), []);
  });

  it('CRITICAL-1: getWordStatusCounts uses parameterized queries, not string interpolation', async () => {
    mockGetFirstAsync
      .mockResolvedValueOnce({ count: 10 })
      .mockResolvedValueOnce({ count: 5 })
      .mockResolvedValueOnce({ count: 3 });
    const mod = await import('@/services/wordService');
    await mod.getWordStatusCounts('en', 'he');
    // All 3 calls must use ? placeholders + parameter arrays, not interpolated strings
    for (let i = 1; i <= 3; i++) {
      const callArgs = mockGetFirstAsync.mock.calls[i - 1];
      const sql = callArgs[0] as string;
      // SQL must NOT contain literal language values (sign of string interpolation)
      expect(sql).not.toContain("'en'");
      expect(sql).not.toContain("'he'");
      // Must use ? placeholders
      expect(sql).toContain('?');
      // Must pass parameters as second argument array
      const params = callArgs[1] as unknown[];
      expect(Array.isArray(params)).toBe(true);
      expect(params).toContain('en');
      expect(params).toContain('he');
    }
  });

  it('exports getQuizEligiblePairs function', async () => {
    const mod = await import('@/services/wordService');
    expect(mod.getQuizEligiblePairs).toBeDefined();
    expect(typeof mod.getQuizEligiblePairs).toBe('function');
  });

  it('getQuizEligiblePairs returns language pairs with count', async () => {
    mockGetAllAsync.mockResolvedValueOnce([
      { source_lang: 'en', target_lang: 'he', count: 7 },
      { source_lang: 'en', target_lang: 'es', count: 5 },
    ]);
    const mod = await import('@/services/wordService');
    const result = await mod.getQuizEligiblePairs();
    expect(result).toEqual([
      { source_lang: 'en', target_lang: 'he', count: 7 },
      { source_lang: 'en', target_lang: 'es', count: 5 },
    ]);
  });

  it('getQuizEligiblePairs queries non-mastered words grouped by lang pair with HAVING >= 4', async () => {
    mockGetAllAsync.mockResolvedValueOnce([]);
    const mod = await import('@/services/wordService');
    await mod.getQuizEligiblePairs();
    expect(mockGetAllAsync).toHaveBeenCalledWith(
      expect.stringContaining("status != 'mastered'"),
      [],
    );
    const sql = mockGetAllAsync.mock.calls[0][0] as string;
    expect(sql).toContain('GROUP BY');
    expect(sql).toContain('HAVING');
    expect(sql).toContain('source_lang');
    expect(sql).toContain('target_lang');
  });

  it('getQuizEligiblePairs returns empty array when no pairs qualify', async () => {
    mockGetAllAsync.mockResolvedValueOnce([]);
    const mod = await import('@/services/wordService');
    const result = await mod.getQuizEligiblePairs();
    expect(result).toEqual([]);
  });

  it('HIGH-3: saveWord COLLATE NOCASE applies to word column, not end of WHERE', async () => {
    mockGetFirstAsync.mockResolvedValueOnce(null); // no existing
    mockGetFirstAsync.mockResolvedValueOnce({ id: 'test-id-123' }); // re-read saved
    const mod = await import('@/services/wordService');
    await mod.saveWord('test', 'def', 'trans', ['ex1'], undefined, undefined, 'en', 'he');
    const firstCallSql = mockGetFirstAsync.mock.calls[0][0] as string;
    // COLLATE NOCASE must come right after "word = ?" and before "AND source_lang"
    expect(firstCallSql).toMatch(/word\s*=\s*\?\s*COLLATE\s+NOCASE\s+AND\s+source_lang/i);
  });
});
