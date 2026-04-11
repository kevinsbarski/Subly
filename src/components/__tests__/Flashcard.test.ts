import { describe, it, expect } from 'vitest';

describe('Flashcard component', () => {
  it('exports Flashcard component', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.Flashcard).toBeDefined();
    expect(typeof mod.Flashcard).toBe('function');
  });

  it('exports flashcardStyles with front face style', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles).toBeDefined();
    expect(mod.flashcardStyles.front).toBeDefined();
  });

  it('has back face style', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.back).toBeDefined();
  });

  it('has wordText style for English word', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.wordText).toBeDefined();
  });

  it('has hebrewWord style with RTL direction', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.hebrewWord).toBeDefined();
    expect(mod.flashcardStyles.hebrewWord.writingDirection).toBe('rtl');
  });

  it('has definitionText style', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.definitionText).toBeDefined();
  });

  it('uses design token fonts', async () => {
    const { fonts } = await import('@/constants/design');
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.wordText.fontFamily).toBe(fonts.body);
    expect(mod.flashcardStyles.hebrewWord.fontFamily).toBe(fonts.hebrew);
  });

  it('has cardContainer style', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.cardContainer).toBeDefined();
  });

  it('has tapHint style', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.tapHint).toBeDefined();
  });
});
