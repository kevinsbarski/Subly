# Subly Implementation Plan

> **For Claude:** REQUIRED: Follow this plan task-by-task. Each task is a discrete unit of work.
> **Design:** See `docs/plans/2026-04-07-subtitlevocab-design.md` for full specification.
> **Border Guide:** See `docs/plans/2026-04-08-rn-borders-plan.md` for border/shadow patterns.
> **Coding Standards:** See `CLAUDE.md` for file rules, naming, structure.

**Goal:** Build Subly, a personal vocabulary learning app that captures English words from anime subtitle screenshots via OCR, enriches them with GPT (definition + Hebrew translation + examples), stores locally, and quizzes.

**Architecture:** On-device only. ML Kit OCR for text extraction, expo-sqlite for storage, direct GPT-5.4 Nano API calls for word enrichment. No backend, no auth, no server. Expo Dev Build (not Expo Go) required for ML Kit native module.

**Tech Stack:** Expo (React Native), TypeScript, expo-sqlite, @react-native-ml-kit/text-recognition, OpenAI GPT-5.4 Nano, Expo Router (file-based routing)

**Prerequisites:** macOS with Xcode + Android Studio (for Dev Build), Node.js 18+, OpenAI API key

---

## Relevant Codebase Files

### Design References
- `docs/plans/2026-04-07-subtitlevocab-design.md` — Full app spec, DB schema, GPT integration, user flows, UI mockups
- `docs/plans/2026-04-08-rn-borders-plan.md` — Per-component border/shadow implementation patterns
- `docs/research/2026-04-08-rn-borders-web.md` — React Native border platform gotchas
- `CLAUDE.md` — Coding standards (150 line max, modularity, naming, structure)

### Patterns to Follow (Once Created)
- `src/constants/design.ts` (Task 1.2) — All design tokens. Import from here, never hardcode.
- `src/db/schema.ts` (Task 1.4) — DB table creation SQL
- `src/db/database.ts` (Task 1.5) — DB singleton + migration runner
- `src/services/enrichWord.ts` (Task 1.6) — GPT word enrichment pattern
- `src/components/GlassCard.tsx` (Task 2.1) — Base card pattern for all frosted glass cards

### Theme: Nebula
- Background: `#08060f` (deep space)
- Animated floating orbs: purple `#6d28d9`, pink `#ec4899`, blue `#0ea5e9`
- Cards: frosted glass — `rgba(255,255,255,0.08)` + `backdrop-filter: blur`
- Primary: `#c084fc` (purple), Secondary: `#38bdf8` (sky blue), Tertiary: `#f472b6` (pink)
- Hero text: gradient (purple to blue to pink)
- Status: pink `#f472b6` = new, blue `#38bdf8` = learning, green `#4ade80` = mastered
- Font: Exo 2 (body), Noto Sans Hebrew (Hebrew)

---

## Phase 1: Project Setup

> **Exit Criteria:** Expo Dev Build runs on simulator/device. SQLite database creates tables on first launch. GPT enrichWord returns a definition when called with a test word. All design tokens centralized.

---

### Task 1.1: Initialize Expo Project

**Files:**
- Create: `app.json` (Expo config)
- Create: `tsconfig.json` (TypeScript config)
- Create: `package.json` (dependencies)
- Create: `.env` (API key — gitignored)
- Create: `.gitignore`
- Create: `babel.config.js`

**Steps:**

1. Run `npx create-expo-app@latest Subly --template blank-typescript` from the parent directory of the project (or inside the existing Subly folder if restructuring). Since the Subly folder already exists with docs, run from INSIDE `/Users/kevinsbarski/Desktop/projects/Subly` — you may need to init into a temp folder and move files, OR use `npx create-expo-app@latest . --template blank-typescript` if supported.

2. Install core dependencies:
```bash
npx expo install expo-sqlite expo-image expo-image-picker expo-font
npm install @react-native-ml-kit/text-recognition
npm install expo-router expo-linking expo-constants expo-status-bar
npm install react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-screens
```

3. Configure `app.json`:
```json
{
  "expo": {
    "name": "Subly",
    "slug": "subly",
    "version": "1.0.0",
    "orientation": "portrait",
    "newArchEnabled": true,
    "scheme": "subly",
    "plugins": [
      "expo-router",
      "expo-sqlite",
      "expo-font",
      "expo-image-picker"
    ]
  }
}
```

4. Create `.env`:
```
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-key-here
```

5. Add `.env` to `.gitignore`

6. Set up path aliases in `tsconfig.json`:
```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

7. Create the project structure directories:
```bash
mkdir -p src/{components,screens,hooks,services,db,constants,types,utils}
```

**Acceptance Criteria:**
- `npx expo start` launches without errors
- `newArchEnabled: true` in app.json
- Path alias `@/` resolves to `src/`
- `.env` file exists and is gitignored

---

### Task 1.2: Design Tokens (Nebula Theme)

**Files:**
- Create: `src/constants/design.ts`

**Dependencies:** Task 1.1 (project exists)

**Steps:**

1. Create the centralized design tokens file. This is THE source of truth for all visual values. No component should hardcode colors, spacing, radii, or shadows.

```typescript
// src/constants/design.ts — ALL visual tokens for Nebula theme
// Reference: docs/plans/2026-04-08-rn-borders-plan.md Section 7

export const colors = {
  // Nebula background
  background: '#08060f',

  // Floating orb colors (for animated background)
  orbPurple: '#6d28d9',
  orbPink: '#ec4899',
  orbBlue: '#0ea5e9',

  // Accent colors
  primary: '#c084fc',      // purple
  secondary: '#38bdf8',    // sky blue
  tertiary: '#f472b6',     // pink

  // Glass card backgrounds
  glassBg: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.12)',
  glassBgHeavy: 'rgba(255,255,255,0.12)',

  // Text
  textPrimary: '#f8fafc',    // near-white
  textSecondary: 'rgba(248,250,252,0.7)',
  textMuted: 'rgba(248,250,252,0.4)',
  textHebrew: '#e2e8f0',

  // Status colors
  statusNew: '#f472b6',       // pink
  statusLearning: '#38bdf8',  // blue
  statusMastered: '#4ade80',  // green

  // Semantic
  error: '#f87171',
  success: '#4ade80',

  // Borders
  border: 'rgba(255,255,255,0.12)',
  separator: 'rgba(255,255,255,0.06)',

  // Button backgrounds
  buttonPrimary: '#c084fc',
  buttonSecondaryBorder: 'rgba(192,132,252,0.4)',

  // Tab bar
  tabBarBg: 'rgba(8,6,15,0.95)',
  tabBarBorder: 'rgba(255,255,255,0.08)',
  tabBarActive: '#c084fc',
  tabBarInactive: 'rgba(248,250,252,0.4)',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 100,
  sheet: 24,
} as const;

