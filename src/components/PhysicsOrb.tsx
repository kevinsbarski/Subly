// src/components/PhysicsOrb.tsx — Physics-driven interactive orb with wobble deform
import React from 'react';
import { Dimensions, Platform, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useFrameCallback,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// E4 Bouncy Blob physics constants
const FRICTION = 0.985;
const WALL_BOUNCE = 0.85;
const PUSH_FORCE = 11;
const WOBBLE_SPRING = 0.06;
const WOBBLE_DAMPING = 0.86;
const SQUISH_STRENGTH = 0.4;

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
  const vx = useSharedValue((Math.random() - 0.5) * 0.4);
  const vy = useSharedValue((Math.random() - 0.5) * 0.4);
  const wsx = useSharedValue(0); // wobble scaleX deviation
  const wsy = useSharedValue(0);
  const wvx = useSharedValue(0); // wobble velocity
  const wvy = useSharedValue(0);
  const tapX = useSharedValue(0);
  const tapY = useSharedValue(0);

  const tap = Gesture.Tap().onEnd((e) => {
    'worklet';
    tapX.value = e.absoluteX;
    tapY.value = e.absoluteY;
  });

  useFrameCallback((info) => {
    'worklet';
    const dt = Math.min(info.timeSincePreviousFrame ?? 16, 50);
    const s = dt / 16.67;

    // Process tap impulse
    if (tapX.value !== 0 || tapY.value !== 0) {
      const dx = px.value - tapX.value;
      const dy = py.value - tapY.value;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = dx / dist;
      const ny = dy / dist;
      vx.value += nx * PUSH_FORCE;
      vy.value += ny * PUSH_FORCE;
      wvx.value += -nx * SQUISH_STRENGTH;
      wvy.value += -ny * SQUISH_STRENGTH;
      tapX.value = 0;
      tapY.value = 0;
    }

    // Integrate velocity
    vx.value *= Math.pow(FRICTION, s);
    vy.value *= Math.pow(FRICTION, s);
    px.value += vx.value * s;
    py.value += vy.value * s;

    // Wall bounces
    if (px.value < half) { px.value = half; vx.value = Math.abs(vx.value) * WALL_BOUNCE; wvx.value += SQUISH_STRENGTH * 0.3; }
    if (px.value > SCREEN_W - half) { px.value = SCREEN_W - half; vx.value = -Math.abs(vx.value) * WALL_BOUNCE; wvx.value -= SQUISH_STRENGTH * 0.3; }
    if (py.value < half) { py.value = half; vy.value = Math.abs(vy.value) * WALL_BOUNCE; wvy.value += SQUISH_STRENGTH * 0.3; }
    if (py.value > SCREEN_H - half) { py.value = SCREEN_H - half; vy.value = -Math.abs(vy.value) * WALL_BOUNCE; wvy.value -= SQUISH_STRENGTH * 0.3; }

    // Wobble spring integration
    wvx.value = wvx.value * WOBBLE_DAMPING - wsx.value * WOBBLE_SPRING;
    wsx.value += wvx.value;
    wvy.value = wvy.value * WOBBLE_DAMPING - wsy.value * WOBBLE_SPRING;
    wsy.value += wvy.value;

    // Dampen tiny wobble to zero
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
    <GestureDetector gesture={tap}>
      <Animated.View
        renderToHardwareTextureAndroid={Platform.OS === 'android'}
        style={[physicsOrbStyles.orb, animStyle, {
          width: size, height: size,
          borderRadius: Math.round(half),
          backgroundColor: color, opacity,
        }]}
      />
    </GestureDetector>
  );
}

export const physicsOrbStyles = StyleSheet.create({
  orb: { position: 'absolute', overflow: 'hidden' },
});
