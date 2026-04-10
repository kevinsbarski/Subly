// src/components/NebulaBackground.tsx — Interactive physics orbs background
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '@/constants/design';
import { PhysicsOrb } from '@/components/PhysicsOrb';

export const ORB_CONFIGS = [
  { color: colors.orbPurple, size: 200, initialX: 60, initialY: 160 },
  { color: colors.orbPink, size: 160, initialX: 260, initialY: 380 },
  { color: colors.orbBlue, size: 180, initialX: 110, initialY: 640 },
] as const;

export function NebulaBackground() {
  return (
    <View style={nebulaStyles.container} pointerEvents="box-none">
      {ORB_CONFIGS.map((orb, index) => (
        <PhysicsOrb
          key={index}
          color={orb.color}
          size={orb.size}
          initialX={orb.initialX}
          initialY={orb.initialY}
        />
      ))}
    </View>
  );
}

export const nebulaStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    overflow: 'hidden',
  },
});