export const shadows = {
  card: '0 4 16 0 rgba(0,0,0,0.3)',
  cardHeavy: '0 8 24 0 rgba(0,0,0,0.4)',
  sheet: '0 -4 20 0 rgba(0,0,0,0.4)',
  button: '0 2 8 0 rgba(192,132,252,0.25)',
  glow: '0 0 20 0 rgba(192,132,252,0.15)',
} as const;

export const fonts = {
  body: 'Exo2',
  hebrew: 'NotoSansHebrew',
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 28,
  hero: 36,
} as const;
```

**Acceptance Criteria:**
- File is under 100 lines
- All theme values from design doc are present
- Exports are `as const` for type safety
- Colors match Nebula decisions: background `#08060f`, primary `#c084fc`, etc.

---

### Task 1.3: TypeScript Types

**Files:**
- Create: `src/types/database.ts`
- Create: `src/types/gpt.ts`

**Dependencies:** Task 1.1

**Steps:**

1. Create database entity types matching the SQL schema from the design doc:

```typescript
// src/types/database.ts
export interface Screenshot {
  id: string;
  raw_text: string;
  source: string | null;
  created_at: string;
}

export interface Word {
  id: string;
  screenshot_id: string | null;
  word: string;
  definition_en: string;
  translation_he: string;
  examples: string; // JSON string of string[]
  status: 'new' | 'learning' | 'mastered';
  created_at: string;
}

export type WordStatus = Word['status'];

export interface Phrase {
  id: string;
  screenshot_id: string | null;
  original_text: string;
  translation_he: string;
  context_note: string | null;
  created_at: string;
}

export interface QuizSession {
  id: string;
  mode: 'flashcard' | 'multiple_choice';
  score: number;
  total: number;
  completed: number; // 0 or 1 (SQLite boolean)
  created_at: string;
}

export interface QuizResult {
  id: string;
  session_id: string;
  word_id: string;
  correct: number; // 0 or 1 (SQLite boolean)
  created_at: string;
}
```

2. Create GPT response types:

```typescript
// src/types/gpt.ts
export interface EnrichWordResponse {
  definition_en: string;
  translation_he: string;
  examples: string[];
}

export interface EnrichPhraseResponse {
  translation_he: string;
  context_note: string;
}

export interface EnrichedWord extends EnrichWordResponse {
  from_cache: boolean;
}
```

**Acceptance Criteria:**
- Types match the SQL schema in design doc exactly
- SQLite booleans typed as `number` (0/1)
- `examples` in Word is `string` (JSON), in GPT response is `string[]`
- Status union type matches CHECK constraint: `'new' | 'learning' | 'mastered'`

---

### Task 1.4: Database Schema

**Files:**
- Create: `src/db/schema.ts`

**Dependencies:** Task 1.1

**Steps:**

1. Create the schema file with all CREATE TABLE statements matching the design doc:

```typescript
// src/db/schema.ts
// SQL schema matching: docs/plans/2026-04-07-subtitlevocab-design.md

export const CREATE_SCREENSHOTS = `
CREATE TABLE IF NOT EXISTS screenshots (
  id          TEXT PRIMARY KEY,
  raw_text    TEXT NOT NULL,
  source      TEXT,
  created_at  TEXT DEFAULT (datetime('now'))
);`;

export const CREATE_WORDS = `
CREATE TABLE IF NOT EXISTS words (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id),
  word            TEXT NOT NULL UNIQUE,
  definition_en   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  examples        TEXT NOT NULL,
  status          TEXT DEFAULT 'new'
                  CHECK (status IN ('new', 'learning', 'mastered')),
  created_at      TEXT DEFAULT (datetime('now'))
);`;

export const CREATE_QUIZ_SESSIONS = `
CREATE TABLE IF NOT EXISTS quiz_sessions (
  id          TEXT PRIMARY KEY,
  mode        TEXT NOT NULL
              CHECK (mode IN ('flashcard', 'multiple_choice')),
  score       INTEGER DEFAULT 0,
  total       INTEGER NOT NULL,
  completed   INTEGER DEFAULT 0,
  created_at  TEXT DEFAULT (datetime('now'))
);`;

export const CREATE_QUIZ_RESULTS = `
CREATE TABLE IF NOT EXISTS quiz_results (
  id          TEXT PRIMARY KEY,
  session_id  TEXT REFERENCES quiz_sessions(id),
  word_id     TEXT REFERENCES words(id),
  correct     INTEGER NOT NULL,
  created_at  TEXT DEFAULT (datetime('now'))
);`;

export const CREATE_PHRASES = `
CREATE TABLE IF NOT EXISTS phrases (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id),
  original_text   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  context_note    TEXT,
  created_at      TEXT DEFAULT (datetime('now'))
);`;

export const ALL_TABLES = [
  CREATE_SCREENSHOTS,
  CREATE_WORDS,
  CREATE_QUIZ_SESSIONS,
  CREATE_QUIZ_RESULTS,
  CREATE_PHRASES,
];
```

**Acceptance Criteria:**
- SQL matches design doc schema exactly (including UNIQUE on words.word)
- Uses `IF NOT EXISTS` for idempotent creation
- `ALL_TABLES` array exported for migration runner
- Under 70 lines

---

### Task 1.5: Database Initialization

**Files:**
- Create: `src/db/database.ts`
- Create: `src/db/generateId.ts`

**Dependencies:** Task 1.4 (schema), Task 1.1 (expo-sqlite installed)

**Steps:**

1. Create ID generator:

```typescript
// src/db/generateId.ts
// Simple UUID-like ID generator for primary keys
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
}
```

2. Create database singleton with migration runner:

```typescript
// src/db/database.ts
import * as SQLite from 'expo-sqlite';
import { ALL_TABLES } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('subly.db');
  await runMigrations(db);
  return db;
}

async function runMigrations(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync('PRAGMA journal_mode = WAL;');
  for (const sql of ALL_TABLES) {
    await database.execAsync(sql);
  }
}
```

