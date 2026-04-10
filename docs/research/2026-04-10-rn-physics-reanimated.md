# Web Research: Per-Frame Physics Simulation in React Native Reanimated

## Sources Used
Both WebSearch and WebFetch

---

## 1. useFrameCallback API for Per-Frame Physics

### Signature
```typescript
function useFrameCallback(
  callback: (frameInfo: FrameInfo) => void,
  autostart = true
): FrameCallback;
```

### frameInfo Object
- `timestamp` (number): System time in ms when the frame was rendered
- `timeSincePreviousFrame` (number | null): ms since last frame. **null on first frame**. ~16ms at 60Hz, ~8ms at 120Hz
- `timeSinceFirstFrame` (number): ms since callback activation

### Return Value
- `setActive(isActive: boolean)` - Start/stop the callback
- `isActive: boolean` - Whether currently running
- `callbackId: number` - Unique identifier

### Key Behavior
- Callback is **automatically workletized** and runs on the **UI thread**
- Works on Android, iOS, and Web

---

## 2. Combining useSharedValue with useFrameCallback

### Pattern for Physics Loop
```javascript
const posX = useSharedValue(0);
const posY = useSharedValue(0);
const velX = useSharedValue(0);
const velY = useSharedValue(0);

useFrameCallback((frameInfo) => {
  'worklet';
  const dt = frameInfo.timeSincePreviousFrame;
  if (dt === null) return; // skip first frame

  // Euler integration
  posX.value += velX.value * dt;
  posY.value += velY.value * dt;

  // Wall bounce
  if (posX.value < 0 || posX.value > BOUNDS_X) {
    velX.value *= -BOUNCE_FACTOR;
    posX.value = Math.max(0, Math.min(posX.value, BOUNDS_X));
  }
});
```

