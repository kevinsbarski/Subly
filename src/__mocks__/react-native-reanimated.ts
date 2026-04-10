// Mock react-native-reanimated for vitest
export const useSharedValue = (init: number) => ({ value: init });
export const useAnimatedStyle = (fn: () => any) => fn;
export const withRepeat = (anim: any) => anim;
export const withTiming = (toValue: number, _config?: any, _cb?: any) => toValue;
export const runOnJS = (fn: any) => fn;
export const Easing = { inOut: (e: any) => e, sin: 'sin', linear: 'linear' };
export const useFrameCallback = (_cb: any) => {};

const Animated = {
  View: 'Animated.View',
};
export default Animated;
