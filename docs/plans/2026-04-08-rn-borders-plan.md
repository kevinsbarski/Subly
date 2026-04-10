# React Native Border & Shadow Reference — Subly

> Working reference for every developer building Subly UI components.
> Source: `docs/research/2026-04-08-rn-borders-web.md`

---

## 1. New Architecture Confirmation

**Decision: We use New Architecture.**

Subly targets Expo SDK 52+ (Dev Build, not Expo Go). SDK 52 enables New Architecture by default. This unlocks:

| Feature | What it gives us |
|---|---|
| `boxShadow` | Single cross-platform shadow prop — no more `Platform.select` split |
| `outline` / `outlineOffset` | Focus rings and selection states without layout impact |
| Rounded shadow on Android | `boxShadow` follows `borderRadius`; legacy `elevation` does not |

**Verify New Architecture is on** (check once, then forget):

```json
// app.json
{
  "expo": {
    "newArchEnabled": true
  }
}
```

If on SDK 55+ this is always true — nothing to configure.

---

## 2. Non-Negotiable Rules

Every component MUST follow these. No exceptions.

1. **Never use `borderRadius: '50%'` on any image.** It crashes Android API 35. Always use `SIZE / 2` with an explicit numeric dimension.
2. **Never put `borderRadius` directly on `<Image>` or `expo-image`.** Always use a wrapper `<View>` with the radius, `overflow: 'hidden'`, and `renderToHardwareTextureAndroid` on Android.
3. **Never use non-integer `borderRadius`.** RN 0.76 renders a faded artifact at the bottom of the view. Always round to the nearest integer.
4. **Always add `renderToHardwareTextureAndroid` (or `elevation: 0.01`) to any View that uses `overflow: 'hidden'` + `borderRadius`.** Without it, Android does not clip children to rounded corners.
5. **Use `StyleSheet.create` for all static border/shadow styles.** Only use inline styles or `useMemo` for values that change based on props/state.
6. **Use `boxShadow` (New Architecture) for all shadows.** Do not use the legacy iOS/Android split (`shadowColor`/`elevation`) for new components.
7. **`borderCurve: 'continuous'` is safe everywhere.** It's silently ignored on Android — no need to platform-guard it. Use it on every card.

---

## 3. Reusable Style Patterns

Four copy-pasteable patterns that cover every Subly component.

### Pattern A — Card (rounded + shadow)

For: Word definition card, Phrase translation card, Quiz flashcard.

```typescript
import { StyleSheet } from 'react-native';

export const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderCurve: 'continuous',      // squircle on iOS, no-op on Android
    padding: 20,
    overflow: 'hidden',             // clips children to rounded corners
    // New Architecture shadow — follows borderRadius on all platforms:
    boxShadow: '0 4 16 0 rgba(0,0,0,0.12)',
  },
  // Prominent variant for quiz flashcard:
  cardProminent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderCurve: 'continuous',
    padding: 24,
    overflow: 'hidden',
    boxShadow: '0 8 24 0 rgba(0,0,0,0.18)',
  },
});
```

Android clipping note — add to the `<View>` JSX prop (not the style):

```tsx
<View
  style={cardStyles.card}
  renderToHardwareTextureAndroid={Platform.OS === 'android'}
>
  {children}
</View>
```

### Pattern B — Badge / Pill (status indicator)

For: Status badge (red/yellow/green), small label chips.

```typescript
export const badgeStyles = StyleSheet.create({
  badge: {
    borderRadius: 100,             // large integer = pill, works on any height
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    // No shadow on small badges — visual noise
  },
  // Status color variants — apply alongside badge:
  badgeNew:       { backgroundColor: '#FF3B30' },   // red — unseen
  badgeLearning:  { backgroundColor: '#FF9500' },   // yellow — in progress
  badgeLearned:   { backgroundColor: '#34C759' },   // green — mastered
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});
```

### Pattern C — Image with Rounded Corners

For: Screenshot thumbnails. Wraps `expo-image` safely on both platforms.

