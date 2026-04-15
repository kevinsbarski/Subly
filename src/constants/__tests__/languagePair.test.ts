import { describe, it, expect } from 'vitest';
import {
  SOURCE_LANG, TARGET_LANG, SOURCE_NAME, TARGET_NAME,
  TARGET_FONT, TARGET_IS_RTL,
} from '@/constants/languagePair';

describe('languagePair constants', () => {
  it('SOURCE_LANG is en', () => {
    expect(SOURCE_LANG).toBe('en');
  });

  it('TARGET_LANG is he', () => {
    expect(TARGET_LANG).toBe('he');
  });

  it('SOURCE_NAME is English', () => {
    expect(SOURCE_NAME).toBe('English');
  });

  it('TARGET_NAME is Hebrew', () => {
    expect(TARGET_NAME).toBe('Hebrew');
  });

  it('TARGET_FONT is NotoSansHebrew', () => {
    expect(TARGET_FONT).toBe('NotoSansHebrew');
  });

  it('TARGET_IS_RTL is true', () => {
    expect(TARGET_IS_RTL).toBe(true);
  });
});
