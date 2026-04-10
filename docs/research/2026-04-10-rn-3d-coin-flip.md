# Web Research: React Native 3D Coin Flip with Reanimated

## Sources Used
WebSearch + WebFetch (multiple pages)

---

## 1. backfaceVisibility: 'hidden' with Reanimated Animated Transforms

### Status: Works on both iOS and Android (with caveats)

- `backfaceVisibility: 'hidden'` was iOS-only for a long time. Android support was added via PR #15970, merged September 7, 2018. It shipped in React Native 0.57+.
- The Android implementation computes backface visibility from `getRotationX()` and `getRotationY()` on the native view, rather than decomposing the full transform matrix. This means it works reliably with standard `rotateX`/`rotateY` transforms.
- On React Native 0.81.5 (your version), both platforms support it.

### Known Gotchas

- **Android flicker on first render**: If both the front and back `Animated.View` haven't been rendered/laid out yet, there can be a flicker. Workaround: ensure both views are rendered from mount (just with the back face hidden via the style), not conditionally mounted.
- **Type mismatch with Reanimated**: There have been TypeScript type incompatibilities between Reanimated's style types and React Native's `backfaceVisibility` type. If you hit a TS error, cast via `as any` on the style or use `// @ts-ignore` on the specific property. This was reported in Reanimated issue #4840.
- **Must be on the same view as the transform**: `backfaceVisibility: 'hidden'` must be set on the `Animated.View` that also carries the `transform` with the rotation. It won't work if set on a parent or child.

### Proven Pattern (from Reanimated official docs + GeekyAnts)

```tsx
// Front card: interpolate 0 -> 180deg
const frontStyle = useAnimatedStyle(() => {
  const rotateValue = interpolate(flip.value, [0, 1], [0, 180]);
  return {
    transform: [{ perspective: 1000 }, { rotateY: `${rotateValue}deg` }],
    backfaceVisibility: 'hidden',
  };
});

// Back card: interpolate 180 -> 360deg
const backStyle = useAnimatedStyle(() => {
  const rotateValue = interpolate(flip.value, [0, 1], [180, 360]);
  return {
    transform: [{ perspective: 1000 }, { rotateY: `${rotateValue}deg` }],
    backfaceVisibility: 'hidden',
  };
});
```

Both views are absolutely positioned on top of each other. The back view starts at 180deg (hidden). When `flip.value` animates from 0 to 1, the front rotates to 180deg (hidden) and the back rotates to 360deg (visible).

---

## 2. Gesture.Exclusive() with Pan + Tap (RNGH v2)

### Pattern: Pan wins on drag, Tap wins on quick press

```tsx
const pan = Gesture.Pan()
  .minDistance(10)           // Must drag 10px before pan activates
  .onStart(...)
  .onUpdate(...)
  .onEnd(...);

const tap = Gesture.Tap()
  .maxDuration(250)          // Must release within 250ms
  .onEnd(() => {
    // Flip the coin
  });

// Pan listed first = higher priority
// If pan activates (finger moves 10px+), tap is cancelled
// If finger lifts before 10px movement, tap fires
const composed = Gesture.Exclusive(pan, tap);
```

### How Gesture.Exclusive() works

- First gesture in the argument list has highest priority.
- A gesture can activate only after all higher-priority gestures before it have **failed**.
- Pan gesture fails if the finger lifts before `minDistance` is exceeded, allowing tap to activate.

### Recommended Configuration

| Property | Value | Reason |
|----------|-------|--------|
| `pan.minDistance` | 10 | Small enough for responsiveness, large enough to distinguish from taps |
| `tap.maxDuration` | 250 | Standard tap duration threshold |
| `pan.activeOffsetX` / `activeOffsetY` | `[-10, 10]` | Alternative to minDistance; finger must move 10px on either axis to activate pan |
| `pan.failOffsetX` / `failOffsetY` | Not needed for this pattern | Only needed when you want pan to fail on certain axes |

### activeOffsetX/Y vs minDistance

- `minDistance(N)` activates pan when finger moves N points in any direction (radial).
- `activeOffsetX([-N, N])` activates pan only when horizontal movement exceeds N points. The pan fails if vertical movement exceeds the fail offset first.
- For a coin that should rotate on both axes (3D tilt), use `minDistance(10)` since you want pan on any axis.

