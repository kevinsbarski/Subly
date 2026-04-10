# Subly — Personal Vocabulary Learning App

## Purpose
Capture English vocabulary from anime/series/movies subtitles passively — without pausing the viewing experience. Save unknown words, get definitions + Hebrew translations + usage examples, and learn them through a quiz system.

## Users
- **v1**: Personal use only — one user, one device (mobile)
- **v2 (later)**: Add Supabase + auth when/if going public. Core app logic unchanged.

## Success Criteria
- [ ] Screenshot to saved word in under 30 seconds
- [ ] Word list grows naturally after 2 weeks of use
- [ ] Quiz results improve over time
- [ ] App feels fast — OCR and lookups feel instant

## Constraints
- Mobile only — no web app in v1
- No backend, no auth, no server to manage
- All data lives on device (expo-sqlite)
- API key stored in .env — acceptable since app is never published publicly
- Cost target: under $1/month

## Out of Scope (v1)
- User authentication / accounts
- Web app
- Multi-device sync
- Social features
- Multiple target languages (Hebrew only)
- Subtitle file (.srt) import
- Spaced repetition algorithm
- Analytics

## Approach
- **ML Kit** — on-device OCR, free, instant, image never leaves phone
- **expo-sqlite** — local SQLite database on device, no server, no cost
- **GPT-5.4 Nano** — called directly from app for word enrichment (definition + Hebrew + examples) AND whole phrase translation
- **No backend** — everything runs on device except the GPT API call

## Tech Stack
```
Mobile:    Expo (React Native) — Expo Dev Build (required for ML Kit)
OCR:       @react-native-ml-kit/text-recognition (on-device, free)
Storage:   expo-sqlite (on-device SQLite, free)
AI:        OpenAI GPT-5.4 Nano API (called directly from app)
Deploy:    Install via Expo Dev Build on your own phone. Never published.
```

---

## Architecture

```
┌─────────────────────────────────────────┐
│              Your Phone                 │
│                                         │
│  Gallery → ML Kit → extracted text      │
│                 ↓                       │
│         Tap word                        │
│                 ↓                       │
│  Check words table (already saved?)     │
│    YES → show saved definition          │
│    NO  → call GPT-5.4 Nano API ────────────→ OpenAI
│                 ↓                              ↓
│         Save to expo-sqlite            definition returned
│                 ↓                              ↓
│         Show definition card ←─────────────────
│                                         │
│  ┌──────────────────────────────────┐   │
│  │         expo-sqlite              │   │
│  │  screenshots / words /           │   │
│  │  quiz_sessions / quiz_results    │   │
│  └──────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

Nothing leaves your phone except the word + subtitle text sent to GPT.

---

## Database Schema (expo-sqlite, on-device)

```sql
CREATE TABLE screenshots (
  id          TEXT PRIMARY KEY,
  raw_text    TEXT NOT NULL,
  source      TEXT,                            -- e.g. "Attack on Titan S1E3"
  created_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE words (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id),
  word            TEXT NOT NULL UNIQUE,        -- UNIQUE: natural dedup, no word_cache needed
  definition_en   TEXT NOT NULL,
  translation_he  TEXT NOT NULL,
  examples        TEXT NOT NULL,               -- stored as JSON string
  status          TEXT DEFAULT 'new'
                  CHECK (status IN ('new', 'learning', 'mastered')),
  created_at      TEXT DEFAULT (datetime('now'))
);

CREATE TABLE quiz_sessions (
  id          TEXT PRIMARY KEY,
  mode        TEXT NOT NULL
              CHECK (mode IN ('flashcard', 'multiple_choice')),
  score       INTEGER DEFAULT 0,
  total       INTEGER NOT NULL,
  completed   INTEGER DEFAULT 0,               -- 0/1 (SQLite has no boolean)
  created_at  TEXT DEFAULT (datetime('now'))
);

CREATE TABLE quiz_results (
  id          TEXT PRIMARY KEY,
  session_id  TEXT REFERENCES quiz_sessions(id),
  word_id     TEXT REFERENCES words(id),
  correct     INTEGER NOT NULL,                -- 0/1
  created_at  TEXT DEFAULT (datetime('now'))
);
```

No user_id, no RLS, no indexes needed — your personal DB will have hundreds of rows, not millions.

`UNIQUE` on `words.word` replaces the word_cache entirely: you can't look up the same word twice, and if you try to save it again it just returns the existing entry.

```sql
CREATE TABLE phrases (
  id              TEXT PRIMARY KEY,
  screenshot_id   TEXT REFERENCES screenshots(id),
  original_text   TEXT NOT NULL,     -- the full subtitle sentence
  translation_he  TEXT NOT NULL,     -- Hebrew translation of the whole phrase
  context_note    TEXT,              -- GPT's brief explanation of meaning/context
  created_at      TEXT DEFAULT (datetime('now'))
);
-- Separate from words — phrases have no definition, no examples, no status
```

---

## GPT-5.4 Nano Integration (direct from app)

```ts
// services/enrich-word.ts
const OPENAI_API_KEY = process.env.EXPO_PUBLIC_OPENAI_API_KEY

