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

  it('getQuizEligiblePairs counts ALL words grouped by lang pair with HAVING >= 4', async () => {
    mockGetAllAsync.mockResolvedValueOnce([]);
    const mod = await import('@/services/wordService');
    await mod.getQuizEligiblePairs();
    const sql = mockGetAllAsync.mock.calls[0][0] as string;
    expect(sql).not.toContain('status');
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

  it('exports getWordCount function', async () => {
    const mod = await import('@/services/wordService');
    expect(mod.getWordCount).toBeDefined();
    expect(typeof mod.getWordCount).toBe('function');
  });
});
