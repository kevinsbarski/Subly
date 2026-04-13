// src/components/PhysicsOrb.tsx — Physics-driven decorative orb with wobble deform
import React from 'react';
import { Dimensions, Platform, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useFrameCallback,
  useAnimatedStyle,
} from 'react-native-reanimated';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// Physics constants
const FRICTION = 0.998;
const WALL_BOUNCE = 0.85;
const WOBBLE_SPRING = 0.06;
const WOBBLE_DAMPING = 0.86;
const SQUISH_STRENGTH = 0.4;
const MIN_SPEED = 0.75;
const DRIFT_STRENGTH = 0.02;

interface PhysicsOrbProps {
  color: string;
  size: number;
  initialX: number;
  initialY: number;
  opacity?: number;
}

export function PhysicsOrb({ color, size, initialX, initialY, opacity = 0.3 }: PhysicsOrbProps) {
  const half = size / 2;
  const px = useSharedValue(initialX);
  const py = useSharedValue(initialY);
  const vx = useSharedValue((Math.random() - 0.5) * 5.0);
  const vy = useSharedValue((Math.random() - 0.5) * 5.0);
  const wsx = useSharedValue(0);
  const wsy = useSharedValue(0);
  const wvx = useSharedValue(0);
  const wvy = useSharedValue(0);

  useFrameCallback((info) => {
    'worklet';
    const dt = Math.min(info.timeSincePreviousFrame ?? 16, 50);
    const s = dt / 16.67;

    // Random drift to keep movement interesting
    vx.value += (Math.random() - 0.5) * DRIFT_STRENGTH;
    vy.value += (Math.random() - 0.5) * DRIFT_STRENGTH;

    // Friction
    vx.value *= Math.pow(FRICTION, s);
    vy.value *= Math.pow(FRICTION, s);

    // Enforce minimum speed so orbs never stop
    const speed = Math.sqrt(vx.value * vx.value + vy.value * vy.value);
    if (speed < MIN_SPEED && speed > 0) {
      vx.value = (vx.value / speed) * MIN_SPEED;
      vy.value = (vy.value / speed) * MIN_SPEED;
    }

    // Integrate position
    px.value += vx.value * s;
    py.value += vy.value * s;

    // Wall bounces
    if (px.value < half) { px.value = half; vx.value = Math.abs(vx.value) * WALL_BOUNCE; wvx.value += SQUISH_STRENGTH * 0.3; }
    if (px.value > SCREEN_W - half) { px.value = SCREEN_W - half; vx.value = -Math.abs(vx.value) * WALL_BOUNCE; wvx.value -= SQUISH_STRENGTH * 0.3; }
    if (py.value < half) { py.value = half; vy.value = Math.abs(vy.value) * WALL_BOUNCE; wvy.value += SQUISH_STRENGTH * 0.3; }
    if (py.value > SCREEN_H - half) { py.value = SCREEN_H - half; vy.value = -Math.abs(vy.value) * WALL_BOUNCE; wvy.value -= SQUISH_STRENGTH * 0.3; }

    // Wobble spring
    wvx.value = wvx.value * WOBBLE_DAMPING - wsx.value * WOBBLE_SPRING;
    wsx.value += wvx.value;
    wvy.value = wvy.value * WOBBLE_DAMPING - wsy.value * WOBBLE_SPRING;
    wsy.value += wvy.value;

    if (Math.abs(wsx.value) < 0.001 && Math.abs(wvx.value) < 0.001) { wsx.value = 0; wvx.value = 0; }
    if (Math.abs(wsy.value) < 0.001 && Math.abs(wvy.value) < 0.001) { wsy.value = 0; wvy.value = 0; }
  });

  const animStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: px.value - half },
      { translateY: py.value - half },
      { scaleX: 1 + wsx.value },
      { scaleY: 1 + wsy.value },
    ],
  }));

  return (
    <Animated.View
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
      style={[physicsOrbStyles.orb, animStyle, {
        width: size, height: size,
        borderRadius: Math.round(half),
        backgroundColor: color, opacity,
      }]}
    />
  );
}

export const physicsOrbStyles = StyleSheet.create({
  orb: { position: 'absolute', overflow: 'hidden' },
});
