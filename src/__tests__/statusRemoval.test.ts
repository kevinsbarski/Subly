// src/__tests__/statusRemoval.test.ts — Verifies status system fully removed
import { describe, it, expect, vi } from 'vitest';

vi.mock('@/db/database', () => ({
  getDatabase: vi.fn().mockResolvedValue({
    runAsync: vi.fn(), getFirstAsync: vi.fn(), getAllAsync: vi.fn().mockResolvedValue([]), execAsync: vi.fn(),
  }),
}));
vi.mock('@/db/generateId', () => ({ generateId: vi.fn().mockReturnValue('id-1') }));
vi.mock('@/services/screenshotService', () => ({ getRecentScreenshots: vi.fn().mockResolvedValue([]) }));
vi.mock('@/services/quizService', () => ({
  createQuizSession: vi.fn().mockResolvedValue('s-1'), saveQuizResult: vi.fn(),
  completeQuizSession: vi.fn(), getWordCorrectCount: vi.fn().mockResolvedValue(0),
}));

describe('Status removal — schema', () => {
  it('CREATE_WORDS has no status column', async () => {
    const { CREATE_WORDS } = await import('@/db/schema');
    expect(CREATE_WORDS).not.toContain('status');
  });
  it('MIGRATE_REMOVE_STATUS exists and has no status TEXT', async () => {
    const { MIGRATE_REMOVE_STATUS } = await import('@/db/schema');
    expect(MIGRATE_REMOVE_STATUS).toBeDefined();
    expect(MIGRATE_REMOVE_STATUS).not.toMatch(/status\s+TEXT/);
  });
});

describe('Status removal — types', () => {
  it('no WordStatus export', async () => {
    const mod = await import('@/types/database');
    expect((mod as Record<string, unknown>)['WordStatus']).toBeUndefined();
  });
});

describe('Status removal — services', () => {
  it('no updateWordStatus or getWordStatusCounts', async () => {
    const mod = await import('@/services/wordService') as Record<string, unknown>;
    expect(mod['updateWordStatus']).toBeUndefined();
    expect(mod['getWordStatusCounts']).toBeUndefined();
  });
  it('getQuizEligiblePairs has no mastered filter', async () => {
    const mod = await import('@/services/wordService');
    expect(mod.getQuizEligiblePairs.toString()).not.toContain('mastered');
  });
});

describe('Status removal — quizHelpers', () => {
  it('no maybePromote or PROMOTION_THRESHOLD', async () => {
    const mod = await import('@/utils/quizHelpers') as Record<string, unknown>;
    expect(mod['maybePromote']).toBeUndefined();
    expect(mod['PROMOTION_THRESHOLD']).toBeUndefined();
  });
});

describe('Status removal — hooks', () => {
  it('useQuiz has no promotions or mastered filter', async () => {
    const { useQuiz } = await import('@/hooks/useQuiz');
    const src = useQuiz.toString();
    expect(src).not.toContain('promot');
    expect(src).not.toContain('mastered');
  });
  it('useWords has no updateStatus', async () => {
    const { useWords } = await import('@/hooks/useWords');
    expect(useWords.toString()).not.toContain('updateStatus');
  });
  it('useRecentScreenshots uses wordCount not statusCounts', async () => {
    const { useRecentScreenshots } = await import('@/hooks/useRecentScreenshots');
    const src = useRecentScreenshots.toString();
    expect(src).toContain('wordCount');
    expect(src).not.toContain('statusCounts');
  });
});

describe('Status removal — constants', () => {
  it('no status strings', async () => {
    const { strings } = await import('@/constants/strings');
    const s = strings as Record<string, unknown>;
    expect(s['statusNew']).toBeUndefined();
    expect(s['statusMasteredLabel']).toBeUndefined();
    expect(s['markAsLearning']).toBeUndefined();
    expect(s['wordsPromoted']).toBeUndefined();
  });
  it('no status colors', async () => {
    const { colors } = await import('@/constants/design');
    const c = colors as Record<string, unknown>;
    expect(c['statusNew']).toBeUndefined();
    expect(c['statusLearning']).toBeUndefined();
    expect(c['statusMastered']).toBeUndefined();
  });
});
