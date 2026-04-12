import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock expo-sqlite
const mockExecAsync = vi.fn().mockResolvedValue(undefined);
const mockGetFirstAsync = vi.fn().mockResolvedValue(null);
const mockDb = { execAsync: mockExecAsync, getFirstAsync: mockGetFirstAsync };
const mockOpenDatabaseAsync = vi.fn().mockResolvedValue(mockDb);

vi.mock('expo-sqlite', () => ({
  openDatabaseAsync: (...args: unknown[]) => mockOpenDatabaseAsync(...args),
}));

// Must import after mock
import { getDatabase } from '@/db/database';

describe('getDatabase', () => {
  beforeEach(() => {
    vi.resetModules();
    mockOpenDatabaseAsync.mockClear();
    mockExecAsync.mockClear();
    mockOpenDatabaseAsync.mockResolvedValue(mockDb);
    mockExecAsync.mockResolvedValue(undefined);
  });

  // Race condition — caches Promise, not resolved value
  it('returns same Promise for concurrent calls', async () => {
    // Re-import to get fresh module state
    vi.resetModules();
    mockOpenDatabaseAsync.mockResolvedValue(mockDb);
    mockExecAsync.mockResolvedValue(undefined);

    const { getDatabase: freshGetDb } = await import('@/db/database');

    const p1 = freshGetDb();
    const p2 = freshGetDb();

    // Both should be the same promise (not triggering two inits)
    expect(p1).toBe(p2);

    const [db1, db2] = await Promise.all([p1, p2]);
    expect(db1).toBe(db2);
    expect(mockOpenDatabaseAsync).toHaveBeenCalledTimes(1);
  });

  // Retry on failure — resets promise on rejection
  it('resets on init failure so next call retries', async () => {
    vi.resetModules();
    mockOpenDatabaseAsync
      .mockRejectedValueOnce(new Error('DB open failed'))
      .mockResolvedValueOnce(mockDb);
    mockExecAsync.mockResolvedValue(undefined);

    const { getDatabase: freshGetDb } = await import('@/db/database');

    // First call fails
    await expect(freshGetDb()).rejects.toThrow('DB open failed');

    // Second call should retry (not return cached rejection)
    const db = await freshGetDb();
    expect(db).toBe(mockDb);
    expect(mockOpenDatabaseAsync).toHaveBeenCalledTimes(2);
  });

  // HIGH: PRAGMA foreign_keys = ON
  it('enables foreign keys via PRAGMA', async () => {
    vi.resetModules();
    mockOpenDatabaseAsync.mockResolvedValue(mockDb);
    mockExecAsync.mockResolvedValue(undefined);

    const { getDatabase: freshGetDb } = await import('@/db/database');
    await freshGetDb();

    const execCalls = mockExecAsync.mock.calls.map(
      (c: unknown[]) => c[0],
    );
    expect(execCalls).toContain('PRAGMA foreign_keys = ON;');
  });

  it('runs WAL mode and migrations', async () => {
    vi.resetModules();
    mockOpenDatabaseAsync.mockResolvedValue(mockDb);
    mockExecAsync.mockResolvedValue(undefined);

    const { getDatabase: freshGetDb } = await import('@/db/database');
    await freshGetDb();

    const execCalls = mockExecAsync.mock.calls.map(
      (c: unknown[]) => c[0],
    );
    expect(execCalls).toContain('PRAGMA journal_mode = WAL;');
    // Should have table creation statements too
    expect(execCalls.length).toBeGreaterThan(2);
  });
});
