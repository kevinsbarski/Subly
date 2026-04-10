# Screenshot-Word Relationship Fix

> **For Claude:** REQUIRED: Follow this plan task-by-task. Each phase has exit criteria.
> **Design:** Based on investigation of current data model, not a design doc.

**Goal:** Decouple words/phrases/quiz data from screenshot lifecycle so deleting a screenshot (or all screenshots) from "Recent" never destroys saved vocabulary or quiz progress.

**Architecture:** Make `screenshot_id` nullable with `ON DELETE SET NULL` in both `words` and `phrases` tables. Screenshots become provenance metadata ("where did this word come from?") rather than ownership links. Rewrite `deleteScreenshot()` and `deleteAllScreenshots()` to only delete from the `screenshots` table; FK `SET NULL` handles the rest automatically.

**Tech Stack:** expo-sqlite, SQLite (ON DELETE SET NULL), TypeScript

**Prerequisites:** All 304 tests passing, tsc clean (verified in last BUILD)

---

## Investigation Findings

### Current Data Flow

```
User picks image
    |
    v
saveScreenshot(text, uri) --> screenshots table (id=S1)
    |
    v
router.push('/ocr-result', { text, screenshotId: S1 })
    |
    v
User taps word --> GPT lookup --> user taps "Save"
    |
    v
saveWord(word, ..., screenshotId=S1) --> words table (screenshot_id=S1)
savePhrase(text, ..., screenshotId=S1) --> phrases table (screenshot_id=S1)
    |
    v
Quiz pulls from words table --> quiz_results references word_id
```

### Current Delete Cascade (THE BUG)

```
deleteScreenshot(S1):
  1. DELETE FROM quiz_results WHERE word_id IN (SELECT id FROM words WHERE screenshot_id = S1)  -- DESTROYS quiz progress
  2. DELETE FROM words WHERE screenshot_id = S1  -- DESTROYS saved vocabulary
  3. DELETE FROM phrases WHERE screenshot_id = S1  -- DESTROYS saved phrases
  4. DELETE FROM screenshots WHERE id = S1  -- Removes the scan entry

deleteAllScreenshots():
  1. DELETE FROM words  -- NUKES all vocabulary
  2. DELETE FROM phrases  -- NUKES all phrases
  3. DELETE FROM quiz_results  -- NUKES all quiz history
  4. DELETE FROM quiz_sessions  -- NUKES all quiz sessions
  5. DELETE FROM screenshots  -- Removes scan history
```

Both functions destroy the user's valuable data (vocabulary + quiz progress) when the intent is only to clear scan history.

### All Places `screenshot_id` Is Used

| File | Line(s) | Usage | After-Delete Impact |
|------|---------|-------|-------------------|
| `src/db/schema.ts` | 15, 53 | FK declaration: `TEXT REFERENCES screenshots(id)` | FK constraint would be violated if we just delete screenshot |
| `src/types/database.ts` | 13, 27 | TypeScript types: `screenshot_id: string \| null` | Already nullable in TS -- good |
| `src/services/wordService.ts` | 11, 25-27 | INSERT: stores `screenshotId` param in `words.screenshot_id` | Write-only -- sets at creation, never reads back |
| `src/services/phraseService.ts` | 10, 16-18 | INSERT: stores `screenshotId` param in `phrases.screenshot_id` | Write-only -- sets at creation, never reads back |
| `src/services/screenshotService.ts` | 38-44 | DELETE cascade: uses `screenshot_id` to find and delete related rows | THE PROBLEM -- this is the destructive cascade |
| `src/services/screenshotService.ts` | 47-54 | DELETE all: nukes everything | THE PROBLEM -- wipes all data |
| `app/ocr-result.tsx` | 20, 39, 52 | Reads `screenshotId` from route params, passes to `saveWord`/`savePhrase` | Write path only -- stores provenance at save time |
| `app/(tabs)/index.tsx` | 43, 87 | Passes `screenshotId` in router params when navigating to OCR result | Route parameter -- unaffected by schema change |
| `src/types/__tests__/database.test.ts` | 37, 54-65, 71 | Type tests: checks `screenshot_id` can be string or null | Already tests nullable -- no change needed |

### Key Finding: `screenshot_id` Is Write-Only After Save

