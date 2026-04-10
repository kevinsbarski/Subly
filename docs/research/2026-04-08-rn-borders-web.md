# Web Research: React Native / Expo Border Styling

**Date:** 2026-04-08
**Sources Used:** WebSearch + WebFetch (reactnative.dev, expo.dev, GitHub issues, LogRocket)

---

## 1. Current Border API (Latest RN Docs — v0.84 as of March 2026)

### Core Properties

| Property | Type | Notes |
|---|---|---|
| `borderWidth` | number | Applies to all sides. Must be set before borderColor/borderStyle take visible effect. |
| `borderColor` | color | Defaults to `'black'` when only borderWidth is set. |
| `borderStyle` | `'solid'` \| `'dotted'` \| `'dashed'` | See platform caveats in Section 2. |
| `borderRadius` | number \| string (%) | Rounds all corners. Add `overflow: 'hidden'` if corners aren't clipping children. |

### Individual Sides

```js
borderTopWidth, borderBottomWidth, borderLeftWidth, borderRightWidth
borderTopColor, borderBottomColor, borderLeftColor, borderRightColor
```

`borderTopWidth` accepts `number | string (percentage)`. The others accept only `number`.

### Individual Corners

```js
borderTopLeftRadius,    borderTopRightRadius
borderBottomLeftRadius, borderBottomRightRadius
```

All four accept `number | string (percentage)`. See Android crash warning for percentages below.

### Logical (RTL-aware) Properties

Use these instead of Left/Right variants when supporting RTL locales:

```js
// Width
borderStartWidth   // maps to Left in LTR, Right in RTL
borderEndWidth     // maps to Right in LTR, Left in RTL

// Color
borderStartColor, borderEndColor
borderBlockColor, borderBlockStartColor, borderBlockEndColor

// Radius corners
borderTopStartRadius,    borderTopEndRadius
borderBottomStartRadius, borderBottomEndRadius
borderStartStartRadius,  borderStartEndRadius
borderEndStartRadius,    borderEndEndRadius
```

### New in RN 0.74+ / New Architecture Features

#### `borderCurve` (iOS 13+ only)

```js
borderCurve: 'circular'   // default — standard circular arcs
borderCurve: 'continuous' // iOS squircle (smooth continuous curve, like Apple UI)
```

- Requires iOS 13+. Is a complete no-op on Android — safe to include cross-platform but only renders on iOS.
- Combine with `borderRadius` to see the effect.

```js
<View style={{
  borderRadius: 16,
  borderCurve: 'continuous', // squircle on iOS, ignored on Android
  overflow: 'hidden',
}} />
```

#### `boxShadow` (New Architecture only — RN 0.76+)

Replaces the fragmented iOS/Android shadow story with a unified CSS-like API.

```js
// String syntax (CSS-like)
boxShadow: '0 4 8 0 rgba(0,0,0,0.15)'
boxShadow: 'inset 0 2 4 0 rgba(0,0,0,0.1)'

// Object syntax (supports JS variables)
boxShadow: [{ offsetX: 0, offsetY: 4, blurRadius: 8, spreadDistance: 0, color: 'rgba(0,0,0,0.15)' }]
```

Platform requirements for `boxShadow`:
- **iOS:** All versions supported (New Architecture required).
- **Android outset shadows:** Android 9+ (API 28+)
- **Android inset shadows:** Android 10+ (API 29+)

#### `outline`, `outlineColor`, `outlineStyle`, `outlineWidth`, `outlineOffset` (New Architecture only)

```js
outlineColor: '#0077FF'
outlineStyle: 'solid' | 'dotted' | 'dashed'
outlineWidth: 2
outlineOffset: 4   // space between outline and element bounds — does NOT affect layout
```

Key distinction: outline is drawn **outside the border box** and does **not affect layout** (unlike borderWidth which does affect layout).

#### `cursor` (pointer devices)

```js
cursor: 'pointer' | 'default' | 'text' | ...
```

Useful for iPad pointer/trackpad and desktop web targets.

---

## 2. Platform Differences: iOS vs Android

### overflow: 'hidden' + borderRadius — Android clipping failure

This is the most impactful platform difference. On **Android**, a parent View with `borderRadius` + `overflow: 'hidden'` does **not** clip its children by default. Children visually overflow rounded corners. On **iOS**, this works as expected natively.

