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

  it('has wordText style for source word', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.wordText).toBeDefined();
  });

  it('has targetWord style', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.targetWord).toBeDefined();
  });

  it('has definitionText style', async () => {
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.definitionText).toBeDefined();
  });

  it('uses design token fonts', async () => {
    const { fonts } = await import('@/constants/design');
    const mod = await import('@/components/Flashcard');
    expect(mod.flashcardStyles.wordText.fontFamily).toBe(fonts.body);
    expect(mod.flashcardStyles.targetWord.fontFamily).toBe(fonts.target);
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
