# Subly

A vocabulary learning app for picking up new words from subtitle screenshots. Snap a subtitle, tap any word to get its definition and Hebrew translation, save it, and quiz yourself later.

Built with Expo / React Native. Works in Expo Go — no native build required.

## Features

- **Screenshot OCR** — Pick a photo from gallery or take one with the camera. Gemini 2.5 Flash extracts the subtitle text.
- **Tap-to-translate** — Tap any word in the extracted subtitle to get its definition, Hebrew translation, and example sentences via GPT-5.4 Nano.
- **Bidirectional search** — Type in English or Hebrew in the search bar. The app auto-detects the language and translates to the other.
- **Save words and phrases** — Build your personal vocabulary. Words are deduplicated per language pair.
- **Flashcard quiz** — 3D flip cards. See the English word, tap to reveal the Hebrew translation and definition.
- **Multiple choice quiz** — Pick the correct translation from 4 options. Both English→Hebrew and Hebrew→English directions.
- **Quiz summary** — See which words you missed with correct translations. Pulsing nebula glow for perfect scores.
- **Nebula theme** — Dark space aesthetic with floating physics-driven orbs, frosted glass cards, and smooth animations.

## Setup

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Expo Go](https://expo.dev/go) on your phone (iOS or Android)

### API Keys

You need two API keys (both free):

1. **OpenAI** — for word enrichment (GPT-5.4 Nano)
   - Get your key at https://platform.openai.com/api-keys

2. **Google AI** — for OCR (Gemini 2.5 Flash, free tier)
   - Get your key at https://aistudio.google.com/app/apikey

### Install and Run

```bash
git clone https://github.com/kevinsbarski/subly.git
cd subly

npm install

# Create your .env file
cp .env.example .env
# Edit .env and add your API keys

npx expo start
```

Scan the QR code with Expo Go on your phone.

## Tech Stack

- **Expo SDK 54** / React Native 0.81
- **expo-router** — file-based routing with tabs
- **expo-sqlite** — local SQLite database
- **react-native-reanimated** — animations (3D flip, physics orbs, transitions)
- **react-native-gesture-handler** — drag/tap gestures
- **OpenAI API** (GPT-5.4 Nano) — word definitions, translations, bidirectional auto-detect
- **Google Gemini API** (2.5 Flash) — vision OCR for subtitle extraction
- **Vitest** — test suite

## Project Structure

```
app/                    # Screens (expo-router file-based routing)
  (tabs)/               # Tab screens: Home, My Words, Quiz
  quiz/                 # Quiz screens: flashcard, multiple-choice
  ocr-result.tsx        # OCR result with tappable words
src/
  components/           # UI components
  hooks/                # Custom React hooks
  services/             # API calls, business logic
  db/                   # SQLite schema, migrations, singleton
  constants/            # Design tokens, strings, language config
  types/                # TypeScript interfaces
  utils/                # Pure utility functions
```

## License

MIT
