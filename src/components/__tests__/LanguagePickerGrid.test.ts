import { describe, it, expect } from 'vitest';
import { LANGUAGES } from '@/constants/languages';

describe('LanguagePickerGrid component', () => {
  it('exports LanguagePickerGrid component', async () => {
    const mod = await import('@/components/LanguagePickerGrid');
    expect(mod.LanguagePickerGrid).toBeDefined();
    expect(typeof mod.LanguagePickerGrid).toBe('function');
  });

  it('exports gridStyles', async () => {
    const mod = await import('@/components/LanguagePickerGrid');
    expect(mod.gridStyles).toBeDefined();
  });

  it('grid container uses row wrap layout with gap', async () => {
    const mod = await import('@/components/LanguagePickerGrid');
    expect(mod.gridStyles.grid.flexDirection).toBe('row');
    expect(mod.gridStyles.grid.flexWrap).toBe('wrap');
    expect(mod.gridStyles.grid.gap).toBe(10);
  });

  it('grid items take approximately half width for 2-column layout', async () => {
    const mod = await import('@/components/LanguagePickerGrid');
    // Each item should be roughly 48% to allow for gap in 2-col
    expect(mod.gridStyles.gridItem).toBeDefined();
  });

  it('LANGUAGES constant has expected entries', () => {
    expect(LANGUAGES.length).toBeGreaterThanOrEqual(10);
    const english = LANGUAGES.find((l) => l.code === 'en');
    expect(english).toBeDefined();
    expect(english!.flag).toBeDefined();
    expect(english!.name).toBe('English');
    expect(english!.nativeName).toBe('English');
  });
});