### Important: Gesture delivery

With `Gesture.Exclusive(pan, tap)`, pan is evaluated first. If the user's finger moves more than `minDistance` before lifting, pan wins and tap never fires. If the finger lifts before `minDistance`, pan fails and tap gets evaluated.

---

## 3. Snapping Rotation to Nearest 180-degree Increment with withSpring

### Snap Logic (in pan's onEnd handler)

```tsx
.onEnd((event) => {
  'worklet';
  // Current rotation in degrees
  const currentX = rotationX.value;
  const currentY = rotationY.value;

  // Snap to nearest 180-degree increment
  const snapX = Math.round(currentX / 180) * 180;
  const snapY = Math.round(currentY / 180) * 180;

  // Use velocity from gesture for natural feel
  rotationX.value = withSpring(snapX, {
    velocity: event.velocityY / 5,  // Scale down gesture velocity
    damping: 15,
    stiffness: 150,
    mass: 1,
  });

  rotationY.value = withSpring(snapY, {
    velocity: event.velocityX / 5,
    damping: 15,
    stiffness: 150,
    mass: 1,
  });
})
```

### Spring Config for "Coin Settle" Feel

**Satisfying coin settle (recommended starting point):**

| Parameter | Value | Effect |
|-----------|-------|--------|
| `stiffness` | 150 | Moderate spring tension - not too snappy, not too sluggish |
| `damping` | 15 | Moderate damping - allows 1-2 gentle oscillations before settling |
| `mass` | 1 | Standard mass - feels like a coin, not a bowling ball |
| `velocity` | from event | Passes gesture velocity for natural momentum |
| `overshootClamping` | false | Allow slight overshoot for realistic settle |

**Alternative configs:**

- **Snappy settle** (less bounce): `{ stiffness: 200, damping: 20, mass: 0.8 }`
- **Weighty coin** (more inertia): `{ stiffness: 120, damping: 12, mass: 1.5 }`
- **Quick snap** (minimal oscillation): `{ stiffness: 300, damping: 25, mass: 1 }`

**Duration-based alternative** (simpler to tune):

```tsx
withSpring(snapValue, {
  duration: 600,
  dampingRatio: 0.7,  // Underdamped = slight bounce
});
```

### Important: stiffness/damping vs duration/dampingRatio

These are **mutually exclusive** config modes in Reanimated. You cannot mix them. The `stiffness`/`damping` pair uses a physics-based model. The `duration`/`dampingRatio` pair is perceptual (actual duration is ~1.5x the specified value).

---

## 4. Performance of perspective + rotateX + rotateY with useAnimatedStyle

### Key Facts

- All Reanimated `useAnimatedStyle` worklets run on the **UI thread**, not the JS thread. This means even if JS is busy, animations remain smooth at 60fps.
- `perspective` + `rotateX` + `rotateY` are standard GPU-accelerated transforms on both iOS and Android. There is no special performance penalty for 3D transforms vs 2D.
- On pan gesture update (dragging the coin), the shared values update on the UI thread and the animated style recalculates the transform each frame. This is the intended use case.

### Gotchas

1. **Perspective must be first in the transform array**: On Android, 3D rotation without `perspective` may not render at all, or may look flat/broken. Always include it.

2. **Keep worklets lean**: Every `useAnimatedStyle` mapping runs every frame. Avoid expensive calculations (complex interpolation chains, conditional logic). Simple math (`value * factor`) is fine.

3. **Avoid reading shared values on the JS thread**: Never do `console.log(sharedValue.value)` outside a worklet. Use `runOnJS` if you need to communicate back to JS.

4. **Multiple useAnimatedStyle hooks add up**: Each animated view with its own `useAnimatedStyle` is a frame-by-frame mapping. For a coin with orbiting sparks, each spark's animated style costs something. Consider using a single shared value that all sparks derive from, rather than independent animations.

5. **New Architecture (Fabric) benefit**: With New Architecture enabled (your setup), Reanimated can synchronously update native views, reducing frame drops during rapid gesture-driven updates.

6. **cancelAnimation on unmount**: If the coin component unmounts while a spring is running, call `cancelAnimation(sharedValue)` to free resources.

### Performance for 170px coin with orbiting sparks

