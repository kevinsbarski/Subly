import { describe, it, expect } from 'vitest';

describe('textParser', () => {
  it('exports splitIntoWords function', async () => {
    const mod = await import('@/utils/textParser');
    expect(mod.splitIntoWords).toBeDefined();
    expect(typeof mod.splitIntoWords).toBe('function');
  });

  it('exports cleanWord function', async () => {
    const mod = await import('@/utils/textParser');
    expect(mod.cleanWord).toBeDefined();
    expect(typeof mod.cleanWord).toBe('function');
  });

  it('splits text into words on whitespace', async () => {
    const { splitIntoWords } = await import('@/utils/textParser');
    expect(splitIntoWords('Hello world')).toEqual(['Hello', 'world']);
  });

  it('handles multiple whitespace types', async () => {
    const { splitIntoWords } = await import('@/utils/textParser');
    expect(splitIntoWords('foo  bar\nbaz')).toEqual(['foo', 'bar', 'baz']);
  });

  it('preserves punctuation attached to words', async () => {
    const { splitIntoWords } = await import('@/utils/textParser');
    const result = splitIntoWords('Hello, world! How are you?');
    expect(result).toEqual(['Hello,', 'world!', 'How', 'are', 'you?']);
  });

  it('returns empty array for empty string', async () => {
    const { splitIntoWords } = await import('@/utils/textParser');
    expect(splitIntoWords('')).toEqual([]);
  });

  it('cleanWord strips leading/trailing punctuation', async () => {
    const { cleanWord } = await import('@/utils/textParser');
    expect(cleanWord('"Hello,')).toBe('Hello');
    expect(cleanWord('world!')).toBe('world');
    expect(cleanWord('(test)')).toBe('test');
    expect(cleanWord('---dash---')).toBe('dash');
  });

  it('cleanWord returns empty for punctuation-only input', async () => {
    const { cleanWord } = await import('@/utils/textParser');
    expect(cleanWord('...')).toBe('');
    expect(cleanWord('!!')).toBe('');
  });
});
