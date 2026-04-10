import { describe, it, expect } from 'vitest';

describe('StatsRow component', () => {
  it('exports StatsRow function', async () => {
    const mod = await import('@/components/StatsRow');
    expect(mod.StatsRow).toBeDefined();
    expect(typeof mod.StatsRow).toBe('function');
  });

  it('exports statsRowStyles with container using flexDirection row', async () => {
    const mod = await import('@/components/StatsRow');
    expect(mod.statsRowStyles).toBeDefined();
    expect(mod.statsRowStyles.container.flexDirection).toBe('row');
  });
});
