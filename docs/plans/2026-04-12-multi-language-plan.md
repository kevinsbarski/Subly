# Multi-Language Support — Implementation Plan

## Overview
Add support for any source→target language pair. Currently hardcoded English→Hebrew.
User selects language pair during onboarding, changeable in settings.

## Critical Constraint
**Phases 1-5 are ATOMIC — must be one commit.** Phase 1 renames DB columns that Phases 2-5 still reference. Deploying Phase 1 alone crashes the app.

---

## Phase 1 — DB Migration + Types (4 files modified)

### Schema Changes
- Rename: `word_he` → `word_target`, `definition_en` → `definition`, `translation_he` → `translation`
- Add: `source_lang TEXT NOT NULL DEFAULT 'en'`, `target_lang TEXT NOT NULL DEFAULT 'he'`
- Change UNIQUE: `UNIQUE(word)` → `UNIQUE(word, source_lang, target_lang)`

### Migration SQL (explicit column mapping — NOT SELECT *)
```sql
PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS words_v2 (
  id TEXT PRIMARY KEY,
  screenshot_id TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  word TEXT NOT NULL,
  word_target TEXT DEFAULT '',
  definition TEXT NOT NULL,
  translation TEXT NOT NULL,
  examples TEXT NOT NULL,
  source_lang TEXT NOT NULL DEFAULT 'en',
  target_lang TEXT NOT NULL DEFAULT 'he',
  status TEXT DEFAULT 'new' CHECK (status IN ('new','learning','mastered')),
  created_at TEXT DEFAULT (datetime('now')),
  UNIQUE(word, source_lang, target_lang)
);

INSERT INTO words_v2 (id, screenshot_id, word, word_target, definition, translation, examples, source_lang, target_lang, status, created_at)
  SELECT id, screenshot_id, word, word_he, definition_en, translation_he, examples, 'en', 'he', status, created_at FROM words;

DROP TABLE words;
ALTER TABLE words_v2 RENAME TO words;

CREATE TABLE IF NOT EXISTS phrases_v2 (
  id TEXT PRIMARY KEY,
  screenshot_id TEXT REFERENCES screenshots(id) ON DELETE SET NULL,
  original_text TEXT NOT NULL,
  translation TEXT NOT NULL,
  context_note TEXT,
  source_lang TEXT NOT NULL DEFAULT 'en',
  target_lang TEXT NOT NULL DEFAULT 'he',
  created_at TEXT DEFAULT (datetime('now'))
);

INSERT INTO phrases_v2 (id, screenshot_id, original_text, translation, context_note, source_lang, target_lang, created_at)
  SELECT id, screenshot_id, original_text, translation_he, context_note, 'en', 'he', created_at FROM phrases;

DROP TABLE phrases;
ALTER TABLE phrases_v2 RENAME TO phrases;

COMMIT;
PRAGMA foreign_keys = ON;
```

### Stale Migration Fix
Update `MIGRATE_WORDS_SET_NULL` and `MIGRATE_PHRASES_SET_NULL` constants in schema.ts to use new column names. The migration detection in database.ts checks `sqlite_master` DDL — ensure it detects the new schema correctly.

### Type Updates
**src/types/database.ts:**
- `word_he` → `word_target`, `definition_en` → `definition`, `translation_he` → `translation`
- Add: `source_lang: string`, `target_lang: string`

**src/types/gpt.ts:**
- `word_he` → `word_target`, `definition_en` → `definition`, `translation_he` → `translation`

### Files
- `src/db/schema.ts` — new DDL, migration constants, update stale migrations
- `src/db/database.ts` — new migration block with detection
- `src/types/database.ts` — Word/Phrase interface renames + new fields
- `src/types/gpt.ts` — EnrichWordResponse/EnrichPhraseResponse renames

---

## Phase 2 — Language Context + Data (5 files created, 1 modified)

### New: src/constants/languages.ts
Language registry with 20 supported languages:
```typescript
interface LanguageConfig {
  code: string;        // ISO 639-1 (en, he, ja, ko, zh, ar, etc.)
  name: string;        // English name
  nativeName: string;  // Name in that language
  flag: string;        // Emoji flag
  isRtl: boolean;
  fontFamily: string;  // Font name for this script
  script: string;      // latin, hebrew, arabic, cjk, devanagari, thai
}
```
Latin-script languages (es, fr, de, it, pt, tr, pl, nl, sv) reuse Exo2.

### New: src/services/languageStorage.ts
SQLite `settings` table for persistence (no new dependencies):
```sql
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
```
Functions: `loadLanguagePair()`, `saveLanguagePair()`, `isOnboardingComplete()`, `markOnboardingComplete()`

### New: src/contexts/LanguageContext.tsx
React Context providing:
```typescript
interface LanguageContextValue {
  sourceLang: string;
  targetLang: string;
  sourceConfig: LanguageConfig;
  targetConfig: LanguageConfig;
  setLanguagePair: (source: string, target: string) => Promise<void>;
  isReady: boolean;
}
```
Default: `en→he` (preserves existing behavior).

