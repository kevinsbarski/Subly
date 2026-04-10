import { describe, it, expect } from 'vitest';
import { colors, fonts, fontSize, radii } from '@/constants/design';

describe('HomeScreen styles', () => {
  it('exports homeScreenStyles with correct design tokens', async () => {
    const mod = await import('@/screens/HomeScreenStyles');
    expect(mod.homeScreenStyles).toBeDefined();
    expect(mod.homeScreenStyles.title).toBeDefined();
    expect(mod.homeScreenStyles.contentCenter).toBeDefined();
  });

  it('title uses xxl font size and body font', async () => {
    const { homeScreenStyles } = await import('@/screens/HomeScreenStyles');
    expect(homeScreenStyles.title.fontSize).toBe(fontSize.xxl);
    expect(homeScreenStyles.title.fontFamily).toBe(fonts.body);
    expect(homeScreenStyles.title.color).toBe(colors.textPrimary);
  });

  it('recent section header uses label color', async () => {
    const { homeScreenStyles } = await import('@/screens/HomeScreenStyles');
    expect(homeScreenStyles.sectionTitle.color).toBe(colors.textLabel);
  });

  it('screenshotCard has overflow hidden for borderRadius clipping', async () => {
    const { homeScreenStyles } = await import('@/screens/HomeScreenStyles');
    expect(homeScreenStyles.screenshotCard.borderRadius).toBe(radii.md);
    expect(homeScreenStyles.screenshotCard.overflow).toBe('hidden');
  });

  it('contentCenter uses flex centering', async () => {
    const { homeScreenStyles } = await import('@/screens/HomeScreenStyles');
    expect(homeScreenStyles.contentCenter.justifyContent).toBe('center');
    expect(homeScreenStyles.contentCenter.alignItems).toBe('center');
    expect(homeScreenStyles.contentCenter.flex).toBe(1);
  });
});
