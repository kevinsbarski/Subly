import { describe, it, expect } from 'vitest';
import { colors, radii, fonts, fontSize } from '@/constants/design';

describe('Toast Component', () => {
  it('exports Toast component', async () => {
    const mod = await import('@/components/Toast');
    expect(mod.Toast).toBeDefined();
    expect(typeof mod.Toast).toBe('function');
  });

  it('exports TOAST_COLORS with error and success variants', async () => {
    const { TOAST_COLORS } = await import('@/components/Toast');
    expect(TOAST_COLORS.error).toBe(colors.error);
    expect(TOAST_COLORS.success).toBe(colors.success);
  });

  it('exports toastStyles with glass-like background', async () => {
    const { toastStyles } = await import('@/components/Toast');
    expect(toastStyles.container).toBeDefined();
    expect(toastStyles.container.borderRadius).toBe(radii.md);
    expect(toastStyles.container.overflow).toBe('hidden');
  });

  it('toast container uses colors.toastBg design token instead of hardcoded rgba', async () => {
    const { toastStyles } = await import('@/components/Toast');
    const { colors } = await import('@/constants/design');
    expect(toastStyles.container.backgroundColor).toBe(colors.toastBg);
  });

  it('toast text uses body font', async () => {
    const { toastStyles } = await import('@/components/Toast');
    expect(toastStyles.text.fontFamily).toBe(fonts.body);
    expect(toastStyles.text.fontSize).toBe(fontSize.sm);
  });

  it('exports AUTO_DISMISS_MS constant of 3000ms', async () => {
    const { AUTO_DISMISS_MS } = await import('@/components/Toast');
    expect(AUTO_DISMISS_MS).toBe(3000);
  });
});

describe('useToast Hook', () => {
  it('exports useToast hook', async () => {
    const mod = await import('@/hooks/useToast');
    expect(mod.useToast).toBeDefined();
    expect(typeof mod.useToast).toBe('function');
  });
});