### New: src/hooks/useLanguage.ts
Context consumer hook.

### Modify: app/_layout.tsx
Wrap `<Slot />` with `<LanguageProvider>`. Add onboarding redirect: if `isOnboardingComplete()` returns false, `<Redirect href="/onboarding" />`.

---

## Phase 3 — GPT Services + Cache Scoping (8 files modified)

### GPT Prompt Changes
**enrichWord.ts — buildPrompt becomes dynamic:**
```
For the ${sourceLangName} word "${word}" from this subtitle: "${subtitleText}"
Return JSON only:
{
  "word_target": "The single ${targetLangName} word translation",
  "definition": "1-2 sentence definition in ${sourceLangName}",
  "translation": "1-2 sentence ${targetLangName} explanation",
  "examples": ["example 1", "example 2", "example 3"]
}
```

**enrichPhrase.ts — buildPrompt becomes dynamic:**
```
Translate this subtitle sentence to ${targetLangName}...
```

### Cache Lookup — MUST scope to language pair
**enrichWord.ts:** `WHERE word = ? AND source_lang = ? AND target_lang = ? COLLATE NOCASE`
**wordService.ts saveWord():** Same — dedup check must include language pair
**wordService.ts getWords():** Add optional `sourceLang`/`targetLang` filter params
**phraseService.ts:** Same pattern for `savePhrase()` and `getPhrases()`

### Hook Updates (MISSED in original plan — added from review)
**useWordLookup.ts:** Call `useLanguage()` internally, pass lang params to `enrichWord()`
**useHomeLookup.ts:** Call `useLanguage()` internally, pass lang params to `enrichWord()` and `saveWord()`

### Files
- `src/services/enrichWord.ts`
- `src/services/enrichPhrase.ts`
- `src/services/wordService.ts`
- `src/services/phraseService.ts`
- `src/hooks/useWordLookup.ts`
- `src/hooks/useHomeLookup.ts`

---

## Phase 4 — Components + Text Parser (9 files modified)

### Text Parser Fix (CRITICAL — from review)
**src/utils/textParser.ts:**
- `cleanWord()`: Replace ASCII regex `[a-zA-Z0-9]` with Unicode-aware: `/^[\p{P}\p{S}\p{Z}]+/u` and `/[\p{P}\p{S}\p{Z}]+$/u`
- `splitIntoWords()`: For CJK text (no spaces), use character-level splitting. Detect CJK via regex `/[\u3000-\u9fff\uac00-\ud7af]/`. If CJK detected, split per character/morpheme. Otherwise, keep whitespace split.

### Component Prop Renames
Every component with Hebrew-specific props/fields:

| Component | Changes |
|-----------|---------|
| `WordCard.tsx` | `wordHe`→`wordTarget`, `definitionEn`→`definition`, `translationHe`→`translation`. Dynamic font/RTL from `useLanguage()`. |
| `Flashcard.tsx` | `wordHe`→`wordTarget`, `translationHe`→`translation`. Dynamic font/RTL. |
| `WordListItem.tsx` | `word.word_he`→`word.word_target`, `word.translation_he`→`word.translation`. Dynamic font/RTL. |
| `PhraseListItem.tsx` | `phrase.translation_he`→`phrase.translation`. Dynamic font/RTL. |
| `PhraseCard.tsx` | `translationHe`→`translation`. Dynamic font/RTL. |
| `ChoiceButton.tsx` | `language?: 'he'\|'en'` → `isRtl?: boolean; fontFamily?: string` |
| `MultipleChoiceScreenStyles.ts` | Rename `questionTextHe`→`questionTextTarget`, remove `fonts.hebrew` |

### Dynamic Font/RTL Pattern
Components call `useLanguage()` and apply inline overrides:
```typescript
const { targetConfig } = useLanguage();
// ...
style={[styles.targetWord, {
  fontFamily: targetConfig.fontFamily,
  writingDirection: targetConfig.isRtl ? 'rtl' : 'ltr',
  textAlign: targetConfig.isRtl ? 'right' : 'left',
}]}
```

### Design Token Updates
**src/constants/design.ts:**
- `colors.textHebrew` → `colors.textTarget` (keeps same value)
- `fonts.hebrew` → `fonts.target` (value comes from context at runtime, token is default)

---

## Phase 5 — Quiz System (7 files modified)

### QuizDirection Rename
`'en_to_he' | 'he_to_en'` → `'source_to_target' | 'target_to_source'`

### useQuiz.ts — getLabel()
```typescript
if (direction === 'target_to_source') return w.word;
return w.word_target || w.translation;
```

### Screen Updates
- `app/(tabs)/quiz.tsx` — dynamic labels: `strings.sourceToTarget(sourceName, targetName)`
- `app/quiz/multiple-choice.tsx` — direction rename, ChoiceButton prop change
- `app/quiz/flashcard.tsx` — Flashcard prop renames
- `app/(tabs)/words.tsx` — filter words/phrases by active language pair
- `app/(tabs)/index.tsx` — WordCard prop renames
- `app/ocr-result.tsx` — saveWord/savePhrase pass lang pair