```typescript
import { View, StyleSheet, Platform } from 'react-native';
import { Image } from 'expo-image';

const THUMB_W = 120;
const THUMB_H = 80;

export const thumbnailStyles = StyleSheet.create({
  wrapper: {
    width: THUMB_W,
    height: THUMB_H,
    borderRadius: 12,              // integer — no artifacts
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',   // placeholder color while loading
    // Android hardware layer for clipping:
    ...(Platform.OS === 'android' ? { elevation: 0 } : {}),
  },
  image: {
    width: THUMB_W,
    height: THUMB_H,
    // NO borderRadius here — wrapper handles it
  },
});

// Usage:
export const Thumbnail = ({ uri }: { uri: string }) => (
  <View
    style={thumbnailStyles.wrapper}
    renderToHardwareTextureAndroid={Platform.OS === 'android'}
  >
    <Image source={{ uri }} style={thumbnailStyles.image} contentFit="cover" />
  </View>
);
```

### Pattern D — Button (rounded, bordered)

For: Primary and secondary action buttons.

```typescript
export const buttonStyles = StyleSheet.create({
  base: {
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: '#007AFF',
    // No border on primary — solid fill
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: '#007AFF',
  },
  // Pressed state — apply conditionally on press:
  pressed: {
    opacity: 0.75,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
  },
  labelPrimary:   { color: '#FFFFFF' },
  labelSecondary: { color: '#007AFF' },
});
```

---

## 4. Shadow Strategy

| Component | Shadow to use | Why |
|---|---|---|
| Word definition card | `boxShadow: '0 4 16 0 rgba(0,0,0,0.12)'` | Soft lift, New Arch |
| Phrase translation card | Same as definition card | Consistency |
| Quiz flashcard | `boxShadow: '0 8 24 0 rgba(0,0,0,0.18)'` | More prominent |
| Status badge | No shadow | Too small — visual noise |
| Word list items | No shadow — use separator border | Content density |
| Screenshot thumbnails | No shadow | Avoid double-depth |
| Buttons (primary) | `boxShadow: '0 2 8 0 rgba(0,122,255,0.25)'` | Colored shadow on brand color |
| Buttons (secondary) | No shadow — border is the indicator | Clean |
| Bottom tab bar | No shadow — top border only | Platform convention |

**Android note:** `boxShadow` on Android requires Android 9+ (API 28). Subly's minimum supported Android is left at whatever Expo SDK 52 sets (Android 6+). On older Android, `boxShadow` is silently ignored — shadows simply won't show. This is acceptable; layout is not affected.

**Do not use legacy split shadows (`shadowColor`/`elevation`) on any new component.** They cannot be made to follow `borderRadius` on Android.

---

## 5. Per-Component Guide

### Word Definition Card

Bottom sheet, slides up, rounded top corners only.

```typescript
const wordCardStyles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderCurve: 'continuous',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,       // extra bottom padding for home indicator
    overflow: 'hidden',
    boxShadow: '0 -4 20 0 rgba(0,0,0,0.15)',  // upward shadow
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D1D6',
    alignSelf: 'center',
    marginBottom: 16,
  },
});
```

Android: add `renderToHardwareTextureAndroid` to the container View.

### Phrase Translation Card

Identical structure to Word Definition Card — share the same style object.

### Status Badge

```typescript
// Use Pattern B above. Color variant applied dynamically:
const statusColor = {
  new:      badgeStyles.badgeNew,
  learning: badgeStyles.badgeLearning,
  learned:  badgeStyles.badgeLearned,
};

<View style={[badgeStyles.badge, statusColor[word.status]]}>
  <Text style={badgeStyles.badgeText}>{word.status}</Text>
</View>
```

No border, no shadow. Color alone communicates status (acceptable here — this is a personal app, not WCAG-required). If accessibility is added later, pair with an icon or text label.

### Word List Items

Separator line only — no card, no shadow.

```typescript
const listStyles = StyleSheet.create({
  item: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  separator: {
    height: 1,
    backgroundColor: '#F2F2F7',   // iOS system separator color
    marginLeft: 16,               // inset — doesn't extend under avatar
  },
});
```

Do not use `borderBottomWidth` on list items (affects layout box). Use a separate `<View style={listStyles.separator} />` between items, or FlatList's `ItemSeparatorComponent`.

### Screenshot Thumbnails

Use Pattern C above exactly. Key rules:
- Wrapper carries the `borderRadius` and `overflow: 'hidden'`
- `expo-image` has no radius applied directly
- `renderToHardwareTextureAndroid` on the wrapper View

### Quiz Flashcard

Uses the `cardProminent` variant from Pattern A. Add flip animation on top — borders/shadows don't change during flip.

