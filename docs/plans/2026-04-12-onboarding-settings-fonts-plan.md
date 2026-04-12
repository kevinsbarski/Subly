# Onboarding, Settings & Fonts — Implementation Plan

## Overview
Build the remaining UI for multi-language: onboarding screens, settings gear icon, and font bundling.
Branch: `feature/multi-language` (continues from multi-language infrastructure already built).

## Decisions
- Onboarding: 2 screens matching `demo-language-picker.html` design
- Settings: Gear icon in Home header (NOT a 4th tab)
- Fonts: Bundle Arabic + Thai + Devanagari (~0.7MB). Skip CJK lazy-loading for now.

---

## Phase 1 — Onboarding Screens (6 files created, 2 modified)

### Onboarding detection
- `languageStorage.ts` already has `isOnboardingComplete()` and `markOnboardingComplete()`
- `app/_layout.tsx` needs to check onboarding status and redirect

### New files
1. **`app/onboarding/_layout.tsx`** — Bare Stack layout, no tabs, no header, dark background
2. **`app/onboarding/source-language.tsx`** — "I'm learning from..." screen with LanguagePickerGrid. Step dots (1 of 2). Continue button navigates to target screen.
3. **`app/onboarding/target-language.tsx`** — "I speak..." screen with LanguagePickerGrid. Pre-select from device locale via `expo-localization` `getLocales()[0].languageCode`. "Start Learning" button calls `setLanguagePair()` + `markOnboardingComplete()` + navigates to `/(tabs)/`.
4. **`src/components/LanguagePickerGrid.tsx`** — Reusable 2-column grid of LanguageTile components. Props: `languages`, `selected`, `onSelect`. Under 150 lines.
5. **`src/components/LanguageTile.tsx`** — Single tile: flag emoji + name + native name. Selected state = purple border + background. Props: `config: LanguageConfig`, `selected: boolean`, `onPress`.
6. **`src/screens/OnboardingScreenStyles.ts`** — Shared styles for both onboarding screens (step dots, title, grid container, continue button).

### Modified files
- **`app/_layout.tsx`** — Add onboarding redirect: after fonts load and LanguageContext resolves, check `isOnboardingComplete()`. If false, `<Redirect href="/onboarding/source-language" />`. Use a loading state to prevent flash.
- **`src/constants/strings.ts`** — Add onboarding strings (already partially added in Phase 8 of multi-lang build): `onboardingSourceTitle`, `onboardingTargetTitle`, `onboardingSourceSub`, `onboardingTargetSub`, `onboardingContinue`, `onboardingStart`.

### Design (from demo-language-picker.html)
- Dark background (#08060f) with subtle purple/pink gradient orbs
- Step indicator dots at top (active = purple pill, inactive = gray circle)
- Title: 24px Exo2 bold white
- Subtitle: 13px gray
- 2-column language grid with glass tiles
- Selected tile: purple border + `primaryBgSubtle` background
- "Auto" badge on device-detected language
- Continue/Start button: purple gradient, full width, 14px radius

---

## Phase 2 — Settings Screen (3 files created, 2 modified)

### Approach
Gear icon in Home screen header → pushes to settings screen as a stack modal.

### New files
1. **`app/settings.tsx`** — Settings screen (not in tabs — it's a modal/push from Home). Shows: current language pair display (flag → flag with swap button), "Change Language" row that navigates to language picker, app version.
2. **`src/screens/SettingsScreenStyles.ts`** — Settings styles (pair display card, rows, gear button).
3. **`src/components/LanguagePairDisplay.tsx`** — Reusable component showing `[flag] English → [flag] Hebrew` with optional swap button. Used in settings.

### Modified files
- **`app/(tabs)/index.tsx`** — Add gear icon (`settings-outline` from Ionicons) in top-right of home screen. `onPress` navigates to `/settings`. Must stay under 150 lines — may need to extract the gear into the header area that currently has no header.
- **`app/settings/language.tsx`** — Reuse LanguagePickerGrid for changing language. Two-step: pick source, then target (same flow as onboarding but in-app). Save calls `setLanguagePair()` and navigates back.

### Navigation
Settings is outside the tab group:
```
app/
  settings.tsx           ← pushed from home gear icon
  settings/
    language.tsx         ← pushed from settings "Change Language"
```

---

## Phase 3 — Font Bundling (3 font files added, 1 modified)

### Font files to add to `assets/fonts/`
1. **NotoSansArabic-Variable.ttf** — download from Google Fonts (~0.3MB)
2. **NotoSansThai-Variable.ttf** — download from Google Fonts (~0.15MB)
3. **NotoSansDevanagari-Variable.ttf** — download from Google Fonts (~0.15MB)

### Modified files
- **`src/hooks/useLoadFonts.ts`** — Add the 3 new fonts to the `useFonts` map:
  ```typescript
  'NotoSansArabic': require('../../assets/fonts/NotoSansArabic-Variable.ttf'),
  'NotoSansThai': require('../../assets/fonts/NotoSansThai-Variable.ttf'),
  'NotoSansDevanagari': require('../../assets/fonts/NotoSansDevanagari-Variable.ttf'),
  ```

### CJK fonts (deferred)
Japanese (NotoSansJP), Korean (NotoSansKR), Chinese (NotoSansSC) are 5-10MB each. For now, system fonts handle these as fallback. Lazy-loading from CDN is a future enhancement.

---

## Phase 4 — Tests + Strings (4 files created/modified)

### New test files
1. **`src/components/__tests__/LanguageTile.test.ts`** — Test selected/unselected states, props
2. **`src/components/__tests__/LanguagePickerGrid.test.ts`** — Test grid renders all languages, selection callback
3. **`src/screens/__tests__/OnboardingScreen.test.ts`** — Test onboarding strings exist, styles defined

### Modified
- **`src/constants/strings.ts`** — Ensure all onboarding + settings strings are present

---

## Totals

| Metric | Count |
|--------|-------|
| New files | ~12 |
| Modified files | ~5 |
| New font assets | 3 |
| New test files | 3 |

## Risk Assessment

| Risk | Mitigation |
|------|-----------|
| Onboarding redirect flash (shows tabs briefly before redirect) | Use 3-state loading: `'loading' \| 'needs-onboarding' \| 'ready'`. Show nothing during loading. |
| Home screen at 142 lines + gear icon | Extract gear icon to header prop or extract a `HomeHeader` component |
| expo-localization returns unexpected code | Fallback to 'en' if `getLocales()[0].languageCode` not in SUPPORTED_LANGUAGES |
| Font files missing from repo | Download before build — verify with `ls assets/fonts/Noto*` |
