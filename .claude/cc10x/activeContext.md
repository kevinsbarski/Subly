# Active Context
<!-- CC10X: Do not rename headings. Used as Edit anchors. -->

## Current Focus
Subly — personal vocabulary learning app (Expo React Native). Implementation plan complete (6 phases, 28 tasks). Ready to execute BUILD. No code written yet — project is blank except docs.

## Recent Changes
- [2026-04-11] INVESTIGATION: Onboarding loop bug — root cause: appState in app/_layout.tsx is set to 'needs-onboarding' during initial load (line 30) but NEVER transitions to 'ready' after markOnboardingComplete() succeeds in target-language.tsx. The redirect useEffect (lines 38-44) has `segments` in its deps, so when router.replace('/(tabs)/') changes segments, the effect re-fires, sees appState still 'needs-onboarding', and redirects back to onboarding. Fix: expose a way to set appState to 'ready' after onboarding completes, or re-run checkOnboarding() post-onboarding.
- [2026-04-08] INVESTIGATION: WordSearchBar text alignment bug — root cause: TextInput has NO `textAlign: 'left'` set (src/components/WordSearchBar.tsx:58-63). The input uses `fontFamily: fonts.body` (Exo 2) with `flex: 1` in a `flexDirection: 'row'` container. On iOS, when the user types into a TextInput that has no explicit `textAlign`, the system can infer text direction from the input content or the keyboard language. Since this is a Hebrew vocab app and the user likely has a Hebrew keyboard, iOS auto-detects RTL characters and shifts text alignment to the right. The placeholder (English "Look up a word...") renders LTR by default, but once the user starts typing (potentially Hebrew chars, or iOS detects Hebrew keyboard), the alignment jumps right. Secondary factor: the "Look up" button appearing when `value.trim().length > 0` (line 15, 32-39) reduces available space in the flex row, which combined with the alignment shift makes the jump more noticeable. Fix: add `textAlign: 'left'` and `writingDirection: 'ltr'` to `searchStyles.input` (line 58-64).
- [2026-04-08] INVESTIGATION: PhysicsOrb tap not working — root cause: Slot renders tab navigator whose scene container (MaybeScreenContainer + Screen with sceneStyle:{backgroundColor:'transparent'}) sits ABOVE NebulaBackground in z-order and intercepts all touches. The scene container has flex:1+overflow:hidden with StyleSheet.absoluteFill, covering the entire screen. Even though its background is transparent, it still receives touch events. NebulaBackground's pointerEvents="box-none" is correct but irrelevant because the touch-blocking layer is ABOVE it (sibling rendered later), not below. Secondary: HomeScreen wraps content in TouchableWithoutFeedback for keyboard dismiss which also intercepts taps. PhysicsOrb code itself is correct (GestureDetector, worklet, onEnd all valid).
- [2026-04-08] INVESTIGATION: "Should we hide instead of delete?" — Conclusion: DELETE is correct. Screenshot rows contain only raw_text + source + timestamp, no unique value. OCR Result screen reads from route params (text, screenshotId), never re-reads from screenshots table. A `hidden` column adds complexity for no user benefit. The real fix is the ON DELETE SET NULL plan (already written).
- [2026-04-10] Plan saved: docs/plans/2026-04-10-screenshot-relationship-fix.md -- decouple screenshot lifecycle from words/phrases/quiz, ON DELETE SET NULL migration
[BUILD-START: wf:47]
- [2026-04-08] INVESTIGATION: BottomSheet full-height bug — root cause: the sheet itself is correctly content-sized (no flex:1, no height:100%), BUT the Animated.View with translateY animates from SCREEN_HEIGHT to 0 which means it sits at the TOP of the wrapper, not at the bottom. The wrapper uses justifyContent:'flex-end', which pushes the sheet to the bottom, but the sheet's maxHeight is 80% of screen (SCREEN_HEIGHT*0.8) — NOT the issue. The actual problem is that the content children (WordCard/PhraseCard) are inside a GlassCard which has no explicit height constraint, and the sheet correctly auto-sizes to content. If the sheet IS appearing full-height on device, the likely cause is the textContainer ScrollView in ocr-result.tsx having flex:1 inherited from ScreenContainer, pushing the BottomSheet overlay to fill. Need to verify on device. Overlay fix: change rgba(0,0,0,0.6) to rgba(0,0,0,0.8) in BottomSheet.tsx line 76.
- [2026-04-10] Home redesign plan saved: docs/plans/2026-04-10-home-redesign-plan.md
- [2026-04-08] BUG INVESTIGATION: White background on iOS — root cause identified: React Navigation DefaultTheme (light, background: rgb(242,242,242)) applied by Background component at TWO layers (NativeStackView line 420-426 + elements/Screen.tsx line 70-72). No DarkTheme or custom theme passed to NavigationContainer in expo-router.
- Phase 1 built: 12 src files, 7 test files, 44/44 tests, tsc clean
- [2026-04-08] Implementation plan saved: docs/plans/2026-04-08-subly-implementation-plan.md (6 phases, 28 tasks)
- [2026-04-08] Initialized cc10x memory system
- [2026-04-08] Border/shadow reference guide saved: docs/plans/2026-04-08-rn-borders-plan.md

## Next Steps
1. Integration-verify onboarding + settings
2. Add actual NotoSansArabic, NotoSansThai, NotoSansDevanagari TTF files to assets/fonts/
3. Test onboarding flow on device (redirect, locale detection, navigation)

## Decisions
- [Theme]: Nebula — deep space glassmorphism with animated floating orbs, frosted glass cards, cosmic purple/blue/pink gradients
- [Border/Shadow API]: Use `boxShadow` (New Architecture) for all shadows — no Platform.select split
- [Image Radius]: Always wrapper View approach — never borderRadius directly on expo-image
- [borderRadius]: Integer values only (from design tokens), never '50%' on images

## Learnings
- Hint banner pattern: Reanimated useSharedValue + useAnimatedStyle for opacity fade, React state guard (showHint) for conditional render, 400ms withTiming
- screenshot_id on words/phrases is WRITE-ONLY after initial save -- no code reads it back. It is pure provenance metadata.
- SQLite default FK behavior is ON DELETE NO ACTION (not CASCADE) -- current code manually cascades which is the bug
- SQLite cannot ALTER FK constraints -- must recreate table to change ON DELETE behavior
- New Architecture (SDK 52+) is the correct baseline — boxShadow follows borderRadius, elevation does not
- Android clipping bug (overflow+borderRadius) requires renderToHardwareTextureAndroid on every rounded container
- expo-image borderRadius is unreliable on Android — wrapper View is always safer

## References
- Plan (screenshot-fix): `docs/plans/2026-04-10-screenshot-relationship-fix.md` -- ON DELETE SET NULL migration, 3 phases, 7 tasks
- Plan (home redesign): `docs/plans/2026-04-10-home-redesign-plan.md` — S3 Mini Nebula, 5 phases, 9 tasks
- [cc10x-internal] memory_task_id: 52 wf:47
- Plan (implementation): `docs/plans/2026-04-08-subly-implementation-plan.md` — 6 phases, 28 tasks
- Plan (design): `docs/plans/2026-04-07-subtitlevocab-design.md`
- Design: `docs/plans/2026-04-07-subtitlevocab-design.md`
- Research (web): `docs/research/2026-04-08-rn-borders-web.md`
- Theme demo: `demo-futuristic.html` (Nebula chosen)
- Border Guide: `docs/plans/2026-04-08-rn-borders-plan.md`

## Blockers
- [None]

## Session Settings
# AUTO_PROCEED: false

## Last Updated
2026-04-08
