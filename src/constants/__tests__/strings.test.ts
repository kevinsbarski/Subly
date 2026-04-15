import { describe, it, expect } from 'vitest';

describe('strings constants', () => {
  it('exports button label strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.save).toBe('Save');
    expect(strings.skip).toBe('Skip');
    expect(strings.delete).toBe('Delete');
    expect(strings.goBack).toBe('Go Back');
    expect(strings.playAgain).toBe('Play Again');
    expect(strings.gallery).toBe('Gallery');
    expect(strings.camera).toBe('Camera');
    expect(strings.done).toBe('Done');
    expect(strings.edit).toBe('Edit');
    expect(strings.selectAll).toBe('Select all');
    expect(strings.lookUp).toBe('Look up');
    expect(strings.translatePhrase).toBe('Translate phrase');
    expect(strings.back).toBe('Back');
    expect(strings.wrong).toBe('Wrong');
    expect(strings.gotIt).toBe('Got It');
    expect(strings.savePhrase).toBe('Save phrase');
    expect(strings.closeButton).toBe('X');
    expect(strings.backToQuiz).toBe('Back to Quiz');
  });

  it('exports screen/section title strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.quiz).toBe('Quiz');
    expect(strings.myWords).toBe('My Words');
    expect(strings.recent).toBe('Recent');
    expect(strings.subtitle).toBe('Subtitle');
  });

  it('exports tab title strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.tabHome).toBe('Home');
    expect(strings.tabMyWords).toBe('My Words');
    expect(strings.tabQuiz).toBe('Quiz');
  });

  it('exports toast message strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.wordSaved).toBe('Word saved!');
    expect(strings.phraseSaved).toBe('Phrase saved!');
    expect(strings.failedToSaveWord).toBe('Failed to save word');
    expect(strings.failedToDelete).toBe('Failed to delete');
    expect(strings.noSubtitleDetected).toBe('No subtitle text detected');
    expect(strings.failedToProcessImage).toBe('Failed to process image');
    expect(strings.alreadyInCollection).toBe('Already in your collection');
    expect(strings.markedAsLearning).toBe('Marked as learning');
    expect(strings.markedAsMastered).toBe('Marked as mastered');
    expect(strings.wordDeleted).toBe('Word deleted');
    expect(strings.phraseDeleted).toBe('Phrase deleted');
    expect(strings.failedToUpdateStatus).toBe('Failed to update status');
    expect(strings.failedToDeleteWord).toBe('Failed to delete word');
    expect(strings.failedToDeletePhrase).toBe('Failed to delete phrase');
    expect(strings.failedToSavePhrase).toBe('Failed to save phrase');
  });

  it('exports empty state strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.emptyWords).toBe('No words saved yet.\nScreenshot a subtitle to get started!');
    expect(strings.emptyPhrases).toBe('No phrases saved yet.');
    expect(strings.emptyScreenshots).toBe('No screenshots yet. Scan one to get started!');
    expect(strings.emptyQuiz).toBe('Add some words first to start quizzing!');
  });

  it('exports quiz strings with dynamic templates', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.perfectScore).toBe('Perfect score!');
    expect(strings.loadingQuiz).toBe('Loading quiz...');
    expect(strings.flashcards).toBe('Flashcards');
    expect(strings.flashcardsDesc).toBe('See the word, flip to reveal translation + definition');
    expect(strings.sourceToTarget('English', 'Hebrew')).toBe('English \u2192 Hebrew');
    expect(strings.targetToSource('Hebrew', 'English')).toBe('Hebrew \u2192 English');
    expect(strings.sourceToTargetDesc('English', 'Hebrew')).toContain('English');
    expect(strings.targetToSourceDesc('Hebrew', 'English')).toContain('Hebrew');
  });

  it('exports status label strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.statusSaved).toBe('saved');
    expect(strings.statusMastered).toBe('mastered');
    expect(strings.statusLearning).toBe('learning');
    expect(strings.statusNew).toBe('New');
    expect(strings.statusLearningLabel).toBe('Learning');
    expect(strings.statusMasteredLabel).toBe('Mastered');
  });

  it('exports dynamic label functions', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.labelSource('en')).toBe('EN');
    expect(strings.labelTarget('he')).toBe('HE');
    expect(strings.labelPhrase).toBe('Phrase');
  });

  it('exports placeholder strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.searchPlaceholder).toBe('Look up a word...');
  });

  it('exports instructional strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.tapToFlip).toBe('Tap to flip');
    expect(strings.tapToTranslate).toBe('Tap any word to translate');
  });

  it('exports error strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.fontLoadError).toBe('Failed to load fonts. Please restart the app.');
  });

  it('exports dynamic template functions', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.deleteCount(3)).toBe('Delete (3)');
    expect(strings.deletedScreenshots(2)).toBe('Deleted 2 screenshot(s)');
    expect(strings.wordsPromoted(1, '')).toBe('1 word promoted');
    expect(strings.wordsPromoted(3, 's')).toBe('3 words promoted');
  });

  it('exports multiple choice quiz strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.multipleChoice).toBe('Multiple Choice');
    expect(strings.multipleChoiceDesc).toBe('Pick the correct translation from 4 options');
  });

  it('exports word status action strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.markAsLearning).toBe('Mark as Learning');
    expect(strings.markAsMastered).toBe('Mark as Mastered');
  });

  it('exports quiz stats strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.wordsAvailable(10)).toBe('10 words available');
    expect(strings.needMoreWords).toBe('Need 4+ words in a language pair');
  });

  it('exports OCR loading strings', async () => {
    const { strings } = await import('@/constants/strings');
    expect(strings.lookingUp).toBe('Looking up...');
  });
});
