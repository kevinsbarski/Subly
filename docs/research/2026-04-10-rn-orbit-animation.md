# Web Research: React Native Orbiting Dot Animation with Reanimated

## Sources Used
Both Bright Data and WebSearch (WebSearch primary, Bright Data unavailable -- skipped)

## Key Findings

### 1. Circular Orbit Pattern: rotate + translateY

The confirmed pattern for orbiting a dot around a circle's circumference uses a two-transform approach in `useAnimatedStyle`. The rotation is applied first (which sets the angular position on the orbit), then translateY shifts the dot outward from center to the orbit radius. Because React Native applies transforms as matrix multiplications, the order in the array matters -- the translate happens in the already-rotated coordinate space, which naturally traces a circle.

```jsx
const rotation = useSharedValue(0);

useEffect(() => {
  rotation.value = withRepeat(
    withTiming(360, { duration: 3000, easing: Easing.linear }),
    -1, // infinite repeats
    false // no reverse
  );
}, []);

const orbitStyle = useAnimatedStyle(() => ({
  transform: [
    { rotate: `${rotation.value}deg` },
    { translateY: -85 }, // negative radius (85px = half of 170px diameter)
  ],
}));
```

This works because:
- `rotate` sets the angle around the center
- `translateY: -radius` moves the dot outward along the rotated Y-axis
- As rotation animates 0-360, the dot traces a perfect circle of the given radius

**The dot element must be positioned at the center of the orbit circle** (using absolute positioning centered on the parent). The transforms then move it to the orbit path.

### 2. Transform-Origin Workaround in React Native

React Native does NOT support CSS `transform-origin`. The default anchor point is always the center (0.5, 0.5) of the element. For the orbit pattern above, this is actually desirable -- we WANT the dot to rotate around its own center, and the translateY handles the orbit radius.

However, if you need a custom anchor point, the established pattern is:

```jsx
// Simulate transform-origin at (anchorX, anchorY)
transform: [
  { translateX: anchorX - width / 2 },
  { translateY: anchorY - height / 2 },
  { rotate: angle },  // your actual transform
  { translateX: -(anchorX - width / 2) },
  { translateY: -(anchorY - height / 2) },
]
```

Reusable helper function:
```jsx
const transformOrigin = (anchorPoint, originalCenter, transforms) => [
  { translateX: anchorPoint.x - originalCenter.x },
  { translateY: anchorPoint.y - originalCenter.y },
  ...transforms,
  { translateX: -(anchorPoint.x - originalCenter.x) },
  { translateY: -(anchorPoint.y - originalCenter.y) },
];
```

**For the orbiting dot use case: the simple rotate + translateY pattern is sufficient and preferred.** The transform-origin workaround is only needed if you want to rotate an element around a point other than its own center.

### 3. Glow Effect with boxShadow (New Architecture)

React Native 0.76+ with New Architecture supports the `boxShadow` style prop with CSS-like syntax. Since the project uses RN 0.81.5 with New Architecture enabled, this is the recommended approach.

```jsx
// Single colored glow
style={{
  width: 7,
  height: 7,
  borderRadius: 3.5,
  backgroundColor: '#4A9EFF',
  boxShadow: '0 0 8px 3px rgba(74, 158, 255, 0.8), 0 0 16px 6px rgba(74, 158, 255, 0.4)',
}}
```

Format: `offsetX offsetY blurRadius spreadRadius color`

Multi-layer technique for stronger glow:
```jsx
boxShadow: `
  0 0 8px 3px rgba(74, 158, 255, 0.8),
  0 0 16px 6px rgba(74, 158, 255, 0.4),
  0 0 24px 10px rgba(74, 158, 255, 0.2)
`
```

Platform notes:
- iOS: Works on all versions
- Android: Normal shadows require Android 9+, inset shadows require Android 10+
- Multiple shadows are supported on Android with New Architecture

**Do NOT use the old shadow props (shadowColor, shadowOffset, shadowOpacity, shadowRadius) -- these are iOS-only and less capable.**

### 4. Performance: 6+ Simultaneous withRepeat Animations

Running 6+ concurrent `withRepeat` animations on the UI thread is well within safe bounds:

- **Official limit guidance**: Reanimated docs recommend "no more than 100 animated components on low-end Android, 500 on iOS." Three orbiting dots with 2 shared values each = 6 animated values, far below any threshold.
- **UI thread execution**: All `withRepeat` + `withTiming` animations run entirely on the UI thread via worklets. Zero JS thread involvement means no bridge bottleneck.
- **Transform + opacity are "safe" properties**: These are GPU-accelerated and do not trigger layout recalculation. Each frame only needs to compute: new rotation value -> apply transform matrix. Minimal per-frame cost.
- **Shared value best practice**: Use one shared value per independent animation axis. For 3 dots, that means 3 shared values (one rotation per dot), which is trivial overhead.

