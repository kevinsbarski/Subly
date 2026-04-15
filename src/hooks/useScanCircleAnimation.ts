// src/hooks/useScanCircleAnimation.ts — Face-switching animated styles for ScanCircle
import { useAnimatedStyle, interpolateColor } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import { colors } from '@/constants/design';

interface AnimationValues {
  breathScale: SharedValue<number>;
  wobbleX: SharedValue<number>;
  wobbleY: SharedValue<number>;
  flashOpacity: SharedValue<number>;
  rotX: SharedValue<number>;
  rotY: SharedValue<number>;
  glowOpacity: SharedValue<number>;
}

export function useScanCircleAnimation(values: AnimationValues) {
  const { breathScale, wobbleX, wobbleY, flashOpacity, rotX, rotY, glowOpacity } = values;

  const breathStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: breathScale.value * wobbleX.value }, { scaleY: breathScale.value * wobbleY.value }],
    borderColor: interpolateColor(glowOpacity.value, [0, 1], [colors.sparkRingBorder, 'rgba(192,132,252,0.55)']),
  }));

  const coinStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 800 }, { rotateX: `${rotX.value}deg` }, { rotateY: `${rotY.value}deg` }],
  }));

  // Face switching based on both X and Y rotation (Fabric compat -- no backfaceVisibility)
  const frontOpacity = useAnimatedStyle(() => {
    const ny = ((rotY.value % 360) + 360) % 360;
    const nx = ((rotX.value % 360) + 360) % 360;
    const yFlipped = ny >= 90 && ny < 270;
    const xFlipped = nx >= 90 && nx < 270;
    const showBack = yFlipped !== xFlipped; // XOR -- either axis flipped = back face
    return { opacity: showBack ? 0 : 1 };
  });

  const backOpacity = useAnimatedStyle(() => {
    const ny = ((rotY.value % 360) + 360) % 360;
    const nx = ((rotX.value % 360) + 360) % 360;
    const yFlipped = ny >= 90 && ny < 270;
    const xFlipped = nx >= 90 && nx < 270;
    const showBack = yFlipped !== xFlipped;
    return { opacity: showBack ? 1 : 0 };
  });

  const flashStyle = useAnimatedStyle(() => ({ opacity: flashOpacity.value }));

  return { breathStyle, coinStyle, frontOpacity, backOpacity, flashStyle };
}
