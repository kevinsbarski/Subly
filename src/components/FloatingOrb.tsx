// src/components/FloatingOrb.tsx — Single animated gradient circle for nebula background
import React from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { StyleSheet, Platform } from 'react-native';

interface FloatingOrbProps {
  color: string;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  opacity?: number;
  rangeX?: number;
  rangeY?: number;
  startFromEnd?: boolean;
}

export function FloatingOrb({
  color, size, initialX, initialY, duration,
  opacity = 0.3, rangeX = 40, rangeY = 30, startFromEnd = false,
}: FloatingOrbProps) {
  const translateX = useSharedValue(startFromEnd ? rangeX : 0);
  const translateY = useSharedValue(startFromEnd ? rangeY : 0);

  React.useEffect(() => {
    const targetX = startFromEnd ? 0 : rangeX;
    const targetY = startFromEnd ? 0 : rangeY;
    translateX.value = withRepeat(
      withTiming(targetX, { duration, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    translateY.value = withRepeat(
      withTiming(targetY, { duration: duration * 1.3, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [translateX, translateY, duration, rangeX, rangeY, startFromEnd]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  const orbRadius = Math.round(size / 2);

  return (
    <Animated.View
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
      style={[
        styles.orb,
        animatedStyle,
        {
          width: size,
          height: size,
          borderRadius: orbRadius,
          backgroundColor: color,
          left: initialX,
          top: initialY,
          opacity,
        },
      ]}
    />
  );
}

export const orbStyles = StyleSheet.create({
  orb: {
    position: 'absolute',
    overflow: 'hidden',
  },
});

const styles = orbStyles;
