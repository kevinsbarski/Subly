// src/components/BottomSheet.tsx — Reusable animated bottom sheet
import React, { useState } from 'react';
import { Pressable, View, ScrollView, StyleSheet, Dimensions, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { colors, radii, shadows, spacing } from '@/constants/design';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const SLIDE_DURATION = 300;

interface BottomSheetProps {
  visible: boolean;
  onDismiss: () => void;
  children: React.ReactNode;
}

export function BottomSheet({ visible, onDismiss, children }: BottomSheetProps) {
  const [mounted, setMounted] = useState(visible);
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const overlayOpacity = useSharedValue(0);

  const handleUnmount = React.useCallback(() => setMounted(false), []);

  React.useEffect(() => {
    if (visible) {
      setMounted(true);
      translateY.value = withTiming(0, { duration: SLIDE_DURATION });
      overlayOpacity.value = withTiming(1, { duration: SLIDE_DURATION });
    } else {
      translateY.value = withTiming(SCREEN_HEIGHT, { duration: SLIDE_DURATION },
        () => { runOnJS(handleUnmount)(); });
      overlayOpacity.value = withTiming(0, { duration: SLIDE_DURATION });
    }
  }, [visible, translateY, overlayOpacity, handleUnmount]);

  const sheetAnim = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const overlayAnim = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  if (!mounted) return null;

  return (
    <View style={bottomSheetStyles.wrapper}>
      <Animated.View style={[bottomSheetStyles.overlay, overlayAnim]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onDismiss} />
      </Animated.View>
      <Animated.View
        style={[bottomSheetStyles.sheet, sheetAnim]}
        renderToHardwareTextureAndroid={Platform.OS === 'android'}
      >
        <View style={bottomSheetStyles.handleRow}>
          <View style={bottomSheetStyles.handle} />
        </View>
        <ScrollView style={bottomSheetStyles.content} bounces={false} showsVerticalScrollIndicator={false}>{children}</ScrollView>
      </Animated.View>
    </View>
  );
}

export const bottomSheetStyles = StyleSheet.create({
  wrapper: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },
  sheet: {
    backgroundColor: colors.glassBgHeavy,
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    borderCurve: 'continuous',
    overflow: 'hidden',
    boxShadow: shadows.sheet,
    maxHeight: SCREEN_HEIGHT * 0.65,
  },
  handleRow: {
    alignItems: 'center',
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.textMuted,
  },
  content: {
    padding: spacing.lg,
  },
});
