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
    expect(mockGetFirstAsync).toHaveBeenNthCalledWith(1, expect.stringContaining('COUNT(*)'));
    expect(mockGetFirstAsync).toHaveBeenNthCalledWith(2, expect.stringContaining("status = 'mastered'"));
    expect(mockGetFirstAsync).toHaveBeenNthCalledWith(3, expect.stringContaining("status = 'learning'"));
  });
});
