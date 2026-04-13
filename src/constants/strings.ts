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
  continueButton: 'Continue',
  getStarted: 'Get Started',

  // Screen/section titles
  quiz: 'Quiz',
  myWords: 'My Words',
  recent: 'Recent',
  subtitle: 'Subtitle',
  settings: 'Settings',

  // Tab titles
  tabHome: 'Home',
  tabMyWords: 'My Words',
  tabQuiz: 'Quiz',
  tabSettings: 'Settings',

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
  wordsMissed: (n: number): string => `Words you missed (${n})`,
  loadingQuiz: 'Loading quiz...',
  notEnoughWords: 'Not enough words for multiple choice',
  loading: 'Loading...',
  flashcardsDesc: 'See the word, flip to reveal translation + definition',
  flashcards: 'Flashcards',
  multipleChoice: 'Multiple Choice',
  chooseLanguagePair: 'Choose a language pair',
  multipleChoiceDesc: 'Pick the correct translation from 4 options',

  // Dynamic quiz labels (replace static en/he)
  sourceToTarget: (s: string, t: string): string => `${s} \u2192 ${t}`,
  targetToSource: (t: string, s: string): string => `${t} \u2192 ${s}`,
  sourceToTargetDesc: (s: string, t: string): string => `See a ${s} word, pick the correct ${t} translation`,
  targetToSourceDesc: (t: string, s: string): string => `See a ${t} word, pick the correct ${s} translation`,

  // Dynamic labels (replace static EN/HE)
  labelSource: (code: string): string => code.toUpperCase(),
  labelTarget: (code: string): string => code.toUpperCase(),
  labelPhrase: 'Phrase',

  // Status labels (lowercase for stats display)
  statusSaved: 'saved',
  statusMastered: 'mastered',
  statusLearning: 'learning',

  // Status labels (capitalized for badges)
  statusNew: 'New',
  statusLearningLabel: 'Learning',
  statusMasteredLabel: 'Mastered',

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

  // Onboarding
  welcomeTitle: 'Welcome to Subly',
  welcomeSubtitle: 'Learn vocabulary from subtitles in any language',
  selectSourceLang: "I'm learning from...",
  selectTargetLang: 'I speak...',
  onboardingSourceSub: 'What language are the subtitles in?',
  onboardingTargetSub: 'Choose your native language',
  startLearning: 'Start Learning',
  autoBadge: 'Auto',

  // Settings
  changeLanguage: 'Change Language',
  languagePair: 'Language Pair',
  learningFrom: 'Learning from',
  translatingTo: 'Translating to',
  appVersion: 'App Version',
  swapLanguages: 'Swap',

  // Error handling (onboarding + settings)
  failedToSaveLanguage: 'Failed to save language settings',
  failedToCompleteSetup: 'Failed to complete setup. Please try again.',
} as const;
