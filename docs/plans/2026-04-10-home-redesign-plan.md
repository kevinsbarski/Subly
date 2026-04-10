# Home Screen Redesign — S3 "Mini Nebula" Implementation Plan

> **For Claude:** REQUIRED: Follow this plan task-by-task. No TDD for UI animation components — test visually on device.
> **Design:** See `demo-home-spark.html` (S3 variant) for the target design.

**Goal:** Replace the current flat Home screen with the S3 "Mini Nebula" design — a centered breathing circle with orbiting sparks, mini floating orbs inside, stats row, and pinned recent section.

**Architecture:** The Home screen becomes a layout-driven screen (no ScrollView) with three zones: title at top, central circle cluster in the middle, and recent section pinned near the bottom. All animations use Reanimated `withRepeat` + `withTiming` running on the UI thread. The central circle is extracted into a `ScanCircle` component. The `useRecentScreenshots` hook is extended to also return status counts (mastered/learning/saved).

**Tech Stack:** React Native, Reanimated 3, Expo Router, Ionicons (camera icon), existing design tokens

**Prerequisites:** Phase 5 complete, all 289 tests passing, tsc clean

---

## Investigation Results

### 1. Current Home Screen Architecture

**`app/(tabs)/index.tsx` (80 lines):** Uses `ScreenContainer scrollable`, has a `Button` component for "Pick Screenshot", a flat horizontal `ScrollView` for recent screenshots, and a single "Saved: N words" stat line. Layout is top-down with no centering — all content flows from top, creating dead space in the middle.

**`src/screens/HomeScreenStyles.ts` (60 lines):** Standard StyleSheet — title, pickButton, sectionTitle, statText, screenshotCard, screenshotText, emptyText, loadingRow.

**`src/components/FloatingOrb.tsx` (73 lines):** Uses Reanimated `withRepeat` + `withTiming` on `translateX`/`translateY` with `Easing.inOut(Easing.sin)`. Each orb has configurable `color`, `size`, `initialX`, `initialY`, `duration`. Already does exactly what the S3 mini orbs need — just at a smaller scale and contained in a clipped View.

**`src/components/NebulaBackground.tsx` (41 lines):** Three orb configs (purple 200px, pink 160px, blue 180px) with durations 8s/10s/9s. Renders in an absolute-positioned container with `overflow: hidden`.

**`src/hooks/useRecentScreenshots.ts` (35 lines):** Returns `screenshots`, `wordCount`, `isLoading`, `error`, `refresh`. Only has total word count — no per-status counts.

