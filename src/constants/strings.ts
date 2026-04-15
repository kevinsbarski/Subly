// src/constants/strings.ts — ALL user-facing strings for Subly

export const strings = {
  // Button labels
  save: 'Save',
  skip: 'Skip',
  delete: 'Delete',
  goBack: 'Go Back',
  playAgain: 'Play Again',
  gallery: 'Gallery',
  camera: 'Camera',
  done: 'Done',
  edit: 'Edit',
  selectAll: 'Select all',
  lookUp: 'Look up',
  translatePhrase: 'Translate phrase',
  back: 'Back',
  wrong: 'Wrong',
  gotIt: 'Got It',
  savePhrase: 'Save phrase',
  closeButton: 'X',
  backToQuiz: 'Back to Quiz',

  // Screen/section titles
  quiz: 'Quiz',
  myWords: 'My Words',
  recent: 'Recent',
  subtitle: 'Subtitle',

  // Tab titles
  tabHome: 'Home',
  tabMyWords: 'My Words',
  tabQuiz: 'Quiz',

  // Toast messages
  wordSaved: 'Word saved!',
  phraseSaved: 'Phrase saved!',
  failedToSaveWord: 'Failed to save word',
  failedToDelete: 'Failed to delete',
  noSubtitleDetected: 'No subtitle text detected',
  failedToProcessImage: 'Failed to process image',
  alreadyInCollection: 'Already in your collection',
  wordDeleted: 'Word deleted',
  phraseDeleted: 'Phrase deleted',
  failedToDeleteWord: 'Failed to delete word',
  failedToDeletePhrase: 'Failed to delete phrase',
  failedToSavePhrase: 'Failed to save phrase',

  // Empty states
  emptyWords: 'No words saved yet.\nScreenshot a subtitle to get started!',
  emptyPhrases: 'No phrases saved yet.',
  emptyScreenshots: 'No screenshots yet. Scan one to get started!',
  emptyQuiz: 'Add some words first to start quizzing!',

  // Quiz
  perfectScore: 'Perfect score!',
  greatJob: 'Great job!',
  goodEffort: 'Good effort!',
  keepPracticing: 'Keep practicing!',
  wordsMissed: (n: number): string => `Words you missed (${n})`,
  loadingQuiz: 'Loading quiz...',
  notEnoughWords: 'Not enough words for multiple choice',
  loading: 'Loading...',
  flashcardsDesc: 'See the word, flip to reveal translation + definition',
  flashcards: 'Flashcards',
  multipleChoice: 'Multiple Choice',
  multipleChoiceDesc: 'Pick the correct translation from 4 options',

  // Dynamic quiz labels
  sourceToTarget: (s: string, t: string): string => `${s} \u2192 ${t}`,
  targetToSource: (t: string, s: string): string => `${t} \u2192 ${s}`,
  sourceToTargetDesc: (s: string, t: string): string => `See a ${s} word, pick the correct ${t} translation`,
  targetToSourceDesc: (t: string, s: string): string => `See a ${t} word, pick the correct ${s} translation`,

  // Dynamic labels
  labelSource: (code: string): string => code.toUpperCase(),
  labelTarget: (code: string): string => code.toUpperCase(),
  labelPhrase: 'Phrase',

  // Placeholder
  searchPlaceholder: 'Look up a word...',

  // Instructional
  tapToFlip: 'Tap to flip',
  tapToTranslate: 'Tap any word to translate',

  // Error
  fontLoadError: 'Failed to load fonts. Please restart the app.',

  // Dynamic templates
  deleteCount: (n: number): string => `Delete (${n})`,
  deletedScreenshots: (n: number): string => `Deleted ${n} screenshot(s)`,
  wordsSaved: (n: number): string => `${n} word${n === 1 ? '' : 's'} saved`,

  autoBadge: 'Auto',

  // Quiz stats
  wordsAvailable: (n: number): string => `${n} words available`,
  needMoreWords: 'Need 4+ words in a language pair',

  // OCR loading
  lookingUp: 'Looking up...',
} as const;
