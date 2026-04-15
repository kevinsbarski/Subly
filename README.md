<p align="center">
  <h1 align="center">Subly</h1>
  <p align="center">Learn vocabulary from the content you watch</p>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Expo-SDK_54-blue?logo=expo" alt="Expo SDK 54" />
  <img src="https://img.shields.io/badge/React_Native-0.81-61DAFB?logo=react" alt="React Native" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tests-368_passing-4ade80" alt="Tests" />
</p>

---

Subly is a personal vocabulary app for learning English↔Hebrew from subtitle screenshots. Snap a subtitle, tap any word to get its definition and translation, save it, and quiz yourself later.

Works in **Expo Go** — no Xcode, no Android Studio, no native build required.

## How It Works

1. **Screenshot** a subtitle from any show or video
2. **Scan** it with the camera or pick from gallery — Gemini 2.5 Flash extracts the text
3. **Tap** any word — GPT-5.4 Nano returns the definition, Hebrew translation, and examples
4. **Save** words to your personal collection
5. **Quiz** yourself with flashcards or multiple choice (both directions)

## Features

| Feature | Description |
|---------|-------------|
| **OCR** | Gemini 2.5 Flash vision extracts subtitle text from screenshots |
| **Word enrichment** | GPT-5.4 Nano provides definition, Hebrew translation, and 3 example sentences |
| **Bidirectional search** | Type English or Hebrew — auto-detects and translates to the other |
| **Flashcard quiz** | 3D flip cards with smooth Reanimated animations |
| **Multiple choice quiz** | 4 options, both English→Hebrew and Hebrew→English |
| **Quiz review** | Shows missed words with correct translations after each quiz |
| **Phrase translation** | Translate entire subtitle sentences with context notes |
| **Tab refresh** | Data syncs instantly when switching between tabs |

## Screenshots

> Add screenshots of the app here

## Quick Start

### Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [Expo Go](https://expo.dev/go) on your phone (iOS or Android)

### API Keys (both free)

| Key | Purpose | Get it at |
|-----|---------|-----------|
| **OpenAI** | Word enrichment (GPT-5.4 Nano) | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| **Google AI** | OCR (Gemini 2.5 Flash, free tier) | [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey) |

### Install

```bash
git clone https://github.com/kevinsbarski/subly.git
cd subly
npm install
```

### Configure

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-key-here
EXPO_PUBLIC_GOOGLE_AI_API_KEY=your-google-key-here
```

### Run

```bash
npx expo start
```

Scan the QR code with Expo Go on your phone.

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| [Expo SDK 54](https://expo.dev/) | React Native framework |
| [expo-router](https://docs.expo.dev/router/introduction/) | File-based routing with tabs |
| [expo-sqlite](https://docs.expo.dev/versions/latest/sdk/sqlite/) | Local SQLite database |
| [react-native-reanimated](https://docs.swmansion.com/react-native-reanimated/) | Animations (3D flip, physics orbs, transitions) |
| [react-native-gesture-handler](https://docs.swmansion.com/react-native-gesture-handler/) | Drag and tap gestures |
| [OpenAI API](https://platform.openai.com/) | Word definitions and translations (GPT-5.4 Nano) |
| [Google Gemini API](https://ai.google.dev/) | Vision OCR for subtitle extraction (2.5 Flash) |
| [Vitest](https://vitest.dev/) | Test suite (368 tests) |

## Project Structure

```
app/
  (tabs)/                 # Tab screens: Home, My Words, Quiz
  quiz/                   # Flashcard and multiple-choice quiz
  ocr-result.tsx          # Tappable subtitle text with word lookup
src/
  components/             # UI components (WordCard, Flashcard, ScanCircle, etc.)
  hooks/                  # Custom hooks (useQuiz, useWords, useHomeLookup, etc.)
  services/               # API calls and business logic
  db/                     # SQLite schema, migrations, singleton
  constants/              # Design tokens, strings, language config
  types/                  # TypeScript interfaces
  utils/                  # Text parser, quiz helpers
```

## Running Tests

```bash
npm test
```

## License

MIT
