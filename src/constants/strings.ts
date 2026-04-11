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
  markedAsLearning: 'Marked as learning',
  markedAsMastered: 'Marked as mastered',
  wordDeleted: 'Word deleted',
  phraseDeleted: 'Phrase deleted',
  failedToUpdateStatus: 'Failed to update status',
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
  loadingQuiz: 'Loading quiz...',
  notEnoughWords: 'Not enough words for multiple choice',
  loading: 'Loading...',
  flashcardsDesc: 'See English, flip to reveal Hebrew + definition',
  enToHeDesc: 'See an English word, pick the correct Hebrew translation',
  heToEnDesc: 'See a Hebrew word, pick the correct English translation',
  flashcards: 'Flashcards',
  enToHe: 'English \u2192 Hebrew',
  heToEn: 'Hebrew \u2192 English',

  // Status labels (lowercase for stats display)
  statusSaved: 'saved',
  statusMastered: 'mastered',
  statusLearning: 'learning',

  // Status labels (capitalized for badges)
  statusNew: 'New',
  statusLearningLabel: 'Learning',
  statusMasteredLabel: 'Mastered',

  // Section labels
  labelEn: 'EN',
  labelHe: 'HE',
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
  wordsPromoted: (n: number, s: string): string => `${n} word${s} promoted`,
} as const;
