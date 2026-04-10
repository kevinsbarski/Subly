// src/components/OrbitingSpark.tsx — Single glowing dot orbiting a circle
import React from 'react';
import { View, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

export const SPARK_DEFAULTS = { size: 7 } as const;

interface OrbitingSparkProps {
  color: string;
  orbitDuration: number;
  clockwise?: boolean;
  ringSize: number;
  sparkSize?: number;
}

export function OrbitingSpark({
  color,
  orbitDuration,
  clockwise = true,
  ringSize,
  sparkSize = SPARK_DEFAULTS.size,
}: OrbitingSparkProps) {
  const rotation = useSharedValue(0);
  const radius = ringSize / 2;

  React.useEffect(() => {
    rotation.value = withRepeat(
      withTiming(clockwise ? 360 : -360, {
        duration: orbitDuration,
        easing: Easing.linear,
      }),
      -1,
      false,
    );
  }, [rotation, orbitDuration, clockwise]);

  const orbitStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${rotation.value}deg` },
      { translateY: -radius },
    ],
  }));

  const halfSpark = Math.round(sparkSize / 2);
  const glowShadow = `0 0 10 0 ${color}, 0 0 20 0 ${color}40`;

  return (
    <Animated.View
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
      style={[
        {
          position: 'absolute',
          width: sparkSize,
          height: sparkSize,
          borderRadius: halfSpark,
          backgroundColor: color,
          left: radius - halfSpark,
          top: radius - halfSpark,
          boxShadow: glowShadow,
        },
        orbitStyle,
      ]}
    />
  );
}
