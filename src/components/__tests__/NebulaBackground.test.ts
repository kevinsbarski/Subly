import { describe, it, expect } from 'vitest';
import { colors } from '@/constants/design';

describe('FloatingOrb Component', () => {
  it('exports FloatingOrb component', async () => {
    const mod = await import('@/components/FloatingOrb');
    expect(mod.FloatingOrb).toBeDefined();
    expect(typeof mod.FloatingOrb).toBe('function');
  });

  it('exports orbStyles with overflow hidden for Android clipping', async () => {
    const { orbStyles } = await import('@/components/FloatingOrb');
    expect(orbStyles.orb.overflow).toBe('hidden');
  });
});

describe('PhysicsOrb Component', () => {
  it('exports PhysicsOrb component', async () => {
    const mod = await import('@/components/PhysicsOrb');
    expect(mod.PhysicsOrb).toBeDefined();
    expect(typeof mod.PhysicsOrb).toBe('function');
  });

  it('exports physicsOrbStyles with overflow hidden', async () => {
    const { physicsOrbStyles } = await import('@/components/PhysicsOrb');
    expect(physicsOrbStyles.orb.overflow).toBe('hidden');
  });
});

describe('NebulaBackground Component', () => {
  it('exports NebulaBackground component', async () => {
    const mod = await import('@/components/NebulaBackground');
    expect(mod.NebulaBackground).toBeDefined();
    expect(typeof mod.NebulaBackground).toBe('function');
  });

  it('exports nebulaStyles with transparent background (orbs overlay)', async () => {
    const { nebulaStyles } = await import('@/components/NebulaBackground');
    expect(nebulaStyles.container.backgroundColor).toBe('transparent');
  });

  it('container is absolute positioned to fill screen', async () => {
    const { nebulaStyles } = await import('@/components/NebulaBackground');
    expect(nebulaStyles.container.position).toBe('absolute');
    expect(nebulaStyles.container.top).toBe(0);
    expect(nebulaStyles.container.left).toBe(0);
    expect(nebulaStyles.container.right).toBe(0);
    expect(nebulaStyles.container.bottom).toBe(0);
  });

  it('exports ORB_CONFIGS with three orbs using design token colors', async () => {
    const { ORB_CONFIGS } = await import('@/components/NebulaBackground');
    expect(ORB_CONFIGS).toHaveLength(3);
    const orbColors = ORB_CONFIGS.map((c: { color: string }) => c.color);
    expect(orbColors).toContain(colors.orbPurple);
    expect(orbColors).toContain(colors.orbPink);
    expect(orbColors).toContain(colors.orbBlue);
  });
});