```typescript
const flashcardStyles = StyleSheet.create({
  card: {
    ...cardStyles.cardProminent,          // spread the base
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardFront: {
    backgroundColor: '#FFFFFF',
  },
  cardBack: {
    backgroundColor: '#F0F7FF',           // subtle blue tint on back
  },
});
```

The `boxShadow` from `cardProminent` renders correctly during layout transforms. The shadow follows `borderRadius` — no rectangular halo artifact.

### Buttons

Use Pattern D above. Apply `pressed` opacity state via `Pressable`'s `style` callback:

```tsx
<Pressable
  style={({ pressed }) => [
    buttonStyles.base,
    buttonStyles.primary,
    pressed && buttonStyles.pressed,
  ]}
>
  <Text style={[buttonStyles.label, buttonStyles.labelPrimary]}>
    {label}
  </Text>
</Pressable>
```

### Bottom Tab Bar

Top border only, no shadow.

```typescript
const tabBarStyles = StyleSheet.create({
  bar: {
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',    // iOS system separator
    backgroundColor: '#FFFFFF',
  },
});
```

Apply via Expo Router / React Navigation `tabBarStyle` prop. Do not add `boxShadow` — on iOS the native blur background of the tab bar handles depth.

---

## 6. Gotchas to Watch in Subly

Only the ones that will actually hit us, in order of probability.

| # | Gotcha | When it hits | Fix |
|---|---|---|---|
| 1 | `overflow: 'hidden'` + `borderRadius` doesn't clip children on Android | Every card, every bottom sheet | Add `renderToHardwareTextureAndroid` to the container View |
| 2 | `expo-image` + `borderRadius` rhombus bug on Android | Screenshot thumbnails | Wrapper View + no radius on `<Image>` (Pattern C) |
| 3 | `boxShadow` silently ignored if New Arch off | Dev build misconfiguration | Verify `newArchEnabled: true` in app.json on first build |
| 4 | Non-integer `borderRadius` renders faded artifact | Any `borderRadius` calculated from math (e.g. `size / 3`) | Always use `Math.round()` or pick integer design tokens |
| 5 | Android `elevation` shadow is rectangular | If we ever revert to legacy shadows | Don't — use `boxShadow` exclusively |
| 6 | `borderRadius: '50%'` crashes Android API 35 | If anyone reaches for `'50%'` on an image | Use `SIZE / 2` (see Rule #1 above) |
| 7 | `borderStyle: 'dashed'` with rgba border color breaks on Android | Not planned for Subly, but flag it | If dashes needed: use `react-native-dash` or SVG |
| 8 | `borderCurve: 'continuous'` has no effect on Android | Expected — no action needed | Already documented as iOS-only |

---

## 7. Design Tokens (Suggested)

Centralise these in `src/constants/design.ts` so changes propagate everywhere.

```typescript
// src/constants/design.ts
export const radius = {
  sm:     8,    // small elements, secondary buttons
  md:     12,   // standard buttons, thumbnails
  lg:     16,   // cards
  xl:     20,   // prominent cards (flashcard)
  pill:   100,  // badges — large value guarantees pill regardless of height
  sheet:  24,   // bottom sheet top corners
} as const;

export const shadow = {
  card:      '0 4 16 0 rgba(0,0,0,0.12)',
  cardHeavy: '0 8 24 0 rgba(0,0,0,0.18)',
  sheet:     '0 -4 20 0 rgba(0,0,0,0.15)',
  button:    '0 2 8 0 rgba(0,122,255,0.25)',
} as const;

export const color = {
  border:     '#E5E5EA',
  separator:  '#F2F2F7',
  badgeNew:      '#FF3B30',
  badgeLearning: '#FF9500',
  badgeLearned:  '#34C759',
} as const;
```

---

## 8. Quick Decision Tree

```
Need a shadow?
  └─ Yes → Use boxShadow (string form) from shadow tokens
         → Component has overflow:hidden?
              └─ Yes → Add renderToHardwareTextureAndroid to the View JSX prop

Need rounded corners on an image?
  └─ Always → Wrapper View with borderRadius + overflow:hidden
            → Image has NO borderRadius
            → Wrapper gets renderToHardwareTextureAndroid

Choosing a borderRadius value?
  └─ Use integer from radius tokens
  └─ For circle: SIZE / 2 (explicit numeric, never '50%')

Building a list?
  └─ No shadow/card per item
  └─ Separator is a separate <View>, not borderBottomWidth
```