**`src/constants/design.ts` (102 lines):** Has all needed colors: `orbPurple`, `orbPink`, `orbBlue`, `primary` (#c084fc), `secondary` (#38bdf8), `tertiary` (#f472b6), `statusNew`, `statusLearning`, `statusMastered`. Has `glassBg`, `glassBorder`, `background`.

### 2. React Native Feasibility for Each Animation

#### a) Breathing Circle (scale 1 -> 1.06, 4s cycle)

**Approach:** Reanimated `withRepeat(withTiming(1.06, { duration: 2000 }), -1, true)` on a shared value, applied via `useAnimatedStyle` as `transform: [{ scale: breathScale.value }]`.

**Proven pattern:** The project already uses `withRepeat` + `withTiming` in FloatingOrb.tsx for translate animations. Scale works identically. The Flashcard.tsx uses `withTiming` for rotation. This is safe.

**Implementation:**
```
const breathScale = useSharedValue(1);
useEffect(() => {
  breathScale.value = withRepeat(
    withTiming(1.06, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
    -1, true
  );
}, []);
```

The spark ring View gets this animated style. The sparks are children of the ring, so they scale with it — matching the HTML behavior where sparks orbit around the ring and the whole thing breathes together.

#### b) Orbiting Sparks (dots traveling around circumference)

**CSS approach:** `transform-origin: 3.5px 88.5px` (center of ring) + `rotate(0deg -> 360deg)`.

**RN approach:** React Native does NOT support `transform-origin` on arbitrary points. The default transform-origin is the center of the element. This means we cannot simply rotate a dot positioned at the top of the ring — it would spin around its own center, not orbit around the ring center.

**Solution — Wrapper View technique:**
1. Create a transparent wrapper View the same size as the ring (170x170).
2. Position a small 7px dot at the top-center of this wrapper (positioned at `top: -3.5, left: 85 - 3.5`).
3. Rotate the ENTIRE wrapper View around its own center. Since the wrapper's center IS the ring's center, and the dot is positioned at the top edge, rotating the wrapper makes the dot orbit the circumference.
4. Each spark gets its own wrapper, each with independent Reanimated rotation animation.

**Implementation per spark:**
```
// Wrapper is 170x170, centered on the ring
// Dot is positioned at top edge
const rotation = useSharedValue(0);
useEffect(() => {
  rotation.value = withRepeat(
    withTiming(360, { duration: 3000, easing: Easing.linear }),
    -1, false
  );
}, []);

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ rotate: `${rotation.value}deg` }],
}));
```

For reverse direction (spark-2), use `withTiming(-360, ...)` or start at 360 and go to 0.

**Spark glow:** Each dot gets `boxShadow: '0 0 10px #color, 0 0 20px rgba(color, 0.4)'`. New Architecture is enabled, so multi-value boxShadow should work. Fallback: a single boxShadow is sufficient.

**Spark pulse (opacity 0.4 -> 1):** A separate `withRepeat` on opacity, offset per spark.

**Three sparks:**
| Spark | Color | Orbit Duration | Direction | Glow Duration |
|-------|-------|---------------|-----------|---------------|
| 1 (purple) | #c084fc | 3000ms | clockwise | 1500ms |
| 2 (blue) | #38bdf8 | 3000ms | counter-clockwise | 1500ms (offset 500ms) |
| 3 (pink) | #f472b6 | 5000ms | clockwise | 2000ms (offset 300ms) |

#### c) Mini Orbs Inside Circle (blurred floating)

**Direct reuse of FloatingOrb.tsx:** YES. The existing `FloatingOrb` component already does translateX/translateY animation with configurable size, color, position, and duration. The only difference is scale:
- Background orbs: 160-200px, blur 60px, opacity 0.3
- Mini orbs: 55-70px, blur 20-25px, opacity 0.35-0.45

**Problem — blur:** React Native does not have a `filter: blur()` CSS equivalent on Views. Options:
1. **No blur, just large borderRadius + low opacity.** The orbs are already rounded circles. At small sizes (55-70px) with 0.35-0.45 opacity against a dark background, the soft appearance is close to blur. This is what the existing FloatingOrb already does (no blur).
2. **`@react-native-community/blur` (BlurView)** — adds a native dependency. Overkill for soft circles.
3. **boxShadow spread** — Use a large spread shadow matching the orb color to simulate blur: `boxShadow: '0 0 25px 15px rgba(color, opacity)'`. The orb itself is a colored circle, and the shadow extends outward giving a glow/blur effect.

**Recommendation:** Use approach 1 (no filter:blur, just opacity + borderRadius) — same as existing FloatingOrb. The current background orbs already look soft/blurry without CSS blur because they are translucent on a dark background. At 55-70px this works fine. If it needs to be softer, add a large boxShadow glow.

**Containment:** The inner circle View has `overflow: 'hidden'` and `borderRadius: circleRadius`. On Android, add `renderToHardwareTextureAndroid` for proper clipping (known gotcha). The mini orbs will be clipped to the circle boundary.

**Mini orb config (matching S3 demo):**
| Orb | Color | Size | Opacity | Duration | Path |
|-----|-------|------|---------|----------|------|
| Purple | #6d28d9 | 70px | 0.45 | 7000ms | meshA (20%,20% -> 60%,40%) |
| Pink | #ec4899 | 55px | 0.40 | 9000ms | meshB (60%,70% -> 30%,50%) |
| Blue | #0ea5e9 | 60px | 0.35 | 11000ms | meshC (70%,30% -> 20%,60%) |

FloatingOrb already accepts `initialX`/`initialY` for starting position and translates by fixed amounts (40px X, 30px Y). For the mini circle (142px inner diameter), the translation range should be smaller (~20-30px) to keep orbs mostly within the clipped area.

**Can we reuse FloatingOrb directly?** Almost. Two adjustments needed:
1. FloatingOrb has `opacity: 0.3` hardcoded in the style. The mini orbs need 0.35-0.45. **Solution:** Add an optional `opacity` prop to FloatingOrb (default 0.3 for backward compatibility).
2. FloatingOrb translates by fixed 40px/30px. For the smaller container, we want ~20px/15px. **Solution:** Add optional `rangeX`/`rangeY` props (default 40/30 for backward compatibility).

This keeps FloatingOrb backwards-compatible while making it reusable for both background and mini-circle contexts.

#### d) Spark Glow Effect

**CSS:** `box-shadow: 0 0 10px #color, 0 0 20px rgba(color, 0.4)`.

**RN with New Architecture:** `boxShadow: '0 0 10 0 #c084fc, 0 0 20 0 rgba(192,132,252,0.4)'`. Multiple boxShadow values are supported in the New Architecture string syntax.

**Will it look correct on a 7px dot?** The dot is 7px with borderRadius 3.5 (circle). boxShadow renders outward from the border. A `0 0 10px` blur on a 7px circle creates a ~27px visible glow area — exactly the effect we want.

**Android concern:** boxShadow + borderRadius works on New Architecture. The `renderToHardwareTextureAndroid` prop should be on the spark wrapper, not the dot itself, since the dot is a child.

**Fallback if multi-shadow breaks:** Use a single `boxShadow: '0 0 12 0 #c084fc'` per spark. Visually close enough.

### 3. File Structure Plan

**New components to CREATE:**

| File | Purpose | Est. Lines |
|------|---------|-----------|
| `src/components/ScanCircle.tsx` | Central animated circle — ring, sparks, inner orbs, camera icon | ~120 |
| `src/components/OrbitingSpark.tsx` | Single orbiting spark with rotation + glow | ~55 |
| `src/components/StatsRow.tsx` | "47 saved | 17 mastered | 18 learning" row | ~50 |

**Existing files to MODIFY:**

| File | Change | Impact |
|------|--------|--------|
| `app/(tabs)/index.tsx` | Rewrite layout: remove ScreenContainer scrollable, use flex layout with ScanCircle, StatsRow, pinned Recent | Major |
| `src/screens/HomeScreenStyles.ts` | New styles for centered layout, bottom-pinned Recent section | Major |
| `src/components/FloatingOrb.tsx` | Add optional `opacity`, `rangeX`, `rangeY` props | Minor |
| `src/hooks/useRecentScreenshots.ts` | Add `statusCounts` (saved/mastered/learning) to return value | Minor |
| `src/services/wordService.ts` | Add `getWordStatusCounts()` function | Minor |

**Files that stay unchanged:**
- `src/components/NebulaBackground.tsx` — still renders behind everything
- `src/components/GlassCard.tsx` — used for recent cards
- `src/constants/design.ts` — all tokens already exist (may add a few new ones)

**Line counts:**
- `app/(tabs)/index.tsx`: ~80 lines (imports + handlePick + JSX layout — delegates to ScanCircle/StatsRow)
- `src/components/ScanCircle.tsx`: ~120 lines (ring + 3 sparks + inner circle + 3 mini orbs + icon)
- `src/components/OrbitingSpark.tsx`: ~55 lines (wrapper rotation + dot + glow)
- `src/components/StatsRow.tsx`: ~50 lines (three stat columns + dividers)
- `src/screens/HomeScreenStyles.ts`: ~55 lines (updated styles)

All files under 150-line limit.

### 4. Performance Considerations

**Animation count on Home screen:**
| Animation | Count | Thread | Type |
|-----------|-------|--------|------|
| Background orbs (NebulaBackground) | 6 (3 orbs x 2 axes) | UI thread | translateX/Y |
| Breathing circle | 1 | UI thread | scale |
| Orbiting sparks | 3 (one rotation each) | UI thread | rotate |
| Spark glow pulse | 3 (one opacity each) | UI thread | opacity |
| Mini orbs inside circle | 6 (3 orbs x 2 axes) | UI thread | translateX/Y |
| **Total** | **19** | **UI thread** | |

**Is 19 simultaneous Reanimated animations safe?**

YES. Reanimated 3 runs animations on the UI thread via worklets. Each animation is a simple value interpolation — no JS bridge crossing, no re-renders. The key factors:

1. **All animations are transform/opacity only** — these are compositor-friendly. No layout properties are animated.
2. **No `useAnimatedReaction` or complex derived values** — pure `withRepeat(withTiming(...))` loops.
3. **Reanimated batches** — multiple shared value updates in the same frame are batched into a single native call.
4. **Reference point:** The Flashcard component already runs 2 Reanimated animations (front + back rotateY) alongside the 6 background orb animations (8 total) with no issues. Adding 13 more simple transform animations is well within budget.
5. **React Native's Fabric renderer** (New Architecture) handles animated Views more efficiently than the old architecture.

**Potential concern — Android low-end devices:** If frame drops occur, the first thing to reduce is mini orb count (3 -> 2) or spark glow pulse (remove opacity animation, keep sparks at fixed opacity). These are cosmetic — they do not affect functionality.

**Memory:** Each `Animated.View` is lightweight. 19 animated Views is trivial.

---

## Phase 1: Data Layer (useRecentScreenshots + wordService)

> **Exit Criteria:** `useRecentScreenshots` returns `statusCounts: { saved: number, mastered: number, learning: number }` alongside existing data. Tests pass.

### Task 1: Add `getWordStatusCounts` to wordService

**Files:**
- Modify: `src/services/wordService.ts` (add function at bottom)
- Test: `src/services/__tests__/wordService.test.ts` (add test case)

**What to implement:**
Add a function that returns an object with counts per status:
```typescript
export async function getWordStatusCounts(): Promise<{ saved: number; mastered: number; learning: number }> {
  const db = await getDatabase();
  const total = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM words');
  const mastered = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM words WHERE status = 'mastered'"
  );
  const learning = await db.getFirstAsync<{ count: number }>(
    "SELECT COUNT(*) as count FROM words WHERE status = 'learning'"
  );
  return {
    saved: total?.count ?? 0,
    mastered: mastered?.count ?? 0,
    learning: learning?.count ?? 0,
  };
}
```

**Test:** Mock db to return known counts, verify return shape.

### Task 2: Extend useRecentScreenshots to include status counts

**Files:**
- Modify: `src/hooks/useRecentScreenshots.ts` (add statusCounts to state + fetch)
- Test: `src/hooks/__tests__/useRecentScreenshots.test.ts` (update tests)

**What to implement:**
- Import `getWordStatusCounts` from wordService
- Add `statusCounts` state: `{ saved: 0, mastered: 0, learning: 0 }`
- In `refresh()`, call `getWordStatusCounts()` alongside existing `Promise.all`
- Return `statusCounts` in the hook return

**Backward compatible:** Existing `wordCount` field stays. `statusCounts.saved` is the same value.

---

## Phase 2: Components (OrbitingSpark, StatsRow, FloatingOrb update)

> **Exit Criteria:** OrbitingSpark renders a dot that rotates around a center point. StatsRow shows three stat columns. FloatingOrb accepts optional opacity/range props.

### Task 3: Update FloatingOrb with optional props

**Files:**
- Modify: `src/components/FloatingOrb.tsx` (add props, update defaults)

**What to change:**
1. Add to `FloatingOrbProps`: `opacity?: number`, `rangeX?: number`, `rangeY?: number`
2. Destructure with defaults: `opacity = 0.3, rangeX = 40, rangeY = 30`
3. Use `rangeX` in `withTiming(rangeX, ...)` instead of hardcoded 40
4. Use `rangeY` in `withTiming(rangeY, ...)` instead of hardcoded 30
5. Use `opacity` in the inline style instead of the hardcoded `opacity: 0.3` in `orbStyles.orb`

**Backwards compatible:** NebulaBackground passes no new props, so defaults apply (40/30/0.3) — identical behavior.

### Task 4: Create OrbitingSpark component

**Files:**
- Create: `src/components/OrbitingSpark.tsx`

**Props:**
```typescript
interface OrbitingSparkProps {
  color: string;
  orbitDuration: number;    // ms for one full rotation
  clockwise?: boolean;      // default true
  glowDuration?: number;    // ms for opacity pulse, default 1500
  glowDelay?: number;       // ms delay for opacity animation start, default 0
  ringSize: number;         // size of the parent ring (for positioning)
  sparkSize?: number;       // default 7
}
```

**Implementation approach:**
- Transparent wrapper Animated.View — same size as `ringSize` x `ringSize`, position absolute
- Spark dot positioned at top-center: `top: -(sparkSize/2)`, `left: (ringSize/2) - (sparkSize/2)`
- Rotation animated value: `withRepeat(withTiming(clockwise ? 360 : -360, { duration: orbitDuration, easing: Easing.linear }), -1, false)`
- Opacity animated value: `withRepeat(withTiming(1, { duration: glowDuration/2, easing: Easing.inOut(Easing.sin) }), -1, true)` starting from 0.4
- useAnimatedStyle applies `transform: [{ rotate }]` to wrapper
- Dot gets `boxShadow` for glow: `0 0 10 0 ${color}, 0 0 20 0 rgba(...)` 
- Dot gets animated opacity via separate useAnimatedStyle
- `renderToHardwareTextureAndroid` on wrapper for Android

**Why wrapper technique:** RN has no `transform-origin`. By making the wrapper the same size as the ring and placing the dot at the edge, rotating the wrapper orbits the dot around the ring center.

### Task 5: Create StatsRow component

**Files:**
- Create: `src/components/StatsRow.tsx`

**Props:**
```typescript
interface StatsRowProps {
  saved: number;
  mastered: number;
  learning: number;
}
```

**Implementation:** Three columns with vertical dividers between them.
- Each column: large number (fontSize.xl, fontWeight 700) + small label (fontSize.xs, textMuted)
- Saved number: `colors.primary` (#c084fc)
- Mastered number: `colors.statusMastered` (#4ade80)
- Learning number: `colors.statusLearning` (#38bdf8)
- Dividers: 1px wide, `colors.separator`
- Container: flexDirection row, gap 16, alignItems center

---

## Phase 3: ScanCircle Component

> **Exit Criteria:** ScanCircle renders a breathing ring with 3 orbiting sparks, inner circle with 3 mini floating orbs, and centered camera icon. Tapping it calls onPress.

### Task 6: Create ScanCircle component

**Files:**
- Create: `src/components/ScanCircle.tsx`

**Props:**
```typescript
interface ScanCircleProps {
  onPress: () => void;
  processing?: boolean;
}
```

**Structure (inside out):**
```
Pressable (170x170, centered)
  Animated.View — spark ring (170x170, borderRadius 85, border 1.5px rgba(192,132,252,0.12))
    [breathe animation on scale]
    
    OrbitingSpark x3 (positioned absolute, same size as ring)
    
    View — inner circle (inset 14px = 142x142, borderRadius 71)
      [overflow: hidden, background: rgba(8,6,15,0.9)]
      [renderToHardwareTextureAndroid on Android]
      
      FloatingOrb (purple, 70px, opacity 0.45, rangeX 20, rangeY 15, duration 7000)
      FloatingOrb (pink, 55px, opacity 0.40, rangeX 15, rangeY 20, duration 9000)
      FloatingOrb (blue, 60px, opacity 0.35, rangeX 18, rangeY 12, duration 11000)
      
      View — icon container (z-index above orbs)
        Ionicons "camera-outline" size 36, color textPrimary
        Text "Scan" fontSize xs, fontWeight 600, color primary
        (or "Processing..." when processing=true)
```

**Breathing animation:**
```typescript
const breathScale = useSharedValue(1);
useEffect(() => {
  breathScale.value = withRepeat(
    withTiming(1.06, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
    -1, true
  );
}, []);
const breathStyle = useAnimatedStyle(() => ({
  transform: [{ scale: breathScale.value }],
}));
```

**Ring sizing:**
- Ring outer: 170x170, borderRadius 85
- Ring border: 1.5px solid rgba(192,132,252,0.12)
- Inner circle: position absolute, inset 14 (= top/left/bottom/right 14px from ring edge)
  - Width/height = 170 - 28 = 142, borderRadius = 71

**Mini orb initial positions (relative to 142x142 inner circle):**
| Orb | initialX | initialY |
|-----|----------|----------|
| Purple | 15 | 20 |
| Pink | 60 | 80 |
| Blue | 80 | 30 |

These starting positions are approximate — the orbs will drift from here with their translate animations. Since they are clipped by overflow:hidden, exact positioning is forgiving.

**Camera icon:** Use `Ionicons` name "camera-outline" (already available via `@expo/vector-icons` in the tab layout). This replaces the emoji camera icon from the HTML demo.

---

## Phase 4: Home Screen Rewrite

> **Exit Criteria:** Home screen renders the S3 design: title at top, ScanCircle + StatsRow centered, Recent section pinned near bottom. Tapping the circle triggers the screenshot pick flow. Recent cards scroll horizontally.

### Task 7: Rewrite HomeScreenStyles

**Files:**
- Modify: `src/screens/HomeScreenStyles.ts` (complete rewrite)

**New styles:**
```typescript
container: {
  flex: 1,
  backgroundColor: 'transparent',
  paddingHorizontal: spacing.lg,
},
contentCenter: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  gap: spacing.xl,
},
title: {
  fontSize: fontSize.xxl, // 28 (slightly smaller than hero for this layout)
  fontWeight: '700',
  fontFamily: fonts.body,
  color: colors.textPrimary,
  textAlign: 'center',
},
bottomSection: {
  paddingBottom: spacing.sm,
},
sectionTitle: {
  // Same as current — "RECENT" label
},
screenshotCard: {
  // Same as current — glass card with text preview
},
screenshotText: {
  // Same as current
},
emptyText: {
  // Same as current
},
```

**Key layout change:** The screen is NOT scrollable anymore. It uses `flex: 1` with `justifyContent: 'center'` for the middle section, and the Recent section is positioned at the bottom (outside the centered flex area).

### Task 8: Rewrite Home screen (index.tsx)

**Files:**
- Modify: `app/(tabs)/index.tsx` (rewrite JSX, same handlePick logic)

**New structure:**
```
SafeAreaView (flex: 1, transparent)
  View (contentCenter — flex 1, justifyContent center, alignItems center)
    Text "Subly" (title)
    ScanCircle (onPress=handlePick, processing)
    StatsRow (saved, mastered, learning from statusCounts)
  
  View (bottomSection)
    Text "RECENT" (sectionTitle)
    ScrollView horizontal
      Pressable cards (same as current)
    (or empty state / error state)
  
  Toast (same as current)
```

**What stays the same:**
- `handlePick` function (entire pick/OCR/save/navigate flow)
- Toast integration
- Recent card rendering logic
- Error/empty state handling

**What changes:**
- Remove `ScreenContainer` — use `SafeAreaView` directly for more control
- Remove `Button` component — ScanCircle replaces it
- Layout becomes two-section: centered middle + pinned bottom
- Stats use `statusCounts` instead of single `wordCount`
- Title goes inside the centered area (not at the top of a scroll)

**Import changes:**
- Remove: `Button`, `ScreenContainer`
- Add: `ScanCircle`, `StatsRow`, `SafeAreaView` from `react-native-safe-area-context`

---

## Phase 5: Design Token Additions (if needed)

> **Exit Criteria:** Any new tokens added to design.ts. Current tokens may be sufficient.

### Task 9: Audit and add tokens

**Files:**
- Modify: `src/constants/design.ts` (only if new values needed)

**Potentially needed additions:**
```typescript
// Scan circle
sparkRingBorder: 'rgba(192,132,252,0.12)',  // Already = glassBorder. May not need new token.
innerCircleBg: 'rgba(8,6,15,0.9)',          // Slightly different from background. Worth a token.

// Spark glow shadows (could be added to shadows object)
sparkGlowPurple: '0 0 10 0 #c084fc, 0 0 20 0 rgba(192,132,252,0.4)',
sparkGlowBlue: '0 0 10 0 #38bdf8, 0 0 20 0 rgba(56,189,248,0.4)',
sparkGlowPink: '0 0 10 0 #f472b6, 0 0 20 0 rgba(244,114,182,0.4)',
```

**Decision:** Only add `innerCircleBg` as a token. Spark glow shadows are component-specific and can stay inline in OrbitingSpark. Using `colors.glassBorder` for the ring border is close enough to `rgba(192,132,252,0.12)` vs `rgba(255,255,255,0.12)` — but these ARE different. The ring border is purple-tinted, not white-tinted. Add `sparkRingBorder` token.

---

## Implementation Order

1. **Task 1-2** (Data layer) — Can be done independently, has tests
2. **Task 3** (FloatingOrb update) — Small, backwards-compatible
3. **Task 4** (OrbitingSpark) — New component, no dependencies
4. **Task 5** (StatsRow) — New component, no dependencies
5. **Task 9** (Design tokens) — Add any new tokens before building ScanCircle
6. **Task 6** (ScanCircle) — Depends on Tasks 3, 4, 9
7. **Task 7-8** (Home screen rewrite) — Depends on Tasks 2, 5, 6

Tasks 1-5 can be done in parallel. Tasks 6-8 are sequential.

---

## Relevant Codebase Files

### Patterns to Follow
- `src/components/FloatingOrb.tsx` — Reanimated withRepeat + withTiming pattern (lines 24-35)
- `src/components/Flashcard.tsx` — Reanimated animated styles with transform (lines 22-30)
- `src/components/GlassCard.tsx` — Glass card with boxShadow pattern (lines 28-49)
- `src/components/NebulaBackground.tsx` — Orb config array pattern (lines 7-11)
- `app/(tabs)/_layout.tsx` — Ionicons usage pattern (lines 26-27)

### Existing Hooks
- `src/hooks/useRecentScreenshots.ts` — Data hook to extend (all 35 lines)
- `src/hooks/useToast.ts` — Toast integration (referenced in Home screen)

### Services
- `src/services/wordService.ts` — `getWordCount()` pattern to follow for `getWordStatusCounts()` (lines 53-57)

### Design Tokens
- `src/constants/design.ts` — All theme values (all 102 lines)

### Current Home Screen
- `app/(tabs)/index.tsx` — Full rewrite target (all 80 lines)
- `src/screens/HomeScreenStyles.ts` — Full rewrite target (all 60 lines)

---

## Risks

| Risk | P (1-5) | I (1-5) | Score | Mitigation |
|------|---------|---------|-------|------------|
| boxShadow multi-value syntax not rendering on Android | 2 | 2 | 4 | Fallback to single shadow. Sparks still visible without glow. Test on Android early. |
| Mini orbs not clipping properly in circular View on Android | 3 | 3 | 9 | Use `renderToHardwareTextureAndroid` on inner circle View (known pattern). If still broken, add `overflow: 'hidden'` on an extra wrapper. |
| 19 animations cause frame drops on low-end Android | 2 | 3 | 6 | All animations are transform/opacity (compositor-friendly). If drops occur, reduce mini orbs from 3 to 2. Monitor with Perf Monitor. |
| Spark orbit not perfectly circular due to View sizing | 2 | 2 | 4 | The wrapper technique is well-established. Ensure wrapper size exactly matches ring size. |
| FloatingOrb prop additions break existing usage | 1 | 4 | 4 | All new props are optional with defaults matching current behavior. NebulaBackground requires zero changes. |
| Ring breathing causes sparks to "jump" | 2 | 2 | 4 | Sparks are children of the breathing ring View, so they scale WITH it. This matches the HTML demo behavior. |

---

## Success Criteria

- [ ] Home screen renders S3 design: title, breathing circle with sparks, mini orbs, stats row, recent section
- [ ] Tapping circle triggers screenshot pick flow (same as current button)
- [ ] Stats show saved/mastered/learning counts from database
- [ ] Recent section shows horizontal scrolling glass cards
- [ ] All animations run smoothly (no visible frame drops on iPhone)
- [ ] All existing tests still pass
- [ ] tsc --noEmit clean
- [ ] All files under 150 lines
- [ ] No regressions to other screens