**Root cause:** Android's clipping is layer-type dependent. The fix is hardware acceleration for that layer:

```js
// Android requires hardware layer for overflow+borderRadius clipping
<View style={[styles.card, Platform.OS === 'android' && { elevation: 1 }]}>
  {/* children will now be clipped on Android too */}
</View>
```

Note: Setting `elevation` forces a hardware layer on Android, which enables proper clipping. As an alternative, use `renderToHardwareTextureAndroid={true}` on the container.

**Status:** Long-standing open issue (GitHub #1235, #16093). Partially fixed in New Architecture but still has edge cases in the old architecture.

### Shadow rendering: iOS vs Android

**iOS** — four dedicated shadow props (New Architecture or legacy):

```js
shadowColor: '#000',
shadowOffset: { width: 0, height: 4 },
shadowOpacity: 0.18,
shadowRadius: 6,
```

**Android** — `elevation` with optional `shadowColor`:

```js
elevation: 8,
shadowColor: '#000', // only shadowColor is honoured on Android
```

Android elevation:
- Casts a Material Design shadow based on simulated Z depth.
- No control over blur radius, offset, or opacity.
- Affects z-order for overlapping views.
- Conflicts visually with `borderRadius` — Android's elevation shadow is always rectangular, so rounded elevated cards can show a square shadow halo rather than a rounded one.

**RN 0.76+ New Architecture:** Use `boxShadow` instead of the above split approach for unified control.

### borderStyle: 'dotted' / 'dashed' — Android limitations

Android has persistent, multi-year issues with `dashed` and `dotted` borders:

- **All-sides only:** Individual sides (`borderTopStyle`, etc.) do not exist in RN. Using `borderStyle` with different `borderWidth` per side renders unpredictably on Android.
- **Requires non-zero borderRadius on Android:** A quirk: `borderStyle: 'dashed'` often fails to render on Android unless `borderRadius` has at least `1` set.
- **Opacity bug (SDK 54, 2025):** If `borderColor` has an alpha component (e.g. `rgba(0,0,0,0.5)`), dashed/dotted borders break on Android.
- **overflow: 'hidden' conflict (iOS, Dec 2024):** Dashed/dotted borders no longer render correctly when combined with `overflow: 'hidden'` or `overflow: 'scroll'` on iOS in recent versions.

**Workaround for dashed borders:** Use `react-native-dash` or build with `react-native-svg` using `strokeDasharray`.

### borderRadius on Image — platform differences

The core `<Image>` component handles `borderRadius` differently across platforms:

- On **iOS**, `borderRadius` on `<Image>` clips the image natively.
- On **Android**, `<Image>` may not clip with `borderRadius` reliably. Wrapping in a `<View>` with `borderRadius` + `overflow: 'hidden'` + a hardware layer workaround is safer.
- **Percentage borderRadius crash (Android API 35):** Using percentage-based `borderRadius` (e.g. `borderRadius: '50%'`) on `<Image>` on Android API 35 crashes the app (RN GitHub #53977). Always use numeric values for image radius.

### borderCurve: 'continuous' — iOS only

As noted above, `borderCurve: 'continuous'` is silently ignored on Android. It is safe to set unconditionally but has zero visual effect on Android.

### filter property platform asymmetry (RN 0.76+)

- **iOS:** Only `brightness` and `opacity` filters are supported. Filters do not apply to shadows or outlines.
- **Android:** `blur` and `drop-shadow` within `filter` require **Android 12+** (API 31+).
- Using `filter` implies `overflow: 'hidden'` on both platforms — children are clipped to bounds.

---

## 3. Common Bugs & Gotchas

### 1. overflow: 'hidden' ignoring borderRadius on Android

**Issue:** Long-standing bug (since ~RN 0.30). Children of a rounded container overflow the rounded corners on Android.

**Workaround:**
```js
<View
  style={{ borderRadius: 12, overflow: 'hidden' }}
  // Force hardware layer on Android:
  renderToHardwareTextureAndroid={Platform.OS === 'android'}
>
  <Image source={...} style={{ width: '100%', height: 200 }} />
</View>
```

Or with elevation:
```js
{
  borderRadius: 12,
  overflow: 'hidden',
  elevation: Platform.OS === 'android' ? 0.01 : undefined,
}
```

### 2. Shadow + borderRadius conflict on Android (elevation halo)

**Issue:** Android's `elevation` shadow is cast as a rectangle, not following `borderRadius`. A card with `borderRadius: 12` and `elevation: 6` will display a rectangular shadow instead of a rounded one.

**Workaround:**
- New Architecture (RN 0.76+): Switch to `boxShadow`, which correctly follows `borderRadius`.
- Old Architecture: Accept the rectangular shadow, or use a third-party library like `react-native-shadow-2`.
- Use `backgroundColor` on the elevated view — without it, Android may not render any shadow.

### 3. borderRadius with percentage values on Image / expo-image

**Issue:** Percentage-based `borderRadius` (e.g. `'50%'`) crashes on Android API 35 (RN GitHub #53977). Even numeric values behave inconsistently — setting `borderRadius: 50` on a 50x50 expo-image creates a rhombus shape on some devices instead of a circle (expo/expo #26863).

**Safe pattern:**
```js
// Instead of borderRadius: '50%' or borderRadius: 50 on a 50x50 image:
const SIZE = 50;
<Image
  source={...}
  style={{
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2, // always use half the explicit dimension
  }}
/>
```

For expo-image specifically, use a `View` wrapper approach:
```js
<View style={{ width: SIZE, height: SIZE, borderRadius: SIZE / 2, overflow: 'hidden' }}>
  <ExpoImage source={...} style={{ width: SIZE, height: SIZE }} contentFit="cover" />
</View>
```

### 4. Combining borderRadius + backgroundColor + overflow: 'hidden'

**Issue:** On Android, this combination without a hardware layer leaves content unclipped. On iOS, this generally works fine.

**Rule of thumb:** Any time you rely on `overflow: 'hidden'` to clip children to rounded corners, explicitly test on Android. Add `renderToHardwareTextureAndroid` or a minimal `elevation` to force hardware rendering on Android.

### 5. boxShadow only works in New Architecture (RN 0.76+)

If `boxShadow` is applied to a component running in the Old Architecture, it is silently ignored. No warning is shown.

**Verification checklist before using boxShadow:**
- RN version >= 0.76
- New Architecture enabled (`newArchEnabled: true` in `app.json` or `gradle.properties`)
- Expo SDK 52+ (SDK 52 is when New Architecture became the default for new projects)
- Expo SDK 55+: New Architecture is mandatory; `boxShadow` is always available

### 6. Non-integer borderRadius values in RN 0.76 (New Architecture bug)

RN 0.76 introduced a bug where non-integer `borderRadius` values (e.g. `borderRadius: 7.5`) cause a faded color artifact at the bottom of the view (GitHub #47235). Use integer values when possible.

### 7. borderStyle: dashed/dotted + backgroundColor opacity on Android (RN 0.76 / Expo SDK 54)

When using `borderStyle: 'dashed'` or `'dotted'` with a semi-transparent `borderColor` (rgba) on Android, the border style fails to render. This regression appeared around SDK 54 (GitHub #54956).

**Workaround:** Use fully opaque border colors when using dashed/dotted styles on Android.

---

## 4. Expo-Specific Notes

### Expo SDK 52 / RN 0.76 — Stable Border Features

- **New Architecture default:** SDK 52 enables New Architecture by default for all new projects.
- **boxShadow:** Available in SDK 52+ when New Architecture is on. There is a known issue where `boxShadow` works in Expo Go but not in development builds for some configurations (expo/expo #32748) — check that your dev build has New Architecture enabled in both `gradle.properties` (`newArchEnabled=true`) and iOS.
- **Mandatory from SDK 55:** New Architecture cannot be disabled. All projects on SDK 55+ have `boxShadow` and `outline` available.

### Expo SDK Version → New Architecture Timeline

| Expo SDK | RN Version | New Arch Status |
|---|---|---|
| SDK 51 | 0.74 | Opt-in |
| SDK 52 | 0.76 | Default for new projects |
| SDK 53 | 0.77 | All expo-* packages support it |
| SDK 54 | ~0.78 | Last version allowing opt-out |
| SDK 55+ | 0.83+ | Mandatory — always on |

### expo-image borderRadius Behavior

`expo/expo-image` is a high-performance image component backed by SDWebImage (iOS) and Glide (Android). Known radius behaviors:

- Setting `borderRadius` on `expo-image` directly has inconsistencies across platforms — some Android devices render a rhombus instead of a circle (expo/expo #26863).
- Do not use `borderRadius: '50%'` with expo-image. Use numeric `SIZE / 2`.
- **Recommended pattern:** Wrap `ExpoImage` in a `View` that carries the `borderRadius` + `overflow: 'hidden'`, leaving the image itself with no radius applied directly.

```js
import { Image } from 'expo-image';

const SIZE = 80;
const Avatar = ({ uri }) => (
  <View style={{
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,
    overflow: 'hidden',
    // Android hardware layer for clipping:
    renderToHardwareTextureAndroid: true,
  }}>
    <Image
      source={{ uri }}
      style={{ width: SIZE, height: SIZE }}
      contentFit="cover"
    />
  </View>
);
```

### When Is boxShadow Safe to Use in Expo?

```
Expo SDK 52+  +  New Architecture enabled  →  boxShadow works
Expo SDK 55+  →  Always safe (New Arch mandatory)
```

For SDK 52–54 projects, verify New Architecture is active:

```js
// app.json (Expo managed workflow)
{
  "expo": {
    "newArchEnabled": true
  }
}
```

```properties
# android/gradle.properties (bare workflow)
newArchEnabled=true
```

---

## 5. Recommended Patterns

### Pattern 1: Cross-Platform Card with Rounded Corners and Shadow

```js
import { View, StyleSheet, Platform } from 'react-native';

// For New Architecture (Expo SDK 52+ / RN 0.76+):
const CardModern = ({ children }) => (
  <View style={styles.cardModern}>
    {children}
  </View>
);

const stylesModern = StyleSheet.create({
  cardModern: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderCurve: 'continuous', // squircle on iOS 13+, ignored on Android
    padding: 16,
    // New unified shadow — requires New Architecture:
    boxShadow: '0 2 8 0 rgba(0,0,0,0.12)',
    // Overflow hidden + Android hardware layer for child clipping:
    overflow: 'hidden',
  },
});

// For Old Architecture / broad compatibility:
const CardLegacy = ({ children }) => (
  <View style={[styles.cardBase, Platform.select({
    ios: styles.shadowIOS,
    android: styles.shadowAndroid,
  })]}>
    {children}
  </View>
);

const styles = StyleSheet.create({
  cardBase: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    overflow: 'hidden',
  },
  shadowIOS: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  shadowAndroid: {
    elevation: 4,
    shadowColor: '#000', // tints the elevation shadow on Android 9+
  },
});
```

### Pattern 2: Circular Avatar Image (Safe Cross-Platform)

```js
import { View, StyleSheet, Platform } from 'react-native';
import { Image } from 'expo-image';

const SIZE = 56;

const Avatar = ({ uri }) => (
  <View style={styles.avatarWrapper}>
    <Image
      source={{ uri }}
      style={styles.avatarImage}
      contentFit="cover"
    />
  </View>
);

const styles = StyleSheet.create({
  avatarWrapper: {
    width: SIZE,
    height: SIZE,
    borderRadius: SIZE / 2,     // always explicit half-value, not '50%'
    overflow: 'hidden',
    // Force hardware layer on Android for correct clipping:
    ...(Platform.OS === 'android' ? { elevation: 0 } : {}),
  },
  avatarImage: {
    width: SIZE,
    height: SIZE,
    // No borderRadius here — let the wrapper clip
  },
});
```

### Pattern 3: Card with Image Header (overflow clipping)

```js
const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',         // clips the image to rounded corners
    backgroundColor: '#fff',
    // Android: elevation forces hardware layer enabling overflow clipping
    ...Platform.select({
      android: { elevation: 2 },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
    }),
  },
  headerImage: {
    width: '100%',
    height: 160,
  },
  body: {
    padding: 16,
  },
});
```

### Pattern 4: Adding Shadows Correctly Cross-Platform (Decision Guide)

```js
// Decision tree for shadows in 2025:
//
// Using New Architecture (Expo SDK 52+, RN 0.76+)?
//   YES → Use boxShadow. Clean, cross-platform, follows borderRadius.
//   NO  → Use Platform.select:
//           iOS:     shadowColor + shadowOffset + shadowOpacity + shadowRadius
//           Android: elevation + shadowColor

const shadowStyles = (useNewArch = false) => {
  if (useNewArch) {
    return {
      boxShadow: '0 4 12 0 rgba(0,0,0,0.15)',
    };
  }
  return Platform.select({
    ios: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
    },
    android: {
      elevation: 6,
      shadowColor: '#000',
    },
  });
};
```

### Pattern 5: StyleSheet.create vs Inline Styles for Borders

```js
// USE StyleSheet.create for:
// - Static border values (always the same, not driven by props/state)
// - Any style that doesn't change between renders
// - Performance: styles are registered once, referenced by ID internally

const styles = StyleSheet.create({
  border: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
  },
});

// USE inline styles (or useMemo) for:
// - Dynamic values driven by props or state
// - Conditional borders that change at runtime

const DynamicBorder = ({ isActive, color }) => (
  <View style={[
    styles.base,
    // Only this dynamic part is inline:
    { borderColor: color, borderWidth: isActive ? 2 : 1 },
  ]} />
);

// USE useMemo for expensive dynamic style objects:
const borderStyle = useMemo(() => ({
  borderRadius: props.radius,
  borderColor: props.isError ? '#FF3B30' : '#E0E0E0',
  borderWidth: 1,
}), [props.radius, props.isError]);
```

**Rule:** Separate static and dynamic parts. Put static parts in `StyleSheet.create`; inline or memoize only what changes.

---

## Gotcha Quick Reference

| Scenario | iOS | Android | Fix |
|---|---|---|---|
| `overflow: 'hidden'` + `borderRadius` clipping | Works | Broken | Add `elevation: 0.01` or `renderToHardwareTextureAndroid` |
| `boxShadow` | RN 0.76+, New Arch | Android 9+, New Arch | Use legacy shadow props as fallback |
| `borderCurve: 'continuous'` | iOS 13+ squircle | No-op (safe) | OK to include unconditionally |
| `borderStyle: 'dashed'` | Works (except with overflow:hidden in recent builds) | Requires non-zero `borderRadius`; breaks with rgba borderColor | Use `react-native-dash` or SVG |
| `borderRadius: '50%'` on Image | Works | Crashes Android API 35 | Use `SIZE / 2` numeric value |
| `borderRadius` on `expo-image` | Mostly OK | Inconsistent (rhombus bug) | Use wrapper View approach |
| Rounded shadow on Android | N/A | Rectangular halo with elevation | Use `boxShadow` (New Arch) |
| `filter` prop | brightness/opacity only | blur/dropShadow require Android 12+ | Check platform before use |
| Non-integer `borderRadius` in RN 0.76 | Faded artifact bug | Same | Use integer values |

---

## References

- [React Native View Style Props (official docs, v0.84)](https://reactnative.dev/docs/view-style-props)
- [React Native Shadow Props](https://reactnative.dev/docs/shadow-props)
- [RN 0.76 Release — New Architecture + boxShadow](https://reactnative.dev/blog/2024/10/23/release-0.76-new-architecture)
- [Expo New Architecture Guide](https://docs.expo.dev/guides/new-architecture/)
- [Expo SDK 52 Changelog](https://expo.dev/changelog/2024-11-12-sdk-52)
- [Expo SDK 52 Beta Changelog](https://expo.dev/changelog/2024-10-24-sdk-52-beta)
- [LogRocket: Applying box shadows in React Native](https://blog.logrocket.com/applying-box-shadows-in-react-native/)
- [GitHub: overflow:hidden not taking borderRadius into account — #1235](https://github.com/facebook/react-native/issues/1235)
- [GitHub: overflow:hidden with borderRadius Android — #16093](https://github.com/facebook/react-native/issues/16093)
- [GitHub: borderRadius antiAliasing/jagged edges Android — #50029](https://github.com/facebook/react-native/issues/50029)
- [GitHub: expo-image inconsistent borderRadius — expo/expo #26863](https://github.com/expo/expo/issues/26863)
- [GitHub: percentage borderRadius crashes Android API 35 — #53977](https://github.com/facebook/react-native/issues/53977)
- [GitHub: borderStyle dashed/dotted with opacity on Android — #54956](https://github.com/facebook/react-native/issues/54956)
- [GitHub: boxShadow SDK 52 dev build issue — expo/expo #32748](https://github.com/expo/expo/issues/32748)
- [GitHub: RN 0.76 non-integer borderRadius bug — #47235](https://github.com/facebook/react-native/issues/47235)
- [GitHub: borderStyle dashed single-side Android — #24224](https://github.com/facebook/react-native/issues/24224)

---

Web research complete.