No code anywhere reads `screenshot_id` from an existing word or phrase after the initial INSERT. It is never:
- Used in SELECT queries (no `WHERE screenshot_id = ?` reads)
- Displayed in UI (WordCard, PhraseCard, WordListItem, PhraseListItem don't show it)
- Used for filtering, grouping, or navigation
- Joined back to screenshots for any purpose

The column serves purely as **provenance metadata** -- "which scan produced this word." This is potentially useful for future features (e.g., "show all words from this scan") but is not used today.

### FK Constraint Analysis

The schema declares `REFERENCES screenshots(id)` but does NOT specify `ON DELETE` behavior. In SQLite, the default is `ON DELETE NO ACTION` (with `PRAGMA foreign_keys = ON`). This means:

1. Current code manually cascades deletes (the 4-step delete in `deleteScreenshot`) because without it, the FK would reject the delete of a screenshot that has words/phrases referencing it.
2. If we change to `ON DELETE SET NULL`, SQLite will automatically null out `screenshot_id` in words/phrases when a screenshot is deleted -- no manual cascade needed.

### SQLite Migration Constraint

SQLite does not support `ALTER TABLE ... ALTER COLUMN` or modifying FK constraints on existing columns. To change the FK behavior, we must:
1. Create a new table with the desired schema
2. Copy data from old table
3. Drop old table
4. Rename new table

This is the standard SQLite migration pattern and is well-supported.

---

## Recommended Approach: ON DELETE SET NULL

### Why This Is Best Practice

| Approach | Pros | Cons | Verdict |
|----------|------|------|---------|
| **Remove `screenshot_id` entirely** | Simplest schema | Loses provenance data forever; can't add "show words from scan" feature later | Too destructive |
| **Keep FK, just change service code** | No migration needed | FK constraint still exists; if code misses a path, FK violation error crashes the app; `PRAGMA foreign_keys = ON` would reject the delete | Fragile |
| **ON DELETE SET NULL (recommended)** | Preserves provenance when screenshot exists; gracefully nulls when deleted; enforced at DB level; no code can accidentally bypass it | Requires table recreation migration | Best practice |
| **ON DELETE CASCADE** | Automatic cleanup | This is literally the current bug -- cascade deletes vocabulary | Wrong |

**ON DELETE SET NULL** is the correct choice because:
1. It matches the user's mental model: words are independent, screenshots are ephemeral
2. It preserves `screenshot_id` for existing words (useful for future "words from this scan" feature)
3. It is enforced at the database level -- no service code can accidentally bypass it
4. The TypeScript types already declare `screenshot_id: string | null`, so the null case is already handled throughout the codebase

---

## Phase 1: Schema Migration (Table Recreation)

> **Exit Criteria:** `words` and `phrases` tables have `ON DELETE SET NULL` FK. All existing data preserved. Tests pass.

### Task 1: Add Migration SQL to schema.ts

**Files:**
- Modify: `src/db/schema.ts`

**Step 1:** Add two new SQL constants for the migrated table schemas:

```typescript
export const MIGRATE_WORDS_SET_NULL = `
CREATE TABLE IF NOT EXISTS words_new (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  word            TEXT NOT NULL UNIQUE,
  word_he         TEXT DEFAULT '',
  definition_en   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  examples        TEXT NOT NULL,
  status          TEXT DEFAULT 'new'
                  CHECK (status IN ('new', 'learning', 'mastered')),
  created_at      TEXT DEFAULT (datetime('now'))
);`;

export const MIGRATE_PHRASES_SET_NULL = `
CREATE TABLE IF NOT EXISTS phrases_new (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  original_text   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  context_note    TEXT,
  created_at      TEXT DEFAULT (datetime('now'))
);`;
```

**Note:** The `ALL_TABLES` array is NOT changed. These are migration-only constants.

### Task 2: Add Migration Runner to database.ts

**Files:**
- Modify: `src/db/database.ts`

**Step 1:** Import the new migration constants:

```typescript
import { ALL_TABLES, MIGRATE_ADD_WORD_HE, MIGRATE_WORDS_SET_NULL, MIGRATE_PHRASES_SET_NULL } from './schema';
```

**Step 2:** Add migration function inside `runMigrations()` after the existing `MIGRATE_ADD_WORD_HE` block:

```typescript
// Migration: Change FK from NO ACTION to SET NULL for words and phrases
// SQLite requires table recreation to change FK constraints
try {
  // Check if migration is needed by looking at FK definition
  const wordsFk = await database.getFirstAsync<{ sql: string }>(
    "SELECT sql FROM sqlite_master WHERE type='table' AND name='words'"
  );
  if (wordsFk?.sql && !wordsFk.sql.includes('ON DELETE SET NULL')) {
    await database.execAsync('BEGIN TRANSACTION;');
    try {
      await database.execAsync(MIGRATE_WORDS_SET_NULL);
      await database.execAsync('INSERT INTO words_new SELECT * FROM words;');
      await database.execAsync('DROP TABLE words;');
      await database.execAsync('ALTER TABLE words_new RENAME TO words;');

      await database.execAsync(MIGRATE_PHRASES_SET_NULL);
      await database.execAsync('INSERT INTO phrases_new SELECT * FROM phrases;');
      await database.execAsync('DROP TABLE phrases;');
      await database.execAsync('ALTER TABLE phrases_new RENAME TO phrases;');
      await database.execAsync('COMMIT;');
    } catch (migrationError) {
      await database.execAsync('ROLLBACK;');
      throw migrationError;
    }
  }
} catch {
  // Tables may not exist yet (fresh install) -- safe to ignore
}
```

**Critical details:**
- Wrapped in a TRANSACTION -- if anything fails, we ROLLBACK (no partial state)
- Checks `sqlite_master` to see if migration already ran (idempotent)
- `quiz_results.word_id` FK to `words.id` needs attention: we must temporarily disable FK checks during migration, OR drop/recreate quiz_results too. Since quiz_results references `words(id)` and we're dropping/recreating `words`, the FK will break. Solution: wrap the migration with `PRAGMA foreign_keys = OFF` temporarily.

**Step 3:** Revised migration with FK safety:

```typescript
try {
  const wordsFk = await database.getFirstAsync<{ sql: string }>(
    "SELECT sql FROM sqlite_master WHERE type='table' AND name='words'"
  );
  if (wordsFk?.sql && !wordsFk.sql.includes('ON DELETE SET NULL')) {
    // Must disable FK checks during table recreation
    await database.execAsync('PRAGMA foreign_keys = OFF;');
    await database.execAsync('BEGIN TRANSACTION;');
    try {
      // Recreate words table with ON DELETE SET NULL
      await database.execAsync(MIGRATE_WORDS_SET_NULL);
      await database.execAsync('INSERT INTO words_new SELECT * FROM words;');
      await database.execAsync('DROP TABLE words;');
      await database.execAsync('ALTER TABLE words_new RENAME TO words;');

      // Recreate phrases table with ON DELETE SET NULL
      await database.execAsync(MIGRATE_PHRASES_SET_NULL);
      await database.execAsync('INSERT INTO phrases_new SELECT * FROM phrases;');
      await database.execAsync('DROP TABLE phrases;');
      await database.execAsync('ALTER TABLE phrases_new RENAME TO phrases;');

      await database.execAsync('COMMIT;');
    } catch (migrationError) {
      await database.execAsync('ROLLBACK;');
      throw migrationError;
    }
    // Re-enable FK checks
    await database.execAsync('PRAGMA foreign_keys = ON;');
  }
} catch {
  // Fresh install (tables don't exist yet) -- safe to ignore
}
```

**Also update `ALL_TABLES` in schema.ts** so that fresh installs get the new FK behavior directly:

```typescript
// In CREATE_WORDS, change:
//   screenshot_id   TEXT REFERENCES screenshots(id),
// To:
//   screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,

// In CREATE_PHRASES, change:
//   screenshot_id   TEXT REFERENCES screenshots(id),
// To:
//   screenshot_id   TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
```

### Task 3: Write Tests for Migration

**Files:**
- Create: `src/db/__tests__/migration.test.ts`

**Tests to write:**
1. Fresh install creates `words` table with `ON DELETE SET NULL` in schema SQL
2. Fresh install creates `phrases` table with `ON DELETE SET NULL` in schema SQL
3. Migration SQL constants contain `ON DELETE SET NULL`
4. `MIGRATE_WORDS_SET_NULL` contains all expected columns
5. `MIGRATE_PHRASES_SET_NULL` contains all expected columns

**Step 1:** Write failing tests

```typescript
import { describe, it, expect } from 'vitest';
import { CREATE_WORDS, CREATE_PHRASES, MIGRATE_WORDS_SET_NULL, MIGRATE_PHRASES_SET_NULL } from '@/db/schema';

describe('schema migration: ON DELETE SET NULL', () => {
  it('CREATE_WORDS includes ON DELETE SET NULL', () => {
    expect(CREATE_WORDS).toContain('ON DELETE SET NULL');
  });

  it('CREATE_PHRASES includes ON DELETE SET NULL', () => {
    expect(CREATE_PHRASES).toContain('ON DELETE SET NULL');
  });

  it('MIGRATE_WORDS_SET_NULL contains all word columns', () => {
    expect(MIGRATE_WORDS_SET_NULL).toContain('id');
    expect(MIGRATE_WORDS_SET_NULL).toContain('screenshot_id');
    expect(MIGRATE_WORDS_SET_NULL).toContain('word');
    expect(MIGRATE_WORDS_SET_NULL).toContain('definition_en');
    expect(MIGRATE_WORDS_SET_NULL).toContain('ON DELETE SET NULL');
  });

  it('MIGRATE_PHRASES_SET_NULL contains all phrase columns', () => {
    expect(MIGRATE_PHRASES_SET_NULL).toContain('id');
    expect(MIGRATE_PHRASES_SET_NULL).toContain('screenshot_id');
    expect(MIGRATE_PHRASES_SET_NULL).toContain('original_text');
    expect(MIGRATE_PHRASES_SET_NULL).toContain('ON DELETE SET NULL');
  });
});
```

**Step 2:** Run tests: `CI=true npx vitest run src/db/__tests__/migration.test.ts`
Expected: FAIL (CREATE_WORDS doesn't contain ON DELETE SET NULL yet)

**Step 3:** Apply schema changes from Tasks 1-2.

**Step 4:** Run tests: `CI=true npx vitest run`
Expected: ALL PASS

**Step 5:** Commit

```bash
git add src/db/schema.ts src/db/database.ts src/db/__tests__/migration.test.ts
git commit -m "feat: add ON DELETE SET NULL FK migration for words/phrases tables"
```

---

## Phase 2: Rewrite Delete Functions

> **Exit Criteria:** `deleteScreenshot()` only deletes from `screenshots` table. `deleteAllScreenshots()` only deletes from `screenshots` table. Words, phrases, and quiz data are untouched.

### Task 4: Rewrite deleteScreenshot()

**Files:**
- Modify: `src/services/screenshotService.ts` (lines 35-45)

**Current code (DESTRUCTIVE):**
```typescript
export async function deleteScreenshot(id: string): Promise<void> {
  const db = await getDatabase();
  await db.runAsync(
    'DELETE FROM quiz_results WHERE word_id IN (SELECT id FROM words WHERE screenshot_id = ?)',
    [id],
  );
  await db.runAsync('DELETE FROM words WHERE screenshot_id = ?', [id]);
  await db.runAsync('DELETE FROM phrases WHERE screenshot_id = ?', [id]);
  await db.runAsync('DELETE FROM screenshots WHERE id = ?', [id]);
}
```

**New code (SAFE):**
```typescript
export async function deleteScreenshot(id: string): Promise<void> {
  const db = await getDatabase();
  // Only delete the screenshot. ON DELETE SET NULL in the FK
  // automatically nulls words.screenshot_id and phrases.screenshot_id.
  await db.runAsync('DELETE FROM screenshots WHERE id = ?', [id]);
}
```

That is the entire function. The FK `ON DELETE SET NULL` handles nulling the references automatically at the database level.

### Task 5: Rewrite deleteAllScreenshots()

**Files:**
- Modify: `src/services/screenshotService.ts` (lines 47-54)

**Current code (DESTRUCTIVE):**
```typescript
export async function deleteAllScreenshots(): Promise<void> {
  const db = await getDatabase();
  await db.runAsync('DELETE FROM words');
  await db.runAsync('DELETE FROM phrases');
  await db.runAsync('DELETE FROM quiz_results');
  await db.runAsync('DELETE FROM quiz_sessions');
  await db.runAsync('DELETE FROM screenshots');
}
```

**New code (SAFE):**
```typescript
export async function deleteAllScreenshots(): Promise<void> {
  const db = await getDatabase();
  // Only delete screenshots. ON DELETE SET NULL in the FK
  // automatically nulls screenshot_id in related words/phrases.
  // Words, phrases, quiz_sessions, and quiz_results are preserved.
  await db.runAsync('DELETE FROM screenshots');
}
```

### Task 6: Write Tests for Delete Functions

**Files:**
- Create: `src/services/__tests__/screenshotService.test.ts`

**Tests to write:**
1. `deleteScreenshot` runs exactly 1 SQL statement (DELETE FROM screenshots WHERE id = ?)
2. `deleteScreenshot` does NOT delete from words, phrases, or quiz_results
3. `deleteAllScreenshots` runs exactly 1 SQL statement (DELETE FROM screenshots)
4. `deleteAllScreenshots` does NOT delete from words, phrases, quiz_results, or quiz_sessions

**Step 1:** Write failing tests

```typescript
import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockRunAsync = vi.fn().mockResolvedValue({ changes: 1 });
const mockGetFirstAsync = vi.fn().mockResolvedValue(null);
const mockGetAllAsync = vi.fn().mockResolvedValue([]);
vi.mock('@/db/database', () => ({
  getDatabase: vi.fn().mockResolvedValue({
    runAsync: mockRunAsync,
    getFirstAsync: mockGetFirstAsync,
    getAllAsync: mockGetAllAsync,
  }),
}));
vi.mock('@/db/generateId', () => ({
  generateId: vi.fn().mockReturnValue('test-id'),
}));

describe('screenshotService', () => {
  beforeEach(() => {
    mockRunAsync.mockClear();
  });

  describe('deleteScreenshot', () => {
    it('only deletes from screenshots table', async () => {
      const mod = await import('@/services/screenshotService');
      await mod.deleteScreenshot('s1');
      expect(mockRunAsync).toHaveBeenCalledTimes(1);
      expect(mockRunAsync).toHaveBeenCalledWith(
        'DELETE FROM screenshots WHERE id = ?', ['s1']
      );
    });

    it('does not delete words or quiz_results', async () => {
      const mod = await import('@/services/screenshotService');
      await mod.deleteScreenshot('s1');
      const calls = mockRunAsync.mock.calls.map(c => c[0]);
      expect(calls).not.toContainEqual(expect.stringContaining('words'));
      expect(calls).not.toContainEqual(expect.stringContaining('quiz_results'));
      expect(calls).not.toContainEqual(expect.stringContaining('phrases'));
    });
  });

  describe('deleteAllScreenshots', () => {
    it('only deletes from screenshots table', async () => {
      const mod = await import('@/services/screenshotService');
      await mod.deleteAllScreenshots();
      expect(mockRunAsync).toHaveBeenCalledTimes(1);
      expect(mockRunAsync).toHaveBeenCalledWith('DELETE FROM screenshots');
    });

    it('does not delete words, phrases, quiz data', async () => {
      const mod = await import('@/services/screenshotService');
      await mod.deleteAllScreenshots();
      const calls = mockRunAsync.mock.calls.map(c => c[0]);
      expect(calls).not.toContainEqual(expect.stringContaining('words'));
      expect(calls).not.toContainEqual(expect.stringContaining('phrases'));
      expect(calls).not.toContainEqual(expect.stringContaining('quiz'));
    });
  });
});
```

**Step 2:** Run tests: `CI=true npx vitest run src/services/__tests__/screenshotService.test.ts`
Expected: FAIL (current code runs 4 statements in deleteScreenshot, not 1)

**Step 3:** Apply changes from Tasks 4-5.

**Step 4:** Run tests: `CI=true npx vitest run`
Expected: ALL PASS

**Step 5:** Commit

```bash
git add src/services/screenshotService.ts src/services/__tests__/screenshotService.test.ts
git commit -m "fix: deleteScreenshot no longer cascades to words/phrases/quiz data"
```

---

## Phase 3: Update Existing Tests

> **Exit Criteria:** All 304+ tests pass. No test assumes cascade delete behavior.

### Task 7: Audit Existing Tests for Cascade Assumptions

**Files to check:**
- `src/types/__tests__/database.test.ts` (lines 37, 54-65, 71) -- Tests `screenshot_id` nullability. Already correct.
- `src/services/__tests__/wordService.test.ts` -- Does not test delete cascade. No changes needed.
- `src/services/__tests__/quizService.test.ts` -- Does not reference screenshots. No changes needed.

**Step 1:** Run full test suite: `CI=true npx vitest run`
Expected: ALL PASS

**Step 2:** Run TypeScript check: `npx tsc --noEmit --skipLibCheck`
Expected: 0 errors

**Step 3:** Commit (if any test fixes were needed)

---

## Risks

| Risk | P (1-5) | I (1-5) | Score | Mitigation |
|------|---------|---------|-------|------------|
| Migration fails on existing data | 2 | 5 | 10 | TRANSACTION + ROLLBACK on error; tested with existing data patterns |
| FK check disable/re-enable timing | 2 | 4 | 8 | `PRAGMA foreign_keys = OFF` before migration, `= ON` after; confirmed pattern in SQLite docs |
| quiz_results FK to words.id breaks during table recreation | 3 | 4 | 12 | Disabling FK checks during migration prevents this; quiz_results data is untouched |
| Fresh install gets old schema (no ON DELETE SET NULL) | 1 | 3 | 3 | `CREATE_WORDS` and `CREATE_PHRASES` in `ALL_TABLES` updated to include `ON DELETE SET NULL` |
| `deleteAllScreenshots` called from a future "Clear all data" feature | 2 | 3 | 6 | Rename or add separate `deleteAllData()` function if true nuke is needed later |

---

## Summary of Changes

### Files Modified (3)
| File | Change |
|------|--------|
| `src/db/schema.ts` | Add `ON DELETE SET NULL` to `CREATE_WORDS` and `CREATE_PHRASES`; add `MIGRATE_WORDS_SET_NULL` and `MIGRATE_PHRASES_SET_NULL` constants |
| `src/db/database.ts` | Add migration runner that recreates tables with new FK behavior (idempotent, transactional) |
| `src/services/screenshotService.ts` | Rewrite `deleteScreenshot()` and `deleteAllScreenshots()` to only delete from `screenshots` table |

### Files Created (2)
| File | Purpose |
|------|---------|
| `src/db/__tests__/migration.test.ts` | Tests that schema SQL contains ON DELETE SET NULL |
| `src/services/__tests__/screenshotService.test.ts` | Tests that delete functions only touch screenshots table |

### Files Unchanged
| File | Why |
|------|-----|
| `src/types/database.ts` | `screenshot_id: string \| null` already correct |
| `src/services/wordService.ts` | `saveWord` already passes `screenshotId ?? null` -- no change needed |
| `src/services/phraseService.ts` | `savePhrase` already passes `screenshotId ?? null` -- no change needed |
| `app/ocr-result.tsx` | Still passes `screenshotId` to save functions -- no change needed |
| `app/(tabs)/index.tsx` | Still passes `screenshotId` in route params -- no change needed |
| `src/hooks/useEditMode.ts` | Still calls `deleteScreenshot(id)` -- behavior change is in the service |
| `src/hooks/useRecentScreenshots.ts` | No `screenshot_id` usage |
| `src/services/quizService.ts` | No `screenshot_id` usage |

---

## Success Criteria

- [ ] Deleting a screenshot from "Recent" does NOT delete any words
- [ ] Deleting a screenshot from "Recent" does NOT delete any phrases
- [ ] Deleting a screenshot from "Recent" does NOT delete any quiz_results or quiz_sessions
- [ ] Words that were linked to a deleted screenshot still appear in "My Words"
- [ ] Quiz progress for those words is intact
- [ ] The `screenshot_id` column in words/phrases becomes NULL after screenshot deletion (not missing)
- [ ] Fresh app install creates tables with ON DELETE SET NULL
- [ ] Existing app upgrade migrates tables correctly (data preserved)
- [ ] All tests pass
- [ ] TypeScript compiles cleanly

## Future Considerations (Out of Scope)

- **"Show words from this scan" feature:** Now possible because `screenshot_id` is preserved while the screenshot exists. If the screenshot is deleted, the link is gracefully nulled.
- **"Delete all data" feature:** If a true nuke is needed, create a separate `deleteAllData()` function. `deleteAllScreenshots()` should remain non-destructive.
- **Word deletion:** `deleteWord()` in `wordService.ts` already correctly handles deleting quiz_results for that word. This is the right behavior -- deleting a WORD should cascade to its quiz results (the word no longer exists to quiz on).
