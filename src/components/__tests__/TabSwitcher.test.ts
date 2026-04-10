import { describe, it, expect } from 'vitest';
import { colors, radii, fonts, fontSize, spacing } from '@/constants/design';

describe('TabSwitcher Component', () => {
  it('exports TabSwitcher component', async () => {
    const mod = await import('@/components/TabSwitcher');
    expect(mod.TabSwitcher).toBeDefined();
    expect(typeof mod.TabSwitcher).toBe('function');
  });

  it('exports tabSwitcherStyles with design tokens', async () => {
    const { tabSwitcherStyles } = await import('@/components/TabSwitcher');
    expect(tabSwitcherStyles).toBeDefined();
    expect(tabSwitcherStyles.container).toBeDefined();
    expect(tabSwitcherStyles.tab).toBeDefined();
    expect(tabSwitcherStyles.activeTab).toBeDefined();
    expect(tabSwitcherStyles.tabText).toBeDefined();
    expect(tabSwitcherStyles.activeTabText).toBeDefined();
  });

  it('container uses glass background and rounded shape', async () => {
    const { tabSwitcherStyles } = await import('@/components/TabSwitcher');
    expect(tabSwitcherStyles.container.backgroundColor).toBe(colors.glassBg);
    expect(tabSwitcherStyles.container.borderRadius).toBe(radii.md);
    expect(tabSwitcherStyles.container.overflow).toBe('hidden');
  });

  it('active tab uses primary color background', async () => {
    const { tabSwitcherStyles } = await import('@/components/TabSwitcher');
    expect(tabSwitcherStyles.activeTab.backgroundColor).toBe(colors.glassBgHeavy);
    expect(tabSwitcherStyles.activeTab.borderRadius).toBe(radii.sm);
  });

  it('tab text uses correct font tokens', async () => {
    const { tabSwitcherStyles } = await import('@/components/TabSwitcher');
    expect(tabSwitcherStyles.tabText.fontFamily).toBe(fonts.body);
    expect(tabSwitcherStyles.tabText.fontSize).toBe(fontSize.md);
    expect(tabSwitcherStyles.tabText.color).toBe(colors.textMuted);
  });

  it('active tab text uses primary text color', async () => {
    const { tabSwitcherStyles } = await import('@/components/TabSwitcher');
    expect(tabSwitcherStyles.activeTabText.color).toBe(colors.textPrimary);
    expect(tabSwitcherStyles.activeTabText.fontWeight).toBe('600');
  });
});