A 170px diameter coin with `perspective` + `rotateX` + `rotateY` transforms will perform well. The concern would be if you have many (10+) orbiting spark elements each with their own `useAnimatedStyle`. Strategies:

- Derive spark positions from the coin's shared rotation values in a single worklet
- Use `useDerivedValue` to compute spark transforms from the coin's rotation, then apply to each spark
- Consider whether sparks need independent animation or can be grouped

---

## 5. Composing scale + rotateX + rotateY in a Single Transform Array

### Yes, you can compose them in one array

React Native's `transform` prop accepts an array of transform objects. You can freely mix `scale`, `rotateX`, `rotateY`, `perspective`, `translateX`, `translateY`, etc.

### Transform Order (CRITICAL)

Transforms are applied in **reverse array order** due to matrix multiplication rules (right-to-left). The **last item in the array is applied first** to the element.

### Correct Order for 3D Coin

```tsx
transform: [
  { perspective: 1000 },    // Applied LAST (camera projection wraps everything)
  { scale: 1.1 },           // Applied 3rd (scales after rotation)
  { rotateX: `${rx}deg` },  // Applied 2nd
  { rotateY: `${ry}deg` },  // Applied FIRST (innermost transform)
]
```

**Reading this array**: "First rotate around Y, then rotate around X, then scale, then apply perspective projection."

### Why This Order Matters

- **Perspective first in array** (last applied): It must wrap all other transforms to create proper 3D projection. Without it first, Android may not render 3D effects. The perspective acts as a camera distance.
- **Scale before rotations** (in array, after perspective): If scale is after rotations in the array (applied before), scaling happens in local space before rotation, which usually looks wrong for a coin (the coin gets stretched along the original axes, then rotated). Placing scale before rotations in the array means it's applied after rotation, preserving the circular shape.
- **rotateX and rotateY last in array** (applied first): These are the innermost transforms applied directly to the element.

### Alternative: If you want scale to animate independently

```tsx
transform: [
  { perspective: 1000 },
  { rotateX: `${rx}deg` },
  { rotateY: `${ry}deg` },
  { scale: pressScale },     // Applied first; coin scales then rotates
]
```

This works for a "press to shrink" effect where you want the coin to scale in its own plane before 3D rotation.

### No transformOrigin (workaround needed for off-center rotation)

React Native does not have a `transform-origin` property (or it's very new/limited). The anchor point is always the center of the view. For a centered 170px coin, this is fine -- rotation happens around the center by default. If you needed off-center rotation, you'd need translate-rotate-translate-back pattern.

---

## Gotchas / Warnings Summary

1. **Android requires perspective in transform array** for 3D rotations to render correctly
2. **backfaceVisibility flicker on Android** if views aren't pre-rendered at mount time
3. **TypeScript type conflict** between Reanimated and RN for `backfaceVisibility` property
4. **Transform order is reverse** of array order (last in array = applied first)
5. **stiffness/damping and duration/dampingRatio are mutually exclusive** in withSpring config
6. **Multiple useAnimatedStyle hooks** on many spark elements can add up -- derive from shared values
7. **Pan minDistance of 10** is the sweet spot for distinguishing tap vs drag
8. **Scale placement in transform array** matters -- usually put it between perspective and rotations

## References

- [Reanimated Flip Card Example](https://docs.swmansion.com/react-native-reanimated/examples/flipCard/)
- [Reanimated withSpring API](https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring/)
- [Reanimated Performance Guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance/)
- [RNGH Gesture Composition](https://docs.swmansion.com/react-native-gesture-handler/docs/fundamentals/gesture-composition/)
- [RNGH Pan Gesture API](https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/pan-gesture/)
- [React Native Transforms Docs](https://reactnative.dev/docs/transforms)
- [React Native Anchor Point & Rotations Guide](https://chrizog.com/react-native-rotation-anchor-point)
- [GeekyAnts Flip Card Tutorial](https://geekyants.com/blog/how-to-build-simple-card-flip-animation-in-react-native-using-reanimated-v2)
- [backfaceVisibility Android Support PR #15970](https://github.com/facebook/react-native/pull/15970)
- [backfaceVisibility Android Bug #9718](https://github.com/facebook/react-native/issues/9718)
- [Reanimated Type Incompatibility #4840](https://github.com/software-mansion/react-native-reanimated/issues/4840)

---
Web research complete.