Performance optimization flags (Reanimated 4.x):
- Enable `ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS` (v4.0.0+)
- Enable `IOS_SYNCHRONOUSLY_UPDATE_UI_PROPS` (v4.2.0+)
- These use fast native code paths for non-layout style updates

**Bottom line: 3 dots x 2 transforms each = 6 animated transforms is a trivially light workload for Reanimated's UI thread. No performance concerns at all.**

### 5. Complete Implementation Pattern

```jsx
import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const ORBIT_RADIUS = 85; // half of 170px diameter
const DOT_SIZE = 7;

const OrbitDot = ({ duration, reverse, color, shadowColor }) => {
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(reverse ? -360 : 360, {
        duration,
        easing: Easing.linear,
      }),
      -1,   // infinite
      false, // do not reverse direction
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${rotation.value}deg` },
      { translateY: -ORBIT_RADIUS },
    ],
  }));

  return (
    <Animated.View
      style={[
        styles.dot,
        {
          backgroundColor: color,
          boxShadow: `0 0 8px 3px ${shadowColor}, 0 0 16px 6px ${shadowColor}`,
        },
        animatedStyle,
      ]}
    />
  );
};

const OrbitingDots = () => (
  <View style={styles.container}>
    {/* The orbit ring (visual only) */}
    <View style={styles.orbitRing} />

    {/* Dots positioned at center, transforms move them to orbit */}
    <OrbitDot duration={3000} reverse={false} color="#4A9EFF" shadowColor="rgba(74,158,255,0.6)" />
    <OrbitDot duration={3000} reverse={true}  color="#FF6B8A" shadowColor="rgba(255,107,138,0.6)" />
    <OrbitDot duration={5000} reverse={false} color="#7B61FF" shadowColor="rgba(123,97,255,0.6)" />
  </View>
);

const styles = StyleSheet.create({
  container: {
    width: 170,
    height: 170,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orbitRing: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  dot: {
    position: 'absolute',
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
  },
});
```

### 6. withRepeat API Notes

- `withRepeat(animation, reps, reverse, callback, reduceMotion)`
- `reps = -1` or `0` for infinite
- `reverse = true` makes animation alternate (ping-pong), but only works with animation functions (withTiming, withSpring), NOT with animation modifiers (withSequence)
- For counter-clockwise orbit: animate to -360 instead of 360
- Callback receives boolean indicating whether animation completed

## Gotchas / Warnings

- **Transform order matters**: `[{ rotate }, { translateY }]` orbits correctly. Reversing the order (`translateY` first, then `rotate`) would just rotate the dot in place at an offset position -- NOT orbit.
- **Dot must be positioned at center**: The dot's base position (before transforms) must be at the exact center of the orbit container. Use `position: 'absolute'` with `alignItems: 'center'` + `justifyContent: 'center'` on the parent.
- **boxShadow requires New Architecture**: The string-based `boxShadow` prop only works on RN 0.76+ with New Architecture. Without it, fall back to `shadowColor`/`shadowOffset`/etc. (iOS only) or `elevation` (Android only).
- **Easing.linear is essential**: For smooth constant-speed orbit, use `Easing.linear`. Default easing (ease-in-out) causes acceleration/deceleration that looks wrong for orbit.
- **Avoid reading shared values on JS thread**: Never access `rotation.value` outside a worklet/useAnimatedStyle. This blocks the JS thread waiting for UI thread sync.
- **Android shadow minimum**: boxShadow requires Android 9+ for normal shadows. Verify your minimum SDK target.
- **withRepeat reverse caveat**: The `reverse` parameter makes the animation alternate directions (0->360->0->360...). For a continuously counter-clockwise orbit, use a negative target (-360) instead of `reverse: true`.

## References

- [Animated Circle Loading Screen with Reanimated 2 - Chrizog](https://chrizog.com/react-native-loading-circle-animation)
- [React Native Anchor Point and Rotations Guide - Chrizog](https://chrizog.com/react-native-rotation-anchor-point)
- [Beautiful Glowing Components on RN 0.76+ - Devas Life](https://www.devas.life/how-to-create-beautiful-glowing-components-on-react-native-0-76/)
- [withRepeat API Docs - Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/animations/withRepeat/)
- [Reanimated Performance Guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance/)
- [60FPS Animations in React Native - Callstack](https://www.callstack.com/blog/60fps-animations-in-react-native)
- [Shadow Props - React Native Docs](https://reactnative.dev/docs/shadow-props)
- [Reanimated 3 Ultimate Guide 2025 - DEV Community](https://dev.to/erenelagz/react-native-reanimated-3-the-ultimate-guide-to-high-performance-animations-in-2025-4ae4)

---
Web research complete.
