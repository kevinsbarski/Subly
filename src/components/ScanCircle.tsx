// src/components/ScanCircle.tsx — 3D coin flip scan circle (drag to rotate, tap to execute)
import React, { useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withRepeat, withTiming,
  withSequence, withSpring, runOnJS, Easing, interpolateColor,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { colors, fonts, fontSize } from '@/constants/design';
import { strings } from '@/constants/strings';
import { FloatingOrb } from '@/components/FloatingOrb';
import { OrbitingSpark } from '@/components/OrbitingSpark';

export const SCAN_CIRCLE = { RING_SIZE: 170, INNER_INSET: 14 } as const;
const INNER_SIZE = SCAN_CIRCLE.RING_SIZE - SCAN_CIRCLE.INNER_INSET * 2;
const INNER_RADIUS = Math.round(INNER_SIZE / 2);
const WOBBLE_MS = 100;
const DRAG_RATIO = 1.2;
const SNAP_SPRING = { stiffness: 200, damping: 18, mass: 0.8 };

interface ScanCircleProps { onGallery: () => void; onCamera: () => void; processing?: boolean; }

export function ScanCircle({ onGallery, onCamera, processing = false }: ScanCircleProps) {
  const breathScale = useSharedValue(1);
  const wobbleX = useSharedValue(1);
  const wobbleY = useSharedValue(1);
  const flashOpacity = useSharedValue(0);
  const rotX = useSharedValue(0);
  const rotY = useSharedValue(0);
  const savedRotX = useSharedValue(0);
  const savedRotY = useSharedValue(0);
  const currentFace = useSharedValue(0);
  const glowOpacity = useSharedValue(0);

  React.useEffect(() => {
    breathScale.value = withRepeat(
      withTiming(1.06, { duration: 2000, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [breathScale]);

  const w = (v: number) => withTiming(v, { duration: WOBBLE_MS });
  const triggerWobble = useCallback((cb: () => void) => {
    wobbleX.value = withSequence(w(0.85), w(1.12), w(0.96), w(1.03),
      withTiming(1, { duration: WOBBLE_MS }, (f) => { if (f) runOnJS(cb)(); }));
    wobbleY.value = withSequence(w(1.15), w(0.88), w(1.04), w(0.97), w(1));
    flashOpacity.value = withSequence(w(0.25), withTiming(0, { duration: WOBBLE_MS * 4 }));
  }, [wobbleX, wobbleY, flashOpacity]);

  const gesture = useMemo(() => {
    const pan = Gesture.Pan().minDistance(6).enabled(!processing)
      .onBegin(() => { 'worklet';
        savedRotX.value = rotX.value; savedRotY.value = rotY.value;
        glowOpacity.value = withTiming(1, { duration: 150 });
      })
      .onUpdate((e) => { 'worklet';
        rotY.value = savedRotY.value + e.translationX * DRAG_RATIO;
        rotX.value = savedRotX.value - e.translationY * DRAG_RATIO;
      })
      .onEnd(() => { 'worklet';
        // Determine which face is showing using both axes (XOR)
        const ny = ((rotY.value % 360) + 360) % 360;
        const nx = ((rotX.value % 360) + 360) % 360;
        const yFlipped = ny >= 90 && ny < 270;
        const xFlipped = nx >= 90 && nx < 270;
        const showBack = yFlipped !== xFlipped;
        // Snap Y to nearest 0 or 180
        const tY = showBack ? 180 : 0;
        const dY = ((tY - rotY.value + 180) % 360) - 180;
        rotY.value = withSpring(rotY.value + dY, SNAP_SPRING);
        // Snap X always back to 0
        const dX = ((0 - rotX.value + 180) % 360) - 180;
        rotX.value = withSpring(rotX.value + dX, SNAP_SPRING);
        glowOpacity.value = withTiming(0, { duration: 300 });
        currentFace.value = showBack ? 1 : 0;
      });
    const tap = Gesture.Tap().maxDistance(10).enabled(!processing)
      .onEnd(() => { 'worklet';
        const cb = currentFace.value === 0 ? onGallery : onCamera;
        runOnJS(triggerWobble)(cb);
      });
    return Gesture.Exclusive(pan, tap);
  }, [triggerWobble, onCamera, onGallery, processing,
      rotX, rotY, savedRotX, savedRotY, currentFace, glowOpacity]);

  const breathStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: breathScale.value * wobbleX.value }, { scaleY: breathScale.value * wobbleY.value }],
    borderColor: interpolateColor(glowOpacity.value, [0, 1], [colors.sparkRingBorder, 'rgba(192,132,252,0.55)']),
  }));
  const coinStyle = useAnimatedStyle(() => ({
    transform: [{ perspective: 800 }, { rotateX: `${rotX.value}deg` }, { rotateY: `${rotY.value}deg` }],
  }));
  // Face switching based on both X and Y rotation (Fabric compat — no backfaceVisibility)
  const frontOpacity = useAnimatedStyle(() => {
    const ny = ((rotY.value % 360) + 360) % 360;
    const nx = ((rotX.value % 360) + 360) % 360;
    const yFlipped = ny >= 90 && ny < 270;
    const xFlipped = nx >= 90 && nx < 270;
    const showBack = yFlipped !== xFlipped; // XOR — either axis flipped = back face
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

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[st.ring, breathStyle]}>
        <OrbitingSpark color={colors.primary} orbitDuration={3000} clockwise ringSize={SCAN_CIRCLE.RING_SIZE} />
        <OrbitingSpark color={colors.secondary} orbitDuration={3000} clockwise={false} ringSize={SCAN_CIRCLE.RING_SIZE} />
        <OrbitingSpark color={colors.tertiary} orbitDuration={5000} clockwise ringSize={SCAN_CIRCLE.RING_SIZE} />
        <Animated.View style={[st.coin, coinStyle]} renderToHardwareTextureAndroid={Platform.OS === 'android'}>
          <Animated.View style={[st.face, st.front, frontOpacity]}>
            <FloatingOrb color={colors.orbPurple} size={70} initialX={10} initialY={50}
              duration={2200} opacity={0.45} rangeX={60} rangeY={-50} />
            <FloatingOrb color={colors.orbPink} size={55} initialX={60} initialY={10}
              duration={1800} opacity={0.4} rangeX={-55} rangeY={65} startFromEnd />
            <FloatingOrb color={colors.orbBlue} size={60} initialX={45} initialY={60}
              duration={2600} opacity={0.35} rangeX={-50} rangeY={-55} startFromEnd />
            <Animated.View style={[st.flash, flashStyle]} pointerEvents="none" />
            <View style={st.iconWrap}><Ionicons name="images-outline" size={32} color={colors.primary} />
              <Text style={[st.lbl, { color: colors.primary }]}>{strings.gallery}</Text></View>
          </Animated.View>
          <Animated.View style={[st.face, st.back, backOpacity, { transform: [{ rotateY: '180deg' }] }]}>
            <FloatingOrb color={colors.orbBlue} size={65} initialX={15} initialY={45}
              duration={2400} opacity={0.4} rangeX={55} rangeY={-45} />
            <FloatingOrb color={colors.orbPurple} size={55} initialX={55} initialY={15}
              duration={2000} opacity={0.35} rangeX={-50} rangeY={60} startFromEnd />
            <FloatingOrb color={colors.orbPink} size={60} initialX={40} initialY={65}
              duration={2800} opacity={0.4} rangeX={-45} rangeY={-50} startFromEnd />
            <View style={st.iconWrap}><Ionicons name="camera-outline" size={36} color={colors.secondary} />
              <Text style={[st.lbl, { color: colors.secondary }]}>{strings.camera}</Text></View>
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const st = StyleSheet.create({
  ring: { width: SCAN_CIRCLE.RING_SIZE, height: SCAN_CIRCLE.RING_SIZE, borderRadius: Math.round(SCAN_CIRCLE.RING_SIZE / 2),
    borderWidth: 1.5, borderColor: colors.sparkRingBorder, alignItems: 'center', justifyContent: 'center' },
  coin: { width: INNER_SIZE, height: INNER_SIZE },
  face: { position: 'absolute', width: INNER_SIZE, height: INNER_SIZE, borderRadius: INNER_RADIUS,
    backgroundColor: colors.innerCircleBg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  front: { borderWidth: 1.5, borderColor: colors.primary, zIndex: 2 },
  back: { borderWidth: 1.5, borderColor: colors.secondary, zIndex: 1 },
  flash: { position: 'absolute', width: INNER_SIZE, height: INNER_SIZE, borderRadius: INNER_RADIUS,
    backgroundColor: colors.white, zIndex: 5 },
  iconWrap: { alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  lbl: { fontSize: fontSize.xs, fontWeight: '600', fontFamily: fonts.body, marginTop: 4 },
});