export async function enrichWord(word: string, subtitleText: string) {
  // Check local DB first — word already looked up before?
  const existing = await db.getFirstAsync(
    'SELECT * FROM words WHERE word = ? COLLATE NOCASE',
    [word]
  )
  if (existing) return { ...existing, from_cache: true }

  // Not found — call GPT-5.4 Nano
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-5.4-nano',
      messages: [{
        role: 'user',
        content: `For the English word "${word}" from this subtitle: "${subtitleText}"
Return JSON only:
{
  "definition_en": "1-2 sentence definition. If slang, define the slang meaning.",
  "translation_he": "Hebrew translation",
  "examples": ["example 1", "example 2", "example 3"]
}`
      }],
      response_format: { type: 'json_object' }
    })
  })

  const data = await response.json()
  return JSON.parse(data.choices[0].message.content)
}

// Whole phrase translation
export async function enrichPhrase(phraseText: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-5.4-nano',
      messages: [{
        role: 'user',
        content: `Translate this subtitle sentence to Hebrew and explain its meaning:
"${phraseText}"

Return JSON only:
{
  "translation_he": "Full Hebrew translation of the sentence",
  "context_note": "1-2 sentence explanation of what this phrase means or its emotional tone"
}`
      }],
      response_format: { type: 'json_object' }
    })
  })

  const data = await response.json()
  return JSON.parse(data.choices[0].message.content)
}
```

API key stored in `.env`:
```
EXPO_PUBLIC_OPENAI_API_KEY=sk-...
```

Acceptable risk: app is installed only on your phone via Expo Dev Build, never published to App Store.

---

## Core User Flows

### Flow 1: Screenshot → Mark Words
```
1. Watch anime/series, screenshot subtitle
2. Open Subly → tap "Pick from Gallery"
3. Select screenshot → ML Kit runs on-device (~1-2 sec)
4. Text extracted, image discarded
5. Extracted text shown with two options:

   OPTION A — Tap a single word:
   - Already saved? → show saved definition instantly (no GPT call)
   - New word? → call GPT (~800ms) → definition card slides up
     Shows: English definition + Hebrew translation + 3 examples
     Buttons: [Save] or [Skip]

   OPTION B — Tap "Translate phrase":
   - Whole subtitle text sent to GPT
   - Returns: Hebrew translation of full sentence + context note
   - Button: [Save phrase] or [Skip]

6. Tap "Save" / "Save phrase" → written to expo-sqlite
7. Can continue tapping other words in same screenshot
```

### Flow 2: My Words
```
1. Open "My Words" tab — two sections:

   WORDS tab:
   - All saved individual words, newest first
   - Status badge: 🔴 new  🟡 learning  🟢 mastered
   - Tap → full card (EN definition + HE + examples)
   - Long press → mark mastered / delete

   PHRASES tab:
   - All saved subtitle sentences
   - Tap → original English + Hebrew translation + context note
   - Long press → delete
```

### Flow 3: Quiz
```
1. Open "Quiz" tab → pick Flashcard or Multiple Choice
2. FLASHCARD: show English word → tap to flip → Hebrew + definition → mark correct/wrong
3. MULTIPLE CHOICE: show English word → 4 Hebrew options (3 random from your words) → tap → feedback
4. Score summary at end
5. Words answered correctly 3× auto-promoted: new → learning → mastered
```

---

## UI Mockups

### Home
```
┌─────────────────────────────────┐
│  Subly                       │
├─────────────────────────────────┤
│                                 │
│   ┌───────────────────────┐     │
│   │  📷 Pick Screenshot   │     │
│   └───────────────────────┘     │
│                                 │
│   Recent                        │
│   ┌──────┐ ┌──────┐ ┌──────┐   │
│   │[txt] │ │[txt] │ │[txt] │   │
│   │3 wds │ │1 wd  │ │5 wds │   │
│   └──────┘ └──────┘ └──────┘   │
│                                 │
│   Saved: 47 words               │
├─────────────────────────────────┤
│ [Home]  [My Words]  [Quiz]      │
└─────────────────────────────────┘
```

### Word Review
```
┌─────────────────────────────────┐
│  ← Back         "Attack Titan"  │
├─────────────────────────────────┤
│  "The world is [cruel] and      │
│   also very [beautiful]"        │
│         ↑ tap any word          │
│                                 │
│  ┌─────────────────────────┐    │
│  │  🔤 Translate phrase    │    │
│  └─────────────────────────┘    │
└─────────────────────────────────┘

   ↓ tap "cruel" → word card slides up

┌─────────────────────────────────┐
│ ╔══════════════════════════════╗│
│ ║ cruel                    [✕]║│
│ ║ ──────────────────────────  ║│
│ ║ 🇬🇧 Causing pain without   ║│
│ ║     concern for others      ║│
│ ║ 🇮🇱 אַכְזָרִי               ║│
│ ║ ──────────────────────────  ║│
│ ║ • "The villain had a cruel  ║│
│ ║   smile on his face"        ║│
│ ║ • "Life can be cruel"       ║│
│ ║ • "A cruel twist of fate"   ║│
│ ║                             ║│
│ ║  [💾 Save]    [Skip →]     ║│
│ ╚══════════════════════════════╝│
└─────────────────────────────────┘

   ↓ tap "Translate phrase" → phrase card slides up