---

## Phase 6 — Onboarding + Settings (11 created, 2 modified)

### New Files
- `app/onboarding/_layout.tsx` — bare layout
- `app/onboarding/index.tsx` — welcome screen
- `app/onboarding/source-language.tsx` — "I'm learning from..." + language grid
- `app/onboarding/target-language.tsx` — "I speak..." + language grid (pre-filled from device locale via expo-localization)
- `app/(tabs)/settings.tsx` — settings tab
- `app/settings/_layout.tsx` — settings sub-screen layout
- `app/settings/language.tsx` — language change screen
- `src/components/LanguagePickerGrid.tsx` — reusable language grid
- `src/components/LanguageTile.tsx` — single tile (flag + names)
- `src/screens/SettingsScreenStyles.ts`
- `src/screens/OnboardingScreenStyles.ts`

### Modified
- `app/(tabs)/_layout.tsx` — add 4th Settings tab (icon: `settings-outline`)
- `app/_layout.tsx` — onboarding redirect logic

### Onboarding Detection
`languageStorage.ts` checks `SELECT value FROM settings WHERE key = 'onboarding_complete'`
Root layout: `if (!onboardingComplete && isReady) → <Redirect href="/onboarding" />`

---

## Phase 7 — Font Loading (1 created, 2 modified)

### Strategy
- **Always bundled** (~1.75MB): Exo2, NotoSansHebrew, NotoSansArabic, NotoSansThai
- **Lazy-loaded from CDN** (5-10MB each, one-time): NotoSansJP, NotoSansKR, NotoSansSC

### New: src/hooks/useTargetFont.ts
Reads `targetConfig.fontFamily` from context. If font not loaded (`!Font.isLoaded(fontFamily)`), downloads from CDN using `expo-file-system`, caches locally, then calls `Font.loadAsync()`.

### Static Asset Map
```typescript
const FONT_ASSET_MAP: Record<string, number> = {
  'NotoSansHebrew': require('../../assets/fonts/NotoSansHebrew-Variable.ttf'),
  'NotoSansArabic': require('../../assets/fonts/NotoSansArabic-Variable.ttf'),
  'NotoSansThai': require('../../assets/fonts/NotoSansThai-Variable.ttf'),
};
// CJK fonts loaded from CDN, not bundled
```

---

## Phase 8 — Strings + Tests (1 created, ~24 modified)

### Strings Changes (src/constants/strings.ts)
Static Hebrew strings → dynamic templates:
```typescript
labelSource: (code: string) => code.toUpperCase(),
labelTarget: (code: string) => code.toUpperCase(),
sourceToTarget: (s: string, t: string) => `${s} → ${t}`,
targetToSource: (t: string, s: string) => `${t} → ${s}`,
sourceToTargetDesc: (s: string, t: string) => `See a ${s} word, pick the correct ${t} translation`,
targetToSourceDesc: (t: string, s: string) => `See a ${t} word, pick the correct ${s} translation`,
flashcardsDesc: 'See the word, flip to reveal translation + definition',
```

Remove: `labelHe`, `labelEn`, `enToHe`, `heToEn`, `enToHeDesc`, `heToEnDesc`
Add: onboarding strings (may need `src/constants/onboardingStrings.ts` if over 150 lines)

### Test Updates (16 files)
Every test file with Hebrew references must be updated:
1. `enrichWord.test.ts`, `enrichWordErrors.test.ts`
2. `enrichPhrase.test.ts`, `enrichPhraseErrors.test.ts`
3. `database.test.ts`, `schema.test.ts`
4. `gpt.test.ts`, `database.test.ts` (types)
5. `WordCard.test.ts`, `Flashcard.test.ts`, `ChoiceButton.test.ts`
6. `WordListItem.test.ts`, `PhraseListItem.test.ts`, `PhraseCard.test.ts`
7. `strings.test.ts`, `design.test.ts`
8. `useWordLookup.test.ts`

---

## Totals

| Metric | Count |
|--------|-------|
| New files | 22 |
| Modified files | ~37 |
| Test files to update | 16 |
| New dependency | 0 (expo-file-system already in SDK) |

## Risk Summary

| Risk | Mitigation |
|------|-----------|
| Phases 1-5 must be atomic | One commit, one deployment |
| DB column rename breaks SELECT * | Explicit column mapping in migration SQL |
| Stale migration constants | Update to new column names |
| textParser strips non-Latin chars | Unicode-aware regex |
| CJK has no word spaces | Character-level splitting for CJK |
| CJK fonts are 5-10MB each | Lazy-load from CDN, cache locally |
| 16 test files break | Update in Phase 8 alongside source |
| Home screen at 142 lines | May need style extraction |

## Design References
- UI demo: `demo-language-picker.html` (onboarding + settings + auto-detect)
- Research: `docs/research/2026-04-11-backend-architecture-scaling.md`
- Research: `docs/research/2026-04-11-language-locale-context-web.md`
- Research: `docs/research/2026-04-11-app-store-publishing-web.md`