### Critical Rule: Frame-Rate Independence
**You MUST multiply velocities by `timeSincePreviousFrame`** (delta time). The frame rate can vary (60Hz vs 120Hz) and **increases when gestures are active** (documented in Reanimated issue #6189). Without delta-time multiplication, objects will move faster when the user is touching the screen.

Correct approach:
```javascript
const SPEED = 10 / 16; // pixels per ms (normalized to 16ms baseline)
posY.value += frameInfo.timeSincePreviousFrame * SPEED;
```

---

## 3. Tap Gesture with Exact Coordinates

### Gesture.Tap() Event Payload
The tap gesture event provides these coordinate properties:
- **`x`**: X position relative to the view attached to GestureDetector (in points)
- **`y`**: Y position relative to the view attached to GestureDetector (in points)
- **`absoluteX`**: X position relative to the window (in points)
- **`absoluteY`**: Y position relative to the window (in points)

**Recommendation**: Use `absoluteX`/`absoluteY` when the view can be transformed during the gesture.

### Integration with Reanimated Shared Values
```javascript
const tapX = useSharedValue(0);
const tapY = useSharedValue(0);

const tap = Gesture.Tap()
  .onEnd((event) => {
    // This callback is automatically workletized
    tapX.value = event.x;
    tapY.value = event.y;
    
    // Calculate push direction from tap to orb center
    const dx = orbX.value - event.x;
    const dy = orbY.value - event.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    // Apply impulse
    velX.value += (dx / dist) * IMPULSE_FORCE;
    velY.value += (dy / dist) * IMPULSE_FORCE;
  });

// Wrap in GestureDetector
<GestureDetector gesture={tap}>
  <Animated.View style={animatedStyle} />
</GestureDetector>
```

### Important: New API vs Legacy API
- **Use `Gesture.Tap()` with `GestureDetector`** (new API) -- NOT `TapGestureHandler` (legacy)
- **Use `onEnd`/`onBegin`/`onFinalize`** chainable methods -- NOT `useAnimatedGestureHandler` (deprecated for new gesture API)
- Callbacks are **automatically workletized** when Reanimated is installed

---

## 4. Performance: 3 Simultaneous Orbs via useFrameCallback

### Feasibility Assessment: SAFE
3 orbs is well within performance limits. Official docs state:
- **~100 animated components** safe on low-end Android
- **~500 animated components** safe on iOS
- 3 orbs with ~6 shared values each (posX, posY, velX, velY, scaleX, scaleY) = 18 total shared values -- trivial

### Performance Optimization Checklist

1. **Wrap frame callback in useCallback** to prevent re-registration on every render:
   ```javascript
   const physicsUpdate = useCallback((frameInfo) => {
     'worklet';
     // physics code here
   }, []);
   useFrameCallback(physicsUpdate);
   ```
   (If using React Compiler, this is handled automatically)

2. **Use a single useFrameCallback** for all 3 orbs rather than 3 separate callbacks:
   ```javascript
   useFrameCallback((frameInfo) => {
     'worklet';
     const dt = frameInfo.timeSincePreviousFrame;
     if (dt === null) return;
     updateOrb(orb1, dt);
     updateOrb(orb2, dt);
     updateOrb(orb3, dt);
   });
   ```

3. **Animate only transform/opacity** -- avoid layout-affecting properties (top, left, width, height, margin, padding). Use `transform: [{ translateX }, { translateY }, { scaleX }, { scaleY }]`

4. **Enable synchronous UI prop updates** (Reanimated 4.0+):
   - `ANDROID_SYNCHRONOUSLY_UPDATE_UI_PROPS` (4.0.0+)
   - `IOS_SYNCHRONOUSLY_UPDATE_UI_PROPS` (4.2.0+)
   These enable a fast code path for non-layout style updates

5. **Memoize gesture objects** with `useMemo` to avoid reattachment during renders

6. **Never read shared values on JS thread** -- only access `.value` inside worklets

---

## 5. Custom Spring Physics (Manual, Not withSpring)

### Why Manual Spring?
`withSpring` runs as an opaque animation -- you cannot control per-frame behavior, combine it with velocity from other sources, or limit oscillation count. A manual spring in `useFrameCallback` gives full control.

### Euler Integration Spring Formula
```javascript
// Inside useFrameCallback worklet
const dt = frameInfo.timeSincePreviousFrame / 1000; // convert to seconds
if (dt === null || dt === 0) return;

// For each axis (e.g., scaleX spring back to 1.0):
const displacement = scaleX.value - REST_SCALE; // how far from rest
const springForce = -STIFFNESS * displacement;
const dampingForce = -DAMPING * scaleVelX.value;
const acceleration = (springForce + dampingForce) / MASS;

scaleVelX.value += acceleration * dt;
scaleX.value += scaleVelX.value * dt;

// Optional: clamp to rest when oscillation is negligible
if (Math.abs(displacement) < 0.001 && Math.abs(scaleVelX.value) < 0.001) {
  scaleX.value = REST_SCALE;
  scaleVelX.value = 0;
}
```

### Parameter Guide
| Parameter   | Effect                                           | Typical Range |
|-------------|--------------------------------------------------|---------------|
| STIFFNESS   | Higher = snappier return to rest (steel vs rubber)| 100-500       |
| DAMPING     | Higher = faster settling, less oscillation        | 5-30          |
| MASS        | Higher = more inertia, slower response            | 0.5-3         |

### Controlling Oscillation Count
To achieve exactly N oscillations before settling, you need underdamped spring conditions:
- **Critical damping**: `damping = 2 * sqrt(stiffness * mass)` -- no oscillation
- **Underdamped** (oscillates): `damping < 2 * sqrt(stiffness * mass)`
- More oscillations = lower damping relative to critical damping
- Practical approach: tune damping by feel, counting oscillations visually

### Reanimated withSpring Reference (for comparison)
withSpring supports physics-based config: `{ mass, stiffness, damping }` OR duration-based config: `{ duration, dampingRatio }` -- but NOT both mixed.

---

## 6. TapGestureHandler locationX/locationY in Worklet Context

### Answer: YES, fully supported

The `Gesture.Tap()` event object provides:
- **`x`** / **`y`**: Position relative to the attached view (equivalent to legacy `locationX`/`locationY`)
- **`absoluteX`** / **`absoluteY`**: Position relative to the window

These are available in all tap callbacks (`onBegin`, `onStart`, `onEnd`, `onFinalize`) and the callbacks are **automatically workletized** when Reanimated is installed, meaning you can directly read/write shared values inside them.

### Complete Tap-to-Push Pattern
```javascript
const tap = Gesture.Tap()
  .onEnd((event) => {
    // event.x and event.y give tap position relative to the GestureDetector view
    const dx = orbPosX.value - event.x;
    const dy = orbPosY.value - event.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
      const normalX = dx / distance;
      const normalY = dy / distance;
      orbVelX.value += normalX * PUSH_FORCE;
      orbVelY.value += normalY * PUSH_FORCE;

      // Trigger deform spring
      orbScaleX.value = 1.3;
      orbScaleY.value = 0.7;
    }
  });
```

---

## Gotchas / Warnings

1. **Frame rate changes with gestures**: When a gesture is active, the frame rate can increase significantly (documented issue #6189). Always use `timeSincePreviousFrame` for delta-time calculations, never assume fixed 16ms frames.

2. **First frame is null**: `timeSincePreviousFrame` is `null` on the first frame after activation. Always guard against this.

3. **Do NOT mix physics-based and duration-based spring configs** in withSpring: `{ mass, stiffness, damping }` and `{ duration, dampingRatio }` are mutually exclusive.

4. **Memoize frame callbacks**: Wrap in `useCallback` to prevent re-registration on every render (unless using React Compiler).

5. **Never read shared values on JS thread**: Only access `.value` inside worklets running on the UI thread.

6. **Use new Gesture API**: `TapGestureHandler` component is legacy. Use `Gesture.Tap()` with `GestureDetector` instead. Similarly, `useAnimatedGestureHandler` is for the old API.

7. **Euler integration stability**: For very high velocities or stiffness, simple Euler integration can become unstable. Consider clamping maximum velocity or using semi-implicit Euler (update velocity first, then position with new velocity).

8. **dt conversion**: `timeSincePreviousFrame` is in **milliseconds**. If your physics constants assume seconds, divide by 1000.

---

## References

- [useFrameCallback API Docs](https://docs.swmansion.com/react-native-reanimated/docs/advanced/useFrameCallback/)
- [useSharedValue API Docs](https://docs.swmansion.com/react-native-reanimated/docs/core/useSharedValue/)
- [Handling Gestures with Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/handling-gestures/)
- [Reanimated Performance Guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/performance/)
- [Customizing Animations (Spring Config)](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/customizing-animation/)
- [withSpring API Docs](https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring/)
- [TapGestureHandler Event Payload](https://docs.swmansion.com/react-native-gesture-handler/docs/gesture-handlers/tap-gh/)
- [Tap Gesture (New API)](https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/tap-gesture/)
- [useFrameCallback + Gesture Speed Issue #6189](https://github.com/software-mansion/react-native-reanimated/issues/6189)
- [Reanimated Bounce Library (reference)](https://github.com/huangruoqi/react-native-reanimated-bounce)
- [2D Physics with Matter.js + Skia (Expo blog)](https://expo.dev/blog/build-2d-game-style-physics-with-matter-js-and-react-native-skia)

---
Web research complete.
