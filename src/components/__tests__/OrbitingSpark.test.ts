import { describe, it, expect } from 'vitest';

describe('OrbitingSpark component', () => {
  it('exports OrbitingSpark function', async () => {
    const mod = await import('@/components/OrbitingSpark');
    expect(mod.OrbitingSpark).toBeDefined();
    expect(typeof mod.OrbitingSpark).toBe('function');
  });

  it('exports SPARK_DEFAULTS with size 7', async () => {
    const mod = await import('@/components/OrbitingSpark');
    expect(mod.SPARK_DEFAULTS).toBeDefined();
    expect(mod.SPARK_DEFAULTS.size).toBe(7);
  });
});