**Acceptance Criteria:**
- `getDatabase()` returns singleton — calling twice returns same instance
- All 5 tables created on first call
- WAL mode enabled for better performance
- Under 30 lines each file

---

### Task 1.6: GPT Enrich Word Service

**Files:**
- Create: `src/services/enrichWord.ts`

**Dependencies:** Task 1.3 (types), Task 1.5 (database)

**Steps:**

1. Implement the `enrichWord` function following the design doc pattern. This checks local DB first (UNIQUE constraint = natural cache), then calls GPT-5.4 Nano.

Key implementation details from design doc:
- Check `words` table first with COLLATE NOCASE
- If found, return existing with `from_cache: true`
- If not found, call GPT with `response_format: { type: 'json_object' }`
- Parse JSON response, return typed result
- On error: retry once, then throw

```typescript
// src/services/enrichWord.ts
// Reference: docs/plans/2026-04-07-subtitlevocab-design.md "GPT-5.4 Nano Integration"
```

The service must:
- Accept `word: string` and `subtitleText: string`
- Return `EnrichedWord` (definition_en, translation_he, examples[], from_cache)
- Use `EXPO_PUBLIC_OPENAI_API_KEY` from env
- Model: `gpt-5.4-nano`
- Prompt: exact prompt from design doc requesting JSON with definition_en, translation_he, examples
- Parse with try/catch, retry once on failure
- Throw clear error on second failure

**Acceptance Criteria:**
- Returns cached word if exists (no API call)
- Makes GPT call for new words with correct prompt
- Retries once on failure
- Under 80 lines
- Response typed as `EnrichedWord`

---

### Task 1.7: GPT Enrich Phrase Service

**Files:**
- Create: `src/services/enrichPhrase.ts`

**Dependencies:** Task 1.3 (types)

**Steps:**

