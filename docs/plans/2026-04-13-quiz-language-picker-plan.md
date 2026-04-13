# Quiz Language Picker — Implementation Plan

## Overview
When tapping multiple-choice quiz, show a BottomSheet listing all language pairs with 4+ non-mastered words. Each pair shows two direction options (Source→Target, Target→Source). If only one pair qualifies, skip the picker and go straight to quiz.

## Phase 1 — New DB Query (1 file modified)

### wordService.ts
Add `getQuizEligiblePairs()`:
```sql
SELECT source_lang, target_lang, COUNT(*) as count
FROM words WHERE status != 'mastered'
GROUP BY source_lang, target_lang HAVING count >= 4
```
Returns: `Array<{ source_lang: string; target_lang: string; count: number }>`

## Phase 2 — Hook Update (1 file modified)

### useQuizSetup.ts
- Add `eligiblePairs` to the return value (call `getQuizEligiblePairs()`)
- `canMultipleChoice` becomes `eligiblePairs.length > 0` (any pair has 4+ words)
- `canFlashcard` stays per-active-pair (flashcards only need 1 word)
- Keep `wordCount` for the active pair (used by flashcards)

## Phase 3 — Quiz Screen Redesign (1 file modified)

### quiz.tsx
- Keep Flashcards card as-is (uses active pair)
- Replace the two direction cards with ONE "Multiple Choice" card
- When tapped:
  - If `eligiblePairs.length === 1`: navigate directly (same as today, with that pair's langs as params)
  - If `eligiblePairs.length > 1`: open a BottomSheet showing eligible pairs
- BottomSheet content: list of pairs, each with two tappable rows:
  - `🇺🇸 English → 🇮🇱 Hebrew` (source_to_target)
  - `🇮🇱 Hebrew → 🇺🇸 English` (target_to_source)
- Tapping a row navigates to `/quiz/multiple-choice` with params: `{ direction, sourceLang, targetLang }`

## Phase 4 — Multiple Choice Screen (1 file modified)

### multiple-choice.tsx
- Read `sourceLang`/`targetLang` from route params (fallback to context if not provided)
- Derive RTL/font from `getLanguageConfig(sourceLang/targetLang)` instead of context
- Pass params to `useQuiz(mode, direction, sourceLang, targetLang)`

## Phase 5 — useQuiz Update (1 file modified)

### useQuiz.ts
- Accept optional `sourceLang`/`targetLang` params (override context)
- Pass to `getWords(sourceLang, targetLang)` — already supports this

## Phase 6 — Strings + Tests (2 files modified)

### strings.ts
- Add: `multipleChoice: 'Multiple Choice'`
- Add: `chooseLanguagePair: 'Choose a language pair'`
- Add: `multipleChoiceDesc: 'Pick the correct translation from 4 options'`

### Tests
- Update quiz-related tests for new flow

## Files Summary

| File | Change |
|------|--------|
| `src/services/wordService.ts` | Add `getQuizEligiblePairs()` |
| `src/hooks/useQuizSetup.ts` | Add `eligiblePairs`, update `canMultipleChoice` |
| `app/(tabs)/quiz.tsx` | One MC card + BottomSheet picker |
| `app/quiz/multiple-choice.tsx` | Read lang pair from route params |
| `src/hooks/useQuiz.ts` | Accept optional lang pair params |
| `src/constants/strings.ts` | New strings |

## Risks
- Quiz screen must stay under 150 lines — BottomSheet content may need extraction to a component
- `quiz_sessions` table has no lang pair columns — quiz history won't track which pair (acceptable for now)
- Flashcard screen unchanged — still uses active pair only
