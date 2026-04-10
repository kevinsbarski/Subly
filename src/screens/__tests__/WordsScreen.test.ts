import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { colors, fonts, fontSize, spacing } from '@/constants/design';

const wordsScreenSrc = readFileSync(
  resolve(__dirname, '../../../app/(tabs)/words.tsx'),
  'utf-8',
);

describe('WordsScreen styles', () => {
  it('exports wordsScreenStyles with required sections', async () => {
    const mod = await import('@/screens/WordsScreenStyles');
    expect(mod.wordsScreenStyles).toBeDefined();
    expect(mod.wordsScreenStyles.title).toBeDefined();
    expect(mod.wordsScreenStyles.emptyText).toBeDefined();
    expect(mod.wordsScreenStyles.listContent).toBeDefined();
  });

  it('title uses hero font size and body font', async () => {
    const { wordsScreenStyles } = await import('@/screens/WordsScreenStyles');
    expect(wordsScreenStyles.title.fontSize).toBe(fontSize.hero);
    expect(wordsScreenStyles.title.fontFamily).toBe(fonts.body);
    expect(wordsScreenStyles.title.color).toBe(colors.textPrimary);
  });

  it('empty text uses muted color', async () => {
    const { wordsScreenStyles } = await import('@/screens/WordsScreenStyles');
    expect(wordsScreenStyles.emptyText.color).toBe(colors.textMuted);
    expect(wordsScreenStyles.emptyText.fontFamily).toBe(fonts.body);
  });

  it('list separator uses design token color', async () => {
    const { wordsScreenStyles } = await import('@/screens/WordsScreenStyles');
    expect(wordsScreenStyles.separator).toBeDefined();
    expect(wordsScreenStyles.separator.backgroundColor).toBe(colors.separator);
  });
});

describe('WordsScreen FIX 1: async error handling in action handlers', () => {
  it('handleWordActions has try/catch around async operations', () => {
    const handlerBlock = wordsScreenSrc.match(/handleWordActions[\s\S]*?(?=const handlePhraseActions)/);
    expect(handlerBlock).toBeTruthy();
    expect(handlerBlock![0]).toContain('try');
    expect(handlerBlock![0]).toContain('catch');
  });

  it('handlePhraseActions has try/catch around async operations', () => {
    const handlerBlock = wordsScreenSrc.match(/handlePhraseActions[\s\S]*?(?=const parseExamples)/);
    expect(handlerBlock).toBeTruthy();
    expect(handlerBlock![0]).toContain('try');
    expect(handlerBlock![0]).toContain('catch');
  });

  it('shows error toast on action failure', () => {
    expect(wordsScreenSrc).toContain("'error'");
  });
});

describe('WordsScreen FIX 2: error/isLoading consumed from hooks', () => {
  it('destructures error from useWords', () => {
    expect(wordsScreenSrc).toMatch(/error:\s*wordsError[\s\S]*=\s*useWords\(\)/);
  });

  it('destructures isLoading from useWords', () => {
    expect(wordsScreenSrc).toMatch(/isLoading[\s\S]*=\s*useWords\(\)/);
  });

  it('destructures error from usePhrases', () => {
    expect(wordsScreenSrc).toMatch(/error:\s*phrasesError[\s\S]*=\s*usePhrases\(\)/);
  });

  it('destructures isLoading from usePhrases', () => {
    expect(wordsScreenSrc).toMatch(/isLoading[\s\S]*=\s*usePhrases\(\)/);
  });

  it('uses isLoading for refreshing prop instead of hardcoded false', () => {
    expect(wordsScreenSrc).not.toMatch(/refreshing=\{false\}/);
  });

  it('shows error message in empty component when error exists', () => {
    expect(wordsScreenSrc).toContain('Failed to load');
  });
});

describe('WordsScreen FIX 3: concurrent BottomSheet overlap prevention', () => {
  it('clears selectedPhrase and actionTarget when setting selectedWord', () => {
    const setWordBlock = wordsScreenSrc.match(/setSelectedWord\(item\)[\s\S]{0,200}/);
    expect(setWordBlock).toBeTruthy();
    expect(setWordBlock![0]).toContain('setSelectedPhrase(null)');
    expect(setWordBlock![0]).toContain('setActionTarget(null)');
  });

  it('clears selectedWord and actionTarget when setting selectedPhrase', () => {
    const setPhraseBlock = wordsScreenSrc.match(/setSelectedPhrase\(item\)[\s\S]{0,200}/);
    expect(setPhraseBlock).toBeTruthy();
    expect(setPhraseBlock![0]).toContain('setSelectedWord(null)');
    expect(setPhraseBlock![0]).toContain('setActionTarget(null)');
  });

  it('clears selectedWord and selectedPhrase when setting actionTarget', () => {
    const setActionBlock = wordsScreenSrc.match(/setActionTarget\(\{[\s\S]{0,300}/);
    expect(setActionBlock).toBeTruthy();
    expect(setActionBlock![0]).toContain('setSelectedWord(null)');
    expect(setActionBlock![0]).toContain('setSelectedPhrase(null)');
  });
});