1. Implement `enrichPhrase` following the design doc. No caching (phrases aren't checked for duplicates).

Key details:
- Trim to 500 chars if phrase is too long (error handling from design doc)
- Model: `gpt-5.4-nano`
- Returns: `translation_he` + `context_note`
- Retry once on failure

```typescript
// src/services/enrichPhrase.ts
// Reference: docs/plans/2026-04-07-subtitlevocab-design.md "Whole phrase translation"
```

**Acceptance Criteria:**
- Trims input to 500 chars
- Returns `EnrichPhraseResponse` typed result
- Retries once on failure
- Under 60 lines

---

### Task 1.8: Database Query Services

**Files:**
- Create: `src/services/wordService.ts`
- Create: `src/services/phraseService.ts`
- Create: `src/services/screenshotService.ts`

**Dependencies:** Task 1.5 (database), Task 1.3 (types)

**Steps:**

1. Create word CRUD operations:
```typescript
// src/services/wordService.ts
// Functions: saveWord, getWords, getWordById, updateWordStatus, deleteWord, getWordCount
```

2. Create phrase CRUD operations:
```typescript
// src/services/phraseService.ts
// Functions: savePhrase, getPhrases, deletePhrase
```

3. Create screenshot operations:
```typescript
// src/services/screenshotService.ts
// Functions: saveScreenshot, getRecentScreenshots
```

Each service:
- Imports `getDatabase` from `@/db/database`
- Imports `generateId` from `@/db/generateId`
- Uses typed return values from `@/types/database`
- try/catch on every DB call
- `saveWord` must handle UNIQUE constraint gracefully (return existing if duplicate)

**Acceptance Criteria:**
- Each file under 80 lines
- All CRUD operations for words, phrases, screenshots
- `saveWord` returns existing word on UNIQUE conflict (no error)
- `getWords` returns newest first (ORDER BY created_at DESC)
- `updateWordStatus` accepts WordStatus type

---

### Task 1.9: Load Custom Fonts

**Files:**
- Create: `src/hooks/useLoadFonts.ts`
- Create: `assets/fonts/` directory (download Exo 2 and Noto Sans Hebrew)

**Dependencies:** Task 1.1 (expo-font installed)

**Steps:**

1. Download Exo 2 (Regular, SemiBold, Bold) and Noto Sans Hebrew (Regular, SemiBold) font files into `assets/fonts/`.

2. Create font loading hook:
```typescript
// src/hooks/useLoadFonts.ts
import { useFonts } from 'expo-font';

export function useLoadFonts() {
  const [loaded, error] = useFonts({
    'Exo2-Regular': require('../../assets/fonts/Exo2-Regular.ttf'),
    'Exo2-SemiBold': require('../../assets/fonts/Exo2-SemiBold.ttf'),
    'Exo2-Bold': require('../../assets/fonts/Exo2-Bold.ttf'),
    'NotoSansHebrew-Regular': require('../../assets/fonts/NotoSansHebrew-Regular.ttf'),
    'NotoSansHebrew-SemiBold': require('../../assets/fonts/NotoSansHebrew-SemiBold.ttf'),
  });
  return { loaded, error };
}
```

**Acceptance Criteria:**
- Font files exist in `assets/fonts/`
- Hook returns `{ loaded, error }`
- App can conditionally render based on font loading state

---

## Phase 2: Foundation (Shared Components + Navigation)

> **Exit Criteria:** App has tab navigation (Home, My Words, Quiz). All shared UI components render correctly with Nebula theme. Glass cards, buttons, badges, and animated background are visible.

---

### Task 2.1: Glass Card Component

**Files:**
- Create: `src/components/GlassCard.tsx`

**Dependencies:** Task 1.2 (design tokens)

**Steps:**

1. Build the base frosted glass card used throughout the app. This is the foundation component — every card in Subly uses this.

Implementation requirements:
- `rgba(255,255,255,0.08)` background
- `borderWidth: 1`, `borderColor: rgba(255,255,255,0.12)`
- `borderRadius` from design tokens (default `radii.lg` = 16)
- `borderCurve: 'continuous'` (squircle on iOS)
- `boxShadow` from design tokens
- `overflow: 'hidden'`
- `renderToHardwareTextureAndroid` on the View
- Accept `children`, optional `style` override, optional `variant` ('default' | 'prominent')

Props interface:
```typescript
interface GlassCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'default' | 'prominent';
}
```

**Acceptance Criteria:**
- Renders frosted glass appearance on both platforms
- Android clipping works (renderToHardwareTextureAndroid)
- Under 60 lines
- Uses design tokens, no hardcoded values

---

### Task 2.2: Status Badge Component

**Files:**
- Create: `src/components/StatusBadge.tsx`

**Dependencies:** Task 1.2 (design tokens)

**Steps:**

1. Small pill badge showing word status with color coding.
- Uses `radii.pill` (100) for pill shape
- Colors from design tokens: `statusNew` (pink), `statusLearning` (blue), `statusMastered` (green)
- White text, Exo 2 SemiBold, fontSize.xs
- No shadow (too small, would be visual noise)

Props: `{ status: WordStatus }`

**Acceptance Criteria:**
- Three distinct colors for new/learning/mastered
- Pill shape on any text length
- Under 45 lines

---

### Task 2.3: Button Component

**Files:**
- Create: `src/components/Button.tsx`

**Dependencies:** Task 1.2 (design tokens)

**Steps:**

1. Pressable button with two variants: primary (solid purple) and secondary (outlined).
- Uses `Pressable` with `style` callback for pressed state
- Primary: `colors.buttonPrimary` background, white text, `shadows.button` boxShadow
- Secondary: transparent background, `colors.buttonSecondaryBorder` border, purple text
- Pressed state: `opacity: 0.75`
- `borderRadius: radii.md` (12)
- `borderCurve: 'continuous'`
- Accepts `onPress`, `label`, `variant`, `disabled`, `loading`
- When loading: show ActivityIndicator, disable press

**Acceptance Criteria:**
- Both variants render correctly
- Pressed state visually distinct
- Disabled state reduces opacity further
- Loading state shows spinner
- Under 70 lines

---

### Task 2.4: Animated Background (Nebula Orbs)

**Files:**
- Create: `src/components/NebulaBackground.tsx`
- Create: `src/components/FloatingOrb.tsx`

**Dependencies:** Task 1.2 (design tokens), react-native-reanimated installed

**Steps:**

1. Create `FloatingOrb.tsx` — a single animated gradient circle:
- Receives `color`, `size`, `initialX`, `initialY`, `duration`
- Uses Reanimated `useSharedValue` + `withRepeat` + `withTiming` for slow floating animation
- Renders as a View with `borderRadius: size / 2`, `backgroundColor: color`, `opacity: 0.3`
- Applies blur effect (or just soft opacity — blur may not work on all Android)
- Under 50 lines

2. Create `NebulaBackground.tsx` — positions 3 orbs on the screen:
- Purple orb (top-left area), pink orb (center-right), blue orb (bottom-left)
- Each floats slowly in a different pattern
- Fills entire screen with `position: 'absolute'`, `zIndex: -1`
- Background color: `colors.background` (#08060f)
- Under 50 lines

**Acceptance Criteria:**
- Three colored orbs float slowly across screen
- Background is deep space dark (#08060f)
- Does not interfere with content above it (absolute positioned, behind content)
- Smooth 60fps animation via Reanimated

---

### Task 2.5: Tab Navigation Setup (Expo Router)

**Files:**
- Create: `app/_layout.tsx` (root layout)
- Create: `app/(tabs)/_layout.tsx` (tab layout)
- Create: `app/(tabs)/index.tsx` (Home tab — placeholder)
- Create: `app/(tabs)/words.tsx` (My Words tab — placeholder)
- Create: `app/(tabs)/quiz.tsx` (Quiz tab — placeholder)

**Dependencies:** Task 1.1 (expo-router installed), Task 1.2 (design tokens), Task 1.9 (fonts), Task 2.4 (NebulaBackground)

**Steps:**

1. Create root layout with font loading gate and NebulaBackground:
```typescript
// app/_layout.tsx
// - Loads fonts via useLoadFonts
// - Shows splash/loading until fonts ready
// - Wraps children in NebulaBackground
// - Sets StatusBar to light (white text on dark background)
```

2. Create tab layout with three tabs:
```typescript
// app/(tabs)/_layout.tsx
// - Home (icon: house), My Words (icon: book), Quiz (icon: brain/lightning)
// - Tab bar styling: colors.tabBarBg, colors.tabBarBorder top border
// - Active tint: colors.tabBarActive (purple), inactive: colors.tabBarInactive
// - No shadow on tab bar
```

3. Create placeholder screens (just a centered title text in each):
- `index.tsx`: "Home" text
- `words.tsx`: "My Words" text
- `quiz.tsx`: "Quiz" text

**Acceptance Criteria:**
- Three tabs visible at bottom with icons
- Tab bar uses Nebula dark theme
- Tapping tabs switches screens
- NebulaBackground visible behind all screens
- Fonts loaded before content shows
- Under 60 lines per file

---

### Task 2.6: Screen Container Component

**Files:**
- Create: `src/components/ScreenContainer.tsx`

**Dependencies:** Task 1.2 (design tokens)

**Steps:**

1. Wrapper component for screen content:
- SafeAreaView with flex: 1
- Transparent background (NebulaBackground shows through from root layout)
- Optional `scrollable` prop: wraps children in ScrollView
- Consistent padding: `spacing.lg` horizontal

**Acceptance Criteria:**
- Safe area insets respected on all devices
- Scrollable variant works
- Under 40 lines

---

### Task 2.7: Word Card Component (Definition Display)

**Files:**
- Create: `src/components/WordCard.tsx`

**Dependencies:** Task 2.1 (GlassCard), Task 2.2 (StatusBadge), Task 1.2 (design tokens)

**Steps:**

1. Full definition card for a word (used in both the "slide up" flow and My Words detail view). Matches the UI mockup from design doc (Word Review section).

Display sections:
- Word title (large, `colors.textPrimary`, Exo 2 Bold)
- English definition (prefixed with flag or "EN:" label)
- Hebrew translation (Noto Sans Hebrew font, `colors.textHebrew`)
- Separator line
- 3 example sentences (bulleted list)
- Close button (X) in top-right corner

Props:
```typescript
interface WordCardProps {
  word: string;
  definitionEn: string;
  translationHe: string;
  examples: string[];
  status?: WordStatus;
  onClose?: () => void;
  showActions?: boolean;
  onSave?: () => void;
  onSkip?: () => void;
}
```

Uses GlassCard as the container. If `showActions` is true, shows Save/Skip buttons at bottom.

**Acceptance Criteria:**
- Matches design doc mockup layout
- Hebrew text uses Noto Sans Hebrew font
- Examples render as bulleted list
- Close button works
- Save/Skip buttons show when `showActions` is true
- Under 90 lines (split styles to separate file if needed)

---

### Task 2.8: Phrase Card Component

**Files:**
- Create: `src/components/PhraseCard.tsx`

**Dependencies:** Task 2.1 (GlassCard), Task 1.2 (design tokens)

**Steps:**

1. Phrase translation card matching the design doc mockup (Phrase section in Word Review).

Display sections:
- "Phrase" header
- Original English text
- Separator
- Hebrew translation (Noto Sans Hebrew)
- Context note (italicized, muted text)
- Close button (X)
- Optional "Save phrase" button

Props:
```typescript
interface PhraseCardProps {
  originalText: string;
  translationHe: string;
  contextNote: string;
  onClose?: () => void;
  showSave?: boolean;
  onSave?: () => void;
}
```

**Acceptance Criteria:**
- Matches design doc phrase card mockup
- Hebrew text uses correct font
- Under 70 lines

---

### Task 2.9: Toast / Notification Component

**Files:**
- Create: `src/components/Toast.tsx`
- Create: `src/hooks/useToast.ts`

**Dependencies:** Task 1.2 (design tokens), react-native-reanimated

**Steps:**

1. Simple toast notification for error/success messages:
- Slides down from top of screen
- Auto-dismisses after 3 seconds
- Red background for errors, green for success
- Glass-style with blur

2. `useToast` hook:
- Returns `{ showToast, ToastComponent }`
- `showToast(message: string, type: 'error' | 'success')`
- Mount `ToastComponent` at root layout level

**Acceptance Criteria:**
- Toast appears and disappears with animation
- Error and success variants visually distinct
- Auto-dismisses
- Under 60 lines for component, 30 lines for hook

---

## Phase 3: Core Flow (Screenshot to Saved Word)

> **Exit Criteria:** User can pick a screenshot from gallery, see extracted text with tappable words, tap a word to get GPT definition, and save it to database. User can also translate full phrases. This is the primary value flow of the app.

---

### Task 3.1: Image Picker Integration

**Files:**
- Create: `src/services/imagePicker.ts`

**Dependencies:** Task 1.1 (expo-image-picker installed)

**Steps:**

1. Wrap expo-image-picker for gallery selection:
- Request permissions
- Open gallery, image only
- Return URI of selected image (or null if cancelled)
- No camera needed (screenshots come from gallery)

**Acceptance Criteria:**
- Requests and handles permissions gracefully
- Returns image URI or null
- Under 30 lines

---

### Task 3.2: ML Kit OCR Service

**Files:**
- Create: `src/services/ocrService.ts`

**Dependencies:** Task 1.1 (@react-native-ml-kit/text-recognition installed)

**Steps:**

1. Wrap ML Kit text recognition:
- Accept image URI
- Run on-device OCR
- Return extracted text string (all text blocks joined)
- Return null if no text found
- Handle errors gracefully

**Acceptance Criteria:**
- Returns extracted text from screenshot
- Returns null when no text detected (not an error)
- Under 30 lines

---

### Task 3.3: Tappable Text Component

**Files:**
- Create: `src/components/TappableText.tsx`
- Create: `src/utils/textParser.ts`

**Dependencies:** Task 1.2 (design tokens)

**Steps:**

1. Create `textParser.ts`:
- Function: `splitIntoWords(text: string): string[]`
- Splits on whitespace, preserves punctuation attached to words
- Strips leading/trailing special chars for lookup but preserves display form

2. Create `TappableText.tsx`:
- Renders extracted subtitle text where each word is independently tappable
- Tapped word highlights briefly (purple underline or background flash)
- Props: `{ text: string, onWordTap: (word: string) => void }`
- Uses `<Text>` with nested `<Text onPress>` for each word
- Words separated by spaces

**Acceptance Criteria:**
- Each word is tappable
- Visual feedback on tap (color change)
- Punctuation displays correctly but clean word sent to callback
- Under 60 lines each file

---

### Task 3.4: OCR Result Screen

**Files:**
- Create: `app/ocr-result.tsx` (or `app/(tabs)/ocr-result.tsx` depending on navigation)
- Create: `src/hooks/useWordLookup.ts`

**Dependencies:** Task 3.3 (TappableText), Task 1.6 (enrichWord), Task 1.7 (enrichPhrase), Task 2.7 (WordCard), Task 2.8 (PhraseCard), Task 2.9 (Toast)

**Steps:**

1. Create `useWordLookup.ts` hook:
- Manages state for word/phrase lookup flow
- `lookupWord(word, subtitleText)` — calls enrichWord, manages loading/result state
- `lookupPhrase(phraseText)` — calls enrichPhrase, manages loading/result state
- Returns: `{ isLoading, wordResult, phraseResult, lookupWord, lookupPhrase, clearResult }`
- Under 50 lines

2. Create OCR Result screen:
- Receives extracted text + screenshot ID via route params
- Displays text using TappableText component
- "Translate phrase" button below text
- When word tapped: shows loading indicator, then WordCard slides up from bottom
- When phrase tapped: shows loading indicator, then PhraseCard slides up
- WordCard has Save/Skip buttons
- Save button: calls wordService.saveWord, shows success toast
- Can continue tapping more words after saving/skipping
- Back button to return to Home

**Acceptance Criteria:**
- Tapping a word triggers GPT lookup and shows definition
- Tapping "Translate phrase" translates full text
- Save works and word appears in My Words
- Already-saved words show instantly (from cache)
- Error states show toast
- Under 100 lines for screen (split hook logic out)

---

### Task 3.5: Home Screen Implementation

**Files:**
- Modify: `app/(tabs)/index.tsx` (replace placeholder)
- Create: `src/hooks/useRecentScreenshots.ts`

**Dependencies:** Task 3.1 (imagePicker), Task 3.2 (ocrService), Task 1.8 (screenshotService, wordService), Task 2.1 (GlassCard), Task 2.3 (Button), Task 2.6 (ScreenContainer)

**Steps:**

1. Create `useRecentScreenshots.ts`:
- Loads recent screenshots from DB
- Returns `{ screenshots, wordCount, refresh }`
- Under 30 lines

2. Implement Home screen matching design doc mockup:
- "Subly" title at top
- Large "Pick Screenshot" button (primary variant)
- When tapped: opens gallery picker, runs OCR, navigates to OCR Result screen
- Shows loading state during OCR processing
- "Recent" section: horizontal scroll of recent screenshot cards (text preview + word count)
- "Saved: X words" counter at bottom
- If no text extracted: show "No subtitle detected" toast

Navigation flow on button tap:
1. `imagePicker.pickImage()` returns URI
2. `ocrService.extractText(uri)` returns text
3. `screenshotService.saveScreenshot({ raw_text: text })` saves to DB
4. Navigate to OCR Result screen with text + screenshot ID

**Acceptance Criteria:**
- Pick Screenshot button opens gallery
- OCR runs and navigates to result screen
- Recent screenshots shown (or empty state if none)
- Word count shown
- Under 90 lines

---

### Task 3.6: Bottom Sheet Component

**Files:**
- Create: `src/components/BottomSheet.tsx`

**Dependencies:** Task 1.2 (design tokens), react-native-reanimated, react-native-gesture-handler

**Steps:**

1. Reusable bottom sheet for sliding up word/phrase cards:
- Slides up from bottom with spring animation
- Dark overlay behind (tappable to dismiss)
- Rounded top corners (`radii.sheet` = 24)
- Glass-style background
- Drag handle at top
- Swipe down to dismiss
- `boxShadow` upward shadow from design tokens

Props:
```typescript
interface BottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
}
```

**Acceptance Criteria:**
- Smooth slide-up/slide-down animation
- Overlay dismisses on tap
- Swipe down gesture works
- Under 80 lines

---

## Phase 4: My Words Screen

> **Exit Criteria:** User can view all saved words and phrases in separate tabs. Words show status badges. Tapping a word shows its full definition. Long-press allows status change or deletion.

---

### Task 4.1: My Words Screen — Words Tab

**Files:**
- Modify: `app/(tabs)/words.tsx` (replace placeholder)
- Create: `src/hooks/useWords.ts`
- Create: `src/components/WordListItem.tsx`

**Dependencies:** Task 1.8 (wordService), Task 2.2 (StatusBadge), Task 2.6 (ScreenContainer), Task 1.2 (design tokens)

**Steps:**

1. Create `useWords.ts` hook:
- Fetches all words from DB, ordered by created_at DESC
- Returns `{ words, isLoading, refresh, deleteWord, updateStatus }`
- Under 40 lines

2. Create `WordListItem.tsx`:
- Row component: word text + StatusBadge + chevron
- Glass-style separator between items (not borderBottom — use View separator)
- Pressable: onPress opens detail, onLongPress opens action menu
- Under 50 lines

3. Implement Words tab on My Words screen:
- Tab switcher at top: "Words" | "Phrases" (using segment control or custom tabs)
- FlatList of WordListItem
- Empty state: "No words saved yet. Screenshot a subtitle to get started!"
- Pull-to-refresh
- Tapping a word: navigate to word detail or show bottom sheet with WordCard

**Acceptance Criteria:**
- Words listed newest first with status badges
- Empty state when no words
- Pull-to-refresh works
- Tap shows full definition
- Under 80 lines for screen

---

### Task 4.2: My Words Screen — Phrases Tab

**Files:**
- Create: `src/components/PhraseListItem.tsx`
- Create: `src/hooks/usePhrases.ts`

**Dependencies:** Task 1.8 (phraseService), Task 2.6 (ScreenContainer), Task 1.2 (design tokens)

**Steps:**

1. Create `usePhrases.ts` hook:
- Fetches all phrases from DB
- Returns `{ phrases, isLoading, refresh, deletePhrase }`
- Under 30 lines

2. Create `PhraseListItem.tsx`:
- Row: truncated original text + Hebrew preview
- Pressable: onPress shows PhraseCard in bottom sheet
- onLongPress: delete option
- Under 45 lines

3. Add Phrases tab to the My Words screen (from Task 4.1):
- Same structure as Words tab but with phrase data
- Empty state: "No phrases saved yet."

**Acceptance Criteria:**
- Phrases listed newest first
- Tap shows full phrase card
- Long press allows deletion
- Under 50 lines for list component

---

### Task 4.3: Tab Switcher Component

**Files:**
- Create: `src/components/TabSwitcher.tsx`

**Dependencies:** Task 1.2 (design tokens)

**Steps:**

1. Custom segmented control for Words/Phrases tabs:
- Two buttons side by side
- Active tab: purple background (glassmorphism), white text
- Inactive tab: transparent, muted text
- Animated indicator that slides between tabs
- Glass container wrapping both tabs

Props:
```typescript
interface TabSwitcherProps {
  tabs: string[];
  activeIndex: number;
  onTabChange: (index: number) => void;
}
```

**Acceptance Criteria:**
- Visual indicator shows active tab
- Smooth transition between tabs
- Under 60 lines

---

### Task 4.4: Long-Press Action Menu

**Files:**
- Create: `src/components/ActionMenu.tsx`

**Dependencies:** Task 1.2 (design tokens), Task 2.1 (GlassCard)

**Steps:**

1. Simple action sheet/menu for long-press actions:
- For words: "Mark as Learning", "Mark as Mastered", "Delete"
- For phrases: "Delete"
- Appears as a modal/bottom sheet
- Glass-style card with action buttons

Props:
```typescript
interface ActionMenuProps {
  visible: boolean;
  onDismiss: () => void;
  actions: Array<{ label: string; onPress: () => void; destructive?: boolean }>;
}
```

**Acceptance Criteria:**
- Shows action options
- Destructive actions in red/error color
- Dismisses on backdrop tap
- Under 60 lines

---

## Phase 5: Quiz System

> **Exit Criteria:** User can take flashcard and multiple-choice quizzes. Scores are tracked. Words auto-promote through statuses (new -> learning -> mastered) based on correct answers.

---

### Task 5.1: Quiz Mode Selection Screen

**Files:**
- Modify: `app/(tabs)/quiz.tsx` (replace placeholder)
- Create: `src/hooks/useQuizSetup.ts`

**Dependencies:** Task 1.8 (wordService), Task 2.1 (GlassCard), Task 2.3 (Button), Task 2.6 (ScreenContainer)

**Steps:**

1. Create `useQuizSetup.ts`:
- Checks how many words are available for quiz (words with status != 'mastered', or all words)
- Returns `{ wordCount, canStartQuiz }`
- Minimum 4 words needed for multiple choice (3 distractors + 1 correct)
- Under 25 lines

2. Implement quiz selection screen:
- Two large cards: "Flashcard" and "Multiple Choice"
- Each card shows icon + description + word count available
- Disabled state if not enough words
- Tapping navigates to quiz screen with selected mode
- Empty state if fewer than 1 word saved

**Acceptance Criteria:**
- Shows both quiz mode options
- Disables multiple choice if < 4 words
- Shows word count
- Under 70 lines

---

### Task 5.2: Quiz Engine Hook

**Files:**
- Create: `src/hooks/useQuiz.ts`
- Create: `src/services/quizService.ts`

**Dependencies:** Task 1.8 (wordService), Task 1.3 (types)

**Steps:**

1. Create `quizService.ts`:
- `createQuizSession(mode, total)` — creates session in DB
- `saveQuizResult(sessionId, wordId, correct)` — saves individual result
- `completeQuizSession(sessionId, score)` — marks session complete
- `getWordCorrectCount(wordId)` — counts correct answers for status progression
- Under 60 lines

2. Create `useQuiz.ts` hook — the brain of the quiz:
- Accepts `mode: 'flashcard' | 'multiple_choice'`
- Selects random words from DB (prioritize 'new' and 'learning' words)
- For multiple choice: generates 4 options per question (1 correct + 3 random distractors)
- Manages current question index, score, answers
- `answerQuestion(correct: boolean)` — records result, advances
- `getMultipleChoiceOptions()` — returns shuffled options for current question
- Auto-promotes word status after 3 correct answers:
  - new -> learning (3 correct across all sessions)
  - learning -> mastered (3 more correct across all sessions)
- Returns: `{ currentWord, questionIndex, totalQuestions, score, isComplete, answerQuestion, options }`
- Under 80 lines

**Acceptance Criteria:**
- Randomly selects quiz words
- Tracks score
- Multiple choice generates 4 options with exactly 1 correct
- Word status promotion works (3 correct = advance)
- Under 80 lines per file

---

### Task 5.3: Flashcard Quiz Screen

**Files:**
- Create: `app/quiz/flashcard.tsx`
- Create: `src/components/Flashcard.tsx`

**Dependencies:** Task 5.2 (useQuiz), Task 2.1 (GlassCard), Task 1.2 (design tokens), react-native-reanimated

**Steps:**

1. Create `Flashcard.tsx` component:
- Front: English word (large, centered)
- Back: Hebrew translation + English definition
- Tap to flip with 3D rotation animation (Reanimated)
- Uses GlassCard prominent variant
- Under 70 lines

2. Create flashcard quiz screen:
- Progress indicator: "8 / 20" at top
- Close button (X) to exit quiz
- Flashcard in center
- Two buttons at bottom: "Wrong" (left, red-ish) and "Got it" (right, green-ish)
- Matches the UI mockup from design doc
- On last question: show score summary

**Acceptance Criteria:**
- Card flips with smooth animation
- Progress tracks correctly
- Wrong/Got it buttons record answers
- Score summary at end
- Under 80 lines for screen

---

### Task 5.4: Multiple Choice Quiz Screen

**Files:**
- Create: `app/quiz/multiple-choice.tsx`
- Create: `src/components/ChoiceButton.tsx`

**Dependencies:** Task 5.2 (useQuiz), Task 2.1 (GlassCard), Task 1.2 (design tokens)

**Steps:**

1. Create `ChoiceButton.tsx`:
- A single answer option button
- Default: glass-style border
- Correct: green border + background flash
- Wrong: red border + background flash
- Under 45 lines

2. Create multiple choice screen:
- English word at top (question)
- 4 Hebrew translation options below
- Tapping an option: immediately shows correct/wrong feedback
- Brief delay (1s) then auto-advance to next question
- Progress indicator and close button like flashcard
- Score summary at end

**Acceptance Criteria:**
- 4 options shown, exactly 1 correct
- Visual feedback on selection (green/red)
- Auto-advances after feedback
- Under 80 lines for screen

---

### Task 5.5: Quiz Score Summary

**Files:**
- Create: `src/components/QuizSummary.tsx`

**Dependencies:** Task 2.1 (GlassCard), Task 2.3 (Button), Task 1.2 (design tokens)

**Steps:**

1. End-of-quiz summary card:
- Large score display: "15 / 20" with percentage
- Words that were promoted (status changed) listed
- "Play Again" button
- "Back to Home" button
- Celebratory visual if score > 80% (sparkle effect or color change)

**Acceptance Criteria:**
- Score displayed prominently
- Shows promotions (words that changed status)
- Navigation buttons work
- Under 70 lines

---

## Phase 6: Polish

> **Exit Criteria:** App feels finished. Animations are smooth. Error states are handled gracefully. Empty states guide the user. App icon and splash screen are branded.

---

### Task 6.1: Empty States

**Files:**
- Create: `src/components/EmptyState.tsx`

**Dependencies:** Task 1.2 (design tokens)

**Steps:**

1. Reusable empty state component:
- Icon (customizable)
- Title text
- Subtitle/description text
- Optional action button

Props:
```typescript
interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}
```

Usage contexts:
- Home (no screenshots): "Take a screenshot of subtitles to get started"
- My Words (no words): "Words you save will appear here"
- My Words (no phrases): "Translated phrases will appear here"
- Quiz (not enough words): "Save at least 4 words to start quizzing"

**Acceptance Criteria:**
- Works for all 4 contexts above
- Visually consistent with Nebula theme
- Under 50 lines

---

### Task 6.2: Loading States

**Files:**
- Create: `src/components/LoadingOverlay.tsx`
- Create: `src/components/SkeletonCard.tsx`

**Dependencies:** Task 1.2 (design tokens), react-native-reanimated

**Steps:**

1. `LoadingOverlay.tsx` — full-screen semi-transparent overlay with spinner:
- For blocking operations (OCR processing, saving)
- Centered ActivityIndicator with message text
- Under 30 lines

2. `SkeletonCard.tsx` — shimmer placeholder for cards:
- Glass-style card shape with animated shimmer
- For word list loading states
- Under 40 lines

**Acceptance Criteria:**
- Loading overlay blocks interaction
- Skeleton shows while data loads
- Smooth shimmer animation

---

### Task 6.3: Error Handling Polish

**Files:**
- Modify: `src/services/enrichWord.ts` (add retry logic if not already)
- Modify: `src/services/enrichPhrase.ts` (add retry logic)
- Create: `src/utils/networkCheck.ts`

**Dependencies:** Task 1.6, Task 1.7

**Steps:**

1. Create `networkCheck.ts`:
- Simple function to check if device has internet connection
- Returns boolean
- Under 15 lines

2. Ensure all GPT services follow the error handling table from design doc:
- ML Kit no text: "No subtitle detected" toast + suggest manual entry
- GPT timeout: retry once, then "Try again" toast
- Malformed JSON: retry with stricter prompt
- Word already saved: return cached (already handled by UNIQUE)
- Phrase too long: trim to 500 chars
- No internet: "Lookup needs internet" toast

**Acceptance Criteria:**
- Every error scenario from design doc handled
- User always sees feedback (no silent failures)
- Retry logic in place for GPT calls

---

### Task 6.4: App Icon and Splash Screen

**Files:**
- Create: `assets/icon.png` (1024x1024)
- Create: `assets/splash.png` (or use splash screen config)
- Modify: `app.json` (icon + splash config)

**Dependencies:** Task 1.1

**Steps:**

1. Design app icon:
- Deep space background (#08060f or dark purple gradient)
- Stylized "S" or subtitle-related icon
- Purple/blue/pink accent colors from Nebula theme
- 1024x1024 PNG

2. Configure splash screen in app.json:
- Background color: `#08060f`
- Resize mode: 'contain'
- Nebula-themed splash image

**Acceptance Criteria:**
- App icon visible on home screen
- Splash screen shows on launch with Nebula branding
- No white flash on startup (dark background matches theme)

---

### Task 6.5: Smooth Animations

**Files:**
- Modify: `src/components/BottomSheet.tsx` (spring physics tuning)
- Create: `src/components/FadeIn.tsx`
- Modify: `src/components/Flashcard.tsx` (flip animation tuning)

**Dependencies:** react-native-reanimated, existing components

**Steps:**

1. Create `FadeIn.tsx` — wrapper that fades children in on mount:
- Reanimated entering animation
- Configurable duration and delay
- Under 25 lines

2. Tune BottomSheet spring physics:
- Damping, stiffness, mass values for satisfying slide-up
- Test on device for feel

3. Tune Flashcard flip:
- 3D perspective transform
- 300ms duration
- Smooth easing

4. Add FadeIn to list items for staggered appearance

**Acceptance Criteria:**
- All animations feel smooth and intentional
- No jank on mid-range devices
- Under 25 lines for FadeIn

---

### Task 6.6: Manual Text Entry Fallback

**Files:**
- Create: `src/components/ManualTextInput.tsx`

**Dependencies:** Task 1.2 (design tokens), Task 2.1 (GlassCard)

**Steps:**

1. When OCR fails or extracts no text, offer manual entry:
- Text input with glass-style border
- Placeholder: "Type the subtitle text here..."
- Submit button
- Routes to same OCR Result screen with manually entered text

**Acceptance Criteria:**
- Accessible when OCR returns no text
- Glass-themed input matches app style
- Under 50 lines

---

### Task 6.7: First Launch Onboarding

**Files:**
- Create: `src/components/OnboardingScreen.tsx`
- Create: `src/hooks/useFirstLaunch.ts`

**Dependencies:** Task 1.2 (design tokens), Task 2.3 (Button)

**Steps:**

1. Create `useFirstLaunch.ts`:
- Checks AsyncStorage for `hasLaunched` flag
- Returns `{ isFirstLaunch, completeOnboarding }`
- Under 20 lines

2. Create `OnboardingScreen.tsx`:
- 2-3 simple screens explaining the app flow:
  - Screen 1: "Screenshot subtitles from your favorite shows"
  - Screen 2: "Tap words to learn definitions and Hebrew translations"
  - Screen 3: "Quiz yourself to master new vocabulary"
- Swipeable or button-navigated
- "Get Started" button on last screen
- Nebula themed with floating orbs in background
- Under 90 lines

**Acceptance Criteria:**
- Shows only on first launch
- Explains the 3 main flows
- "Get Started" dismisses permanently
- Under 90 lines

---

## Risks

| Risk | P (1-5) | I (1-5) | Score | Mitigation |
|------|---------|---------|-------|------------|
| ML Kit OCR inaccurate on stylized subtitle fonts | 3 | 3 | 9 | Manual text entry fallback (Task 6.6). Test with various anime subtitle styles early. |
| GPT-5.4 Nano returns malformed JSON | 2 | 3 | 6 | Retry with stricter prompt. Validate JSON before parsing. |
| `boxShadow` not rendering in Dev Build | 2 | 2 | 4 | Verify `newArchEnabled: true` in app.json. Shadows are cosmetic — app works without them. |
| expo-image borderRadius rhombus bug on Android | 3 | 2 | 6 | Always use wrapper View pattern (documented in border guide). |
| Expo Dev Build fails to create | 2 | 4 | 8 | Follow exact Expo docs. Test iOS simulator first, then Android. |
| React Native Reanimated animation jank | 2 | 2 | 4 | Use only `transform` and `opacity` animations. Test on real device. |
| Font loading fails | 1 | 3 | 3 | Gate app rendering on font load. Show splash until ready. |
| API key accidentally committed | 1 | 4 | 4 | `.env` in `.gitignore` from Task 1.1. Never log the key. |

---

## Success Criteria

From design doc:
- [ ] Screenshot to saved word in under 30 seconds
- [ ] Word list grows naturally after 2 weeks of use
- [ ] Quiz results improve over time
- [ ] App feels fast — OCR and lookups feel instant

Technical:
- [ ] All 5 database tables created and functional
- [ ] GPT enrichment returns correct JSON for words and phrases
- [ ] OCR extracts text from real anime screenshots
- [ ] Quiz tracks scores and promotes word status
- [ ] App runs on physical device via Expo Dev Build
- [ ] All files under 150 lines
- [ ] No hardcoded design values — everything from design tokens
