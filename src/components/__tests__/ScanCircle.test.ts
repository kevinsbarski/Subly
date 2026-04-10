import { describe, it, expect } from 'vitest';

describe('ScanCircle component', () => {
  it('exports ScanCircle function', async () => {
    const mod = await import('@/components/ScanCircle');
    expect(mod.ScanCircle).toBeDefined();
    expect(typeof mod.ScanCircle).toBe('function');
  });

  it('exports SCAN_CIRCLE constants with correct ring size', async () => {
    const mod = await import('@/components/ScanCircle');
    expect(mod.SCAN_CIRCLE).toBeDefined();
    expect(mod.SCAN_CIRCLE.RING_SIZE).toBe(170);
    expect(mod.SCAN_CIRCLE.INNER_INSET).toBe(14);
  });
});
