# Project Patterns
<!-- CC10X MEMORY CONTRACT: Do not rename headings. Used as Edit anchors. -->

## User Standards
- Readability over optimization — optimize only when measurable need exists
- Max 150 lines per file — no exceptions, split when approaching limit
- One component/hook/service per file
- Use design patterns where they reduce complexity
- All standards documented in CLAUDE.md at project root

## Architecture Patterns
- Everything on-device except GPT call: ML Kit OCR + expo-sqlite local, only word/phrase sent to OpenAI
- No backend, no auth, no server — v1 is personal single-device only
- UNIQUE constraint on words.word replaces word_cache — dedup is natural

## Code Conventions
- Theme: Nebula (deep space glassmorphism)
- Background: #08060f with animated floating gradient orbs (purple #6d28d9, pink #ec4899, blue #0ea5e9)
- Cards: frosted glass (rgba white + backdrop-filter: blur)
- Primary accent: #c084fc (purple), secondary: #38bdf8 (sky blue), tertiary: #f472b6 (pink)
- Hero text: gradient text (purple → blue → pink)
- Status dots: pink (#f472b6) = new, blue (#38bdf8) = learning, green (#4ade80) = mastered
- Font: Exo 2 (body), Noto Sans Hebrew (Hebrew text)
- All cards use backdrop-filter: blur + rgba backgrounds — no solid card backgrounds

## File Structure
- Design tokens: `src/constants/design.ts` — import colors/spacing/radii/shadows/fonts/fontSize
- Types: `src/types/database.ts` (DB entities), `src/types/gpt.ts` (API response types)
- DB schema: `src/db/schema.ts` — SQL CREATE statements, `ALL_TABLES` array
- DB singleton: `src/db/database.ts` — `getDatabase()` returns singleton with WAL mode
- ID generator: `src/db/generateId.ts` — `generateId()` for primary keys
- GPT services: `src/services/enrichWord.ts`, `src/services/enrichPhrase.ts`
- CRUD services: `src/services/wordService.ts`, `src/services/phraseService.ts`, `src/services/screenshotService.ts`
- Font hook: `src/hooks/useLoadFonts.ts`
- Fonts: `assets/fonts/Exo2-Variable.ttf`, `assets/fonts/NotoSansHebrew-Variable.ttf`
- Components: `src/components/*.tsx` — GlassCard, StatusBadge, Button, FloatingOrb, NebulaBackground, ScreenContainer, WordCard, PhraseCard, Toast, TappableText, BottomSheet, TabSwitcher, ActionMenu, WordListItem, PhraseListItem, Flashcard, ChoiceButton, QuizSummary, OrbitingSpark, ScanCircle, StatsRow, LanguageTile, LanguagePickerGrid, LanguagePairDisplay
- Toast hook: `src/hooks/useToast.ts`
- Words hook: `src/hooks/useWords.ts`
- Phrases hook: `src/hooks/usePhrases.ts`
- Image picker: `src/services/imagePicker.ts`
- OCR service: `src/services/ocrService.ts`
- Text parser: `src/utils/textParser.ts`
- Word lookup hook: `src/hooks/useWordLookup.ts`
- Recent screenshots hook: `src/hooks/useRecentScreenshots.ts`
- Quiz setup hook: `src/hooks/useQuizSetup.ts`
- Quiz engine hook: `src/hooks/useQuiz.ts`
- Quiz DB service: `src/services/quizService.ts`
- Screen styles: `src/screens/*Styles.ts` (split from screens for 150-line limit)
- Tab screens: `app/(tabs)/index.tsx` (Home), `app/(tabs)/words.tsx`, `app/(tabs)/quiz.tsx`
- OCR Result screen: `app/ocr-result.tsx`
- Flashcard quiz screen: `app/quiz/flashcard.tsx`
- Multiple choice quiz screen: `app/quiz/multiple-choice.tsx`
- Root layout: `app/_layout.tsx` (font gate + onboarding redirect + NebulaBackground)
- Tab layout: `app/(tabs)/_layout.tsx` (3-tab Ionicons)
- Onboarding layout: `app/onboarding/_layout.tsx` (bare Stack, no header)
- Onboarding screens: `app/onboarding/source-language.tsx`, `app/onboarding/target-language.tsx`
- Settings screen: `app/settings.tsx` (pushed from home gear icon)
- Settings language change: `app/settings/language.tsx` (reuses LanguagePickerGrid)
- Test mocks: `src/__mocks__/react-native.ts`, `src/__mocks__/react-native-reanimated.ts`, `src/__mocks__/react-native-safe-area-context.ts`

## Testing Patterns
- Test runner: vitest (v4.1.3) — `CI=true npx vitest run` for non-watch mode
- Test location: `src/<domain>/__tests__/<file>.test.ts`
- Path alias `@/` resolves in tests via vitest.config.ts alias
- Type-only test files still pass (no runtime imports for interfaces)
- Mock fetch globally: `const mockFetch = vi.fn(); global.fetch = mockFetch;`
- RN component tests: mock react-native, react-native-reanimated, react-native-safe-area-context in vitest.config.ts aliases
- RN component tests: test exported styles/constants/functions — not rendering (no RN runtime in Node)
- Mocks live in `src/__mocks__/` — StyleSheet.create passthrough, Platform stub, Animated stub

## Common Gotchas
- Onboarding redirect guard: appState must transition to 'ready' after markOnboardingComplete() — redirect useEffect re-fires on segment changes, so stale appState causes infinite redirect loop (app/_layout.tsx lines 38-44)
- expo-sqlite must be mocked in vitest.config.ts aliases (src/__mocks__/expo-sqlite.ts) — components using useLanguage transitively import expo-sqlite via LanguageContext -> languageStorage -> database
- textParser cleanWord must use Unicode regex `/[\p{P}\p{S}\p{Z}]+/u` (not ASCII) for multi-language support
- textParser splitIntoWords must detect CJK chars (`/[\u3000-\u9fff\uac00-\ud7af]/`) and split per character (no spaces)
- QuizDirection enum: `source_to_target` / `target_to_source` (not en_to_he / he_to_en)
- Word/Phrase dedup must scope to language pair: WHERE word = ? AND source_lang = ? AND target_lang = ?
- DB migration MUST use explicit column mapping (not SELECT *) when renaming columns
- Orbit animation: transform order MUST be [rotate, translateY] — rotate sets angle, translateY moves to radius. Reversing causes spin-in-place, not orbit. (Source: docs/research/2026-04-10-rn-orbit-animation.md)
- Orbit animation: dot must be positioned at CENTER of parent (not edge) — transforms move it to orbit path
- FloatingOrb now has optional opacity/rangeX/rangeY props — defaults 0.3/40/30 for backward compat
- Vitest needs `__DEV__: true` in `define` config for Expo modules (expo/src/async-require/setup.ts checks __DEV__)
- Dimensions.get must be mocked in react-native mock (add to src/__mocks__/react-native.ts)
- numberOfLines is a Text prop, NOT a StyleSheet property — never put it in StyleSheet.create
- Screen style files split to separate *Styles.ts files when screen + styles would exceed 150 lines
- Hook tests must mock transitive native dependencies (expo-sqlite via services) with vi.mock
- Google Fonts only provides variable-weight TTF (not static weights) — use Exo2-Variable.ttf and NotoSansHebrew-Variable.ttf
- @react-native-ml-kit/text-recognition requires --legacy-peer-deps due to React 19 peer dep conflict
- Expo Dev Build required (not Expo Go) — ML Kit needs native module
- API key in .env as EXPO_PUBLIC_OPENAI_API_KEY — acceptable, app never published
- Phrases table is separate from words — no definition, no status, no quiz eligibility
- expo-sqlite uses 0/1 for booleans (no native bool type)
- GPT model name: gpt-5.4-nano (not gpt-4 or gpt-3.5)
- RN borders: overflow:hidden+borderRadius does NOT clip on Android without renderToHardwareTextureAndroid (Source: docs/research/2026-04-08-rn-borders-web.md)
- RN borders: expo-image borderRadius unreliable on Android — always use wrapper View (Source: docs/research/2026-04-08-rn-borders-web.md)
- RN borders: borderRadius:'50%' crashes Android API 35 — use SIZE/2 (Source: docs/research/2026-04-08-rn-borders-web.md)
- RN borders: non-integer borderRadius causes faded artifact in RN 0.76 — always use Math.round() (Source: docs/research/2026-04-08-rn-borders-web.md)
- RN borders: boxShadow only works when New Architecture is enabled — verify newArchEnabled:true in app.json (Source: docs/research/2026-04-08-rn-borders-web.md)

## API Patterns
- [None established yet]

## Error Handling
- GPT services: check `response.ok` before `response.json()`, throw `GPT API error: {status}`
- GPT services: AbortController with 15s timeout on all fetch calls — `signal: controller.signal`
- ocrService: returns `{ text, error? }` object — never swallows errors silently
- Hooks exposing async data MUST expose `error` state (not just `isLoading`)
- Catch blocks: always `catch (e)` with `e instanceof Error ? e.message : fallback` — never bare `catch {}`
- Race condition guard: useRef counter pattern for async hooks (increment on call, check after resolve)
- GPT services: validate API key at call time via `getApiKey()`, not just module load
- GPT services: wrap `JSON.parse` in try/catch, validate required fields before returning
- GPT retry policy: retry network errors + 5xx + 429; do NOT retry 400/401/403/404
- DB singleton: cache the Promise (not the resolved db) to prevent race conditions
- DB singleton: reset `dbPromise = null` on init failure so next call retries
- DB: `PRAGMA foreign_keys = ON;` in migrations — required for FK enforcement

## Dependencies
- Expo (React Native) — Expo Dev Build required for ML Kit (not Expo Go)
- @react-native-ml-kit/text-recognition — on-device OCR
- expo-sqlite — local SQLite, no server
- OpenAI GPT-5.4 Nano — word enrichment + phrase translation, called directly with EXPO_PUBLIC_OPENAI_API_KEY

## Project SKILL_HINTS
- cc10x:frontend-patterns  <!-- detected React Native / Expo -->
