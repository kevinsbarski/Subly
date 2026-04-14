import { describe, it, expect } from 'vitest';
import { strings } from '@/constants/strings';

describe('error strings', () => {
  it('has failedToSaveLanguage string', () => {
    expect(strings.failedToSaveLanguage).toBe(
      'Failed to save language settings',
    );
  });

  it('has failedToCompleteSetup string', () => {
    expect(strings.failedToCompleteSetup).toBe(
      'Failed to complete setup. Please try again.',
    );
  });
});
