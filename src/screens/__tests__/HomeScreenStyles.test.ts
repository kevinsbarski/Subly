import { describe, it, expect } from 'vitest';

describe('HomeScreenStyles', () => {
  it('exports homeScreenStyles with centered content layout', async () => {
    const mod = await import('@/screens/HomeScreenStyles');
    expect(mod.homeScreenStyles).toBeDefined();
    expect(mod.homeScreenStyles.contentCenter).toBeDefined();
    expect(mod.homeScreenStyles.contentCenter.justifyContent).toBe('center');
    expect(mod.homeScreenStyles.contentCenter.alignItems).toBe('center');
  });

  it('has bottomSection style for pinned recent section', async () => {
    const mod = await import('@/screens/HomeScreenStyles');
    expect(mod.homeScreenStyles.bottomSection).toBeDefined();
  });

  it('title uses xxl font size', async () => {
    const { fontSize } = await import('@/constants/design');
    const mod = await import('@/screens/HomeScreenStyles');
    expect(mod.homeScreenStyles.title.fontSize).toBe(fontSize.xxl);
  });
});