┌─────────────────────────────────┐
│ ╔══════════════════════════════╗│
│ ║ 📝 Phrase                [✕]║│
│ ║ ──────────────────────────  ║│
│ ║ "The world is cruel and     ║│
│ ║  also very beautiful"       ║│
│ ║ ──────────────────────────  ║│
│ ║ 🇮🇱 "העולם אכזרי אך גם     ║│
│ ║     יפה מאוד"               ║│
│ ║ ──────────────────────────  ║│
│ ║ 💡 A reflection on the      ║│
│ ║    bittersweet nature of    ║│
│ ║    life — common in anime   ║│
│ ║                             ║│
│ ║     [💾 Save phrase]        ║│
│ ╚══════════════════════════════╝│
└─────────────────────────────────┘
```

### Flashcard Quiz
```
┌─────────────────────────────────┐
│  Quiz          8 / 20     [✕]  │
├─────────────────────────────────┤
│                                 │
│   ┌─────────────────────────┐  │
│   │                         │  │
│   │       ephemeral         │  │
│   │                         │  │
│   │     tap to flip →       │  │
│   └─────────────────────────┘  │
│                                 │
│  [✗ Wrong]          [✓ Got it] │
└─────────────────────────────────┘
```

---

## Error Handling

| Scenario | Handling |
|----------|----------|
| ML Kit finds no text | "No subtitle detected" + manual text entry option |
| GPT timeout / error (word) | Retry once, then "Try again" toast |
| GPT timeout / error (phrase) | Retry once, then "Try again" toast |
| GPT returns malformed JSON | Retry with stricter prompt |
| Word already saved | Show existing definition instantly (no API call) |
| Phrase too long (>500 chars) | Trim to first 500 chars before sending to GPT |
| No internet | Toast: "Lookup needs internet" — OCR and saved words/phrases work offline |

---

## Testing Strategy
- Manual testing on your own phone
- Test ML Kit with dark backgrounds, stylized subtitle fonts, partial text
- Test GPT prompt with: common words, slang, idioms, anime terms
- No automated tests needed for personal tool

---

## Build Order

### Phase 1 — Setup (Day 1)
- Expo Dev Build project setup
- expo-sqlite schema + migration helper
- GPT-5.4 Nano API service (`enrichWord` function)
- Test OCR + GPT with 5 real screenshots

### Phase 2 — Core flow (Week 1)
- ML Kit integration + gallery picker
- Extracted text display with tappable words + "Translate phrase" button
- Word lookup → definition card (EN + HE + examples) → save
- Phrase lookup → phrase card (HE translation + context note) → save
- My Words screen: Words tab + Phrases tab

### Phase 3 — Quiz (Week 2)
- Flashcard mode
- Multiple choice mode
- Score summary + word status progression (new → learning → mastered)

### Phase 4 — Polish (Week 2-3)
- App icon + splash screen
- Smooth animations on definition card slide-up
- Onboarding screen (first launch only)
- Install on phone via Expo Dev Build

---

## Cost (Personal)

```
expo-sqlite (on-device):    $0
ML Kit (on-device):         $0
GPT-5.4 Nano (50 req/day):  ~$0.08/month (each word looked up once, then local)
Infrastructure:             $0
──────────────────────────────
Total:                      ~$0.08/month
```

---

## When You Want to Go Public Later

Swap the data layer only — app logic unchanged:

```
expo-sqlite     →  Supabase (same schema + add user_id)
direct GPT call →  Supabase Edge Function (API key server-side)
no auth         →  Supabase Auth (add login/register screens)
```

Everything else — OCR, word lookup, quiz, UI — stays exactly the same.

---

## Questions Resolved
- Q: Platform?  A: Mobile only (Expo). Web deferred to v2.
- Q: Auth needed for v1?  A: No — personal use, one device, no accounts.
- Q: Database?  A: expo-sqlite on-device. No server, no cost, works offline.
- Q: Why not Supabase for personal?  A: Adds auth/RLS/network complexity we don't need. Add it when going public.
- Q: word_cache?  A: Not needed — UNIQUE constraint on words.word prevents duplicate lookups naturally.
- Q: DB indexes?  A: Not needed — personal DB has hundreds of rows, not millions.
- Q: API key security?  A: Stored in .env, called directly from app. Acceptable since app never published.
- Q: OCR?  A: ML Kit on-device. Free, instant, image never leaves phone.
- Q: AI model?  A: GPT-5.4 Nano. ~$0.08/month personal use.
- Q: Native language?  A: Hebrew — English → Hebrew translations.
- Q: Phrase translation?  A: Yes — "Translate phrase" button sends whole subtitle to GPT. Returns Hebrew + context note. Saved in separate phrases table (different from words — no definition, no status, no quiz).
- Q: Quiz type?  A: Flashcard + multiple choice both in v1. Quiz uses words only (not phrases).
