// src/components/Toast.tsx — Feedback toast with auto-dismiss
import React from 'react';
import { Text, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { colors, radii, fonts, fontSize, spacing } from '@/constants/design';

export const AUTO_DISMISS_MS = 3000;

export const TOAST_COLORS = {
  error: colors.error,
  success: colors.success,
} as const;

export type ToastType = keyof typeof TOAST_COLORS;

interface ToastProps {
  message: string;
  type: ToastType;
  visible: boolean;
  onDismiss: () => void;
}

export function Toast({ message, type, visible, onDismiss }: ToastProps) {
  const translateY = useSharedValue(-100);

  React.useEffect(() => {
    if (visible) {
      translateY.value = withTiming(60, { duration: 300 });
      const timer = setTimeout(() => {
        translateY.value = withTiming(-100, { duration: 300 }, () => {
          runOnJS(onDismiss)();
        });
      }, AUTO_DISMISS_MS);
      return () => clearTimeout(timer);
    } else {
      translateY.value = -100;
    }
  }, [visible, translateY, onDismiss]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        toastStyles.container,
        { borderLeftColor: TOAST_COLORS[type] },
        animatedStyle,
      ]}
      renderToHardwareTextureAndroid={Platform.OS === 'android'}
    >
      <Text style={toastStyles.text}>{message}</Text>
    </Animated.View>
  );
}

export const toastStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: spacing.lg,
    right: spacing.lg,
    backgroundColor: colors.toastBg,
    borderRadius: radii.md,
    borderLeftWidth: 4,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    overflow: 'hidden',
    zIndex: 9999,
  },
  text: {
    fontFamily: fonts.body,
    fontSize: fontSize.sm,
    color: colors.textPrimary,
  },
});
