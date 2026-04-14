# Web Research: Language/Locale Context in Expo React Native

## Sources Used
WebSearch + WebFetch (multiple sources)

## 1. Persisting Language Settings: AsyncStorage vs expo-secure-store vs SQLite

### Recommendation: AsyncStorage for language preference

**AsyncStorage** is the correct choice for a simple string preference like `selectedLanguage: "he"`. It is unencrypted key-value storage, perfect for non-sensitive user preferences. Language choice is not sensitive data.

**expo-secure-store** uses iOS Keychain / Android KeyStore. Overkill for language preference. Reserve for auth tokens. Has a 2KB value size limit.

**SQLite** is appropriate if you already have a DB and want to store the preference alongside other user data (e.g., a `user_settings` table). Avoids adding AsyncStorage as an additional dependency if you are already using SQLite for your word database.

**Practical pattern** (from the Obytes Expo Starter and multiple tutorials):
```typescript
// Simple AsyncStorage approach
import AsyncStorage from '@react-native-async-storage/async-storage';

const LANGUAGE_KEY = 'user_language';

export async function getStoredLanguage(): Promise<string | null> {
  return AsyncStorage.getItem(LANGUAGE_KEY);
}

export async function setStoredLanguage(lang: string): Promise<void> {
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);
}
```

**If already using SQLite** (which Subly does for its word DB), you can skip AsyncStorage entirely and store it in a `settings` table. One fewer dependency.

## 2. LanguageProvider Pattern

The established pattern uses React Context wrapping the app root. The provider:
1. Reads persisted language on mount
2. Falls back to device locale if none stored
3. Exposes current language + setter to all children

```typescript
interface LanguageContextValue {
  nativeLanguage: string;    // e.g., "en"
  learningLanguage: string;  // e.g., "he"
  setLanguagePair: (native: string, learning: string) => void;
  isLoading: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<{
    nativeLanguage: string;
    learningLanguage: string;
    isLoading: boolean;
  }>({ nativeLanguage: 'en', learningLanguage: '', isLoading: true });

  useEffect(() => {
    // Load from AsyncStorage or SQLite on mount
    loadStoredLanguages().then((stored) => {
      if (stored) {
        setState({ ...stored, isLoading: false });
      } else {
        // First launch - detect device language
        const deviceLang = getLocales()[0].languageCode ?? 'en';
        setState({ nativeLanguage: deviceLang, learningLanguage: '', isLoading: false });
      }
    });
  }, []);

  const setLanguagePair = useCallback((native: string, learning: string) => {
    setState({ nativeLanguage: native, learningLanguage: learning, isLoading: false });
    persistLanguages(native, learning); // fire-and-forget to storage
  }, []);

  return (
    <LanguageContext.Provider value={{ ...state, setLanguagePair }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
```

**Key placement**: LanguageProvider wraps at the root layout level, ABOVE the router Slot, so every screen has access.

## 3. expo-localization for Device Language Detection

### API (expo-localization)

**Synchronous:**
```typescript
import { getLocales, getCalendars } from 'expo-localization';
const locales = getLocales(); // guaranteed at least 1 element
```

**Hook (re-renders on OS setting change):**
```typescript
import { useLocales } from 'expo-localization';
const locales = useLocales();
```

**Locale object fields:**
- `languageTag`: IETF BCP 47 (e.g., `'en-US'`)
- `languageCode`: Language without region (e.g., `'en'`)
- `regionCode`: Device region (e.g., `'US'`)
- `textDirection`: `'ltr'` | `'rtl'`
- `currencyCode`, `currencySymbol`
- `decimalSeparator`, `digitGroupingSeparator`
- `measurementSystem`: `'metric'` | `'us'` | `'uk'`
- `temperatureUnit`: `'celsius'` | `'fahrenheit'`

**First launch pattern:**
```typescript
const deviceLang = getLocales()[0].languageCode ?? 'en';
const isRTL = getLocales()[0].textDirection === 'rtl';
```

**Platform note**: On Android, results update when app returns to foreground. On iOS, they remain static during app runtime.

## 4. Conditional / Lazy Font Loading for Different Scripts

### Can you lazy-load fonts after initial load? YES.

**Font.loadAsync** can be called at any point during the app lifecycle, not just at startup.

```typescript
import * as Font from 'expo-font';

// Check if font is already loaded
if (!Font.isLoaded('NotoSansHebrew')) {
  await Font.loadAsync({
    'NotoSansHebrew': require('../assets/fonts/NotoSansHebrew-Regular.ttf'),
  });
}
```

**Helper methods:**
- `Font.isLoaded(fontFamily)` - synchronous boolean check
- `Font.isLoading(fontFamily)` - synchronous boolean check

**Practical lazy-loading pattern for Subly:**
```typescript
const SCRIPT_FONTS: Record<string, Record<string, FontSource>> = {
  he: { 'NotoSansHebrew': require('../assets/fonts/NotoSansHebrew-Regular.ttf') },
  ja: { 'NotoSansJP': require('../assets/fonts/NotoSansJP-Regular.ttf') },
  ko: { 'NotoSansKR': require('../assets/fonts/NotoSansKR-Regular.ttf') },
  zh: { 'NotoSansSC': require('../assets/fonts/NotoSansSC-Regular.ttf') },
  ar: { 'NotoSansArabic': require('../assets/fonts/NotoSansArabic-Regular.ttf') },
};

export async function loadFontsForLanguage(langCode: string): Promise<void> {
  const fonts = SCRIPT_FONTS[langCode];
  if (!fonts) return; // Latin script uses system font

  const fontName = Object.keys(fonts)[0];
  if (Font.isLoaded(fontName)) return; // Already loaded

  await Font.loadAsync(fonts);
}
```

**Alternative: @expo-google-fonts packages**
```typescript
// e.g., @expo-google-fonts/noto-sans-sc
import { NotoSansSC_400Regular, useFonts } from '@expo-google-fonts/noto-sans-sc';
```

**Size gotcha**: CJK fonts (Noto Sans JP, SC, KR) are 2-5MB each. Bundling all of them adds significant APK size. Lazy-loading after language selection is the right call.

**Font loading with useFonts at component level** also works -- useFonts wraps Font.loadAsync internally and can be used in any component, not just root.

## 5. RTL Switching in Expo Apps

### Two mechanisms:

**1. I18nManager (Global)**
```typescript
import { I18nManager } from 'react-native';

I18nManager.allowRTL(true);
I18nManager.forceRTL(true);
// REQUIRES full app restart to take effect
```

- Changes persist across restarts
- Flips the entire layout: flexDirection, padding, margin, absolute positioning
- `I18nManager.isRTL` returns current state

**2. writingDirection style (Per-Component)**
```typescript
<Text style={{ writingDirection: 'rtl' }}>Hebrew text here</Text>
<View style={{ direction: 'rtl' }}>...</View>
```

- Takes effect immediately, no restart needed
- Only affects the component and its children
- Does NOT flip flexDirection or other layout properties globally

### Reload requirement:
- **Android**: Works after RNRestart or Updates.reloadAsync()
- **iOS (pre-0.79)**: Required FULL app termination + relaunch
- **iOS (0.79+)**: Layout context updates dynamically
- **New Architecture bug (fixed)**: Issue #48311 required full app termination even on new arch. PR merged with fix, labeled "Resolution: Fixed"

## 6. RTL: Global vs Per-Component?

### Recommendation: BOTH, for different purposes

**Use I18nManager (global)** when:
- The user's TARGET language is RTL (Arabic, Hebrew)
- You want the entire app layout to flip (navigation, lists, etc.)
- Set once during onboarding / language selection, then restart

**Use writingDirection (per-component)** when:
- Displaying target-language text within an LTR app (e.g., showing a Hebrew word definition inside an English UI)
- Mixed-direction content in the same screen
- You do NOT want to flip the whole app layout

**For a language-learning app like Subly**, the per-component approach may be more appropriate:
- The APP UI stays in the user's native language direction (likely LTR)
- Only the TARGET LANGUAGE TEXT gets `writingDirection: 'rtl'` when needed
- No app restart required
- Users studying Hebrew don't need the entire navigation to flip

**Gotchas:**
- Not all third-party components respect I18nManager.isRTL
- Custom icons (chevrons, back arrows) need manual mirroring with global RTL
- Mixed directionality in a single text run requires explicit bidi control characters
- `I18nManager.forceRTL` is documented as "intended for development/testing only" -- the official docs warn against using it in production

## 7. Onboarding Flow with expo-router

### Recommended: Route Group with Conditional Redirect

**File structure:**
```
app/
  _layout.tsx          # Root layout - provides LanguageProvider, loads fonts
  (onboarding)/
    _layout.tsx        # Onboarding layout
    language-select.tsx
    ...other onboarding screens
  (app)/
    _layout.tsx        # Main app layout - checks onboarding completion
    (tabs)/
      _layout.tsx
      index.tsx
      ...
```

**Pattern 1: Redirect in route group layout (SDK 52/53 pattern)**
```typescript
// app/(app)/_layout.tsx
export default function AppLayout() {
  const { isLoading, hasCompletedOnboarding } = useOnboarding();

  if (isLoading) return <LoadingScreen />;

  if (!hasCompletedOnboarding) {
    return <Redirect href="/language-select" />;
  }

  return <Stack />;
}
```

**Pattern 2: Protected routes (SDK 53+ pattern)**
```typescript
// app/_layout.tsx
export default function RootLayout() {
  const { hasCompletedOnboarding } = useOnboarding();

  return (
    <Stack>
      <Stack.Protected guard={hasCompletedOnboarding}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!hasCompletedOnboarding}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>
    </Stack>
  );
}
```

**Critical rule**: The root `<Slot />` or `<Stack />` MUST be mounted before any navigation events trigger. Never conditionally render Slot in the root layout. Move conditional logic DOWN one level into a route group layout.

**Known SDK 53 issue**: Some apps using `router.replace()` after reading AsyncStorage have experienced unexpected redirects to wrong routes (GitHub issue #36647). The Redirect component pattern is more reliable.

## 8. "Has User Completed Onboarding" Check

### Recommended: AsyncStorage flag (or SQLite if already using it)

**Simple AsyncStorage approach:**
```typescript
const ONBOARDING_KEY = 'onboarding_complete';

export async function hasCompletedOnboarding(): Promise<boolean> {
  const value = await AsyncStorage.getItem(ONBOARDING_KEY);
  return value === 'true';
}

export async function markOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
}
```

**Hook pattern for use with expo-router:**
```typescript
export function useOnboarding() {
  const [state, setState] = useState<{ isLoading: boolean; completed: boolean }>({
    isLoading: true,
    completed: false,
  });

  useEffect(() => {
    hasCompletedOnboarding().then((completed) => {
      setState({ isLoading: false, completed });
    });
  }, []);

  return {
    isLoading: state.isLoading,
    hasCompletedOnboarding: state.completed,
    markComplete: async () => {
      await markOnboardingComplete();
      setState({ isLoading: false, completed: true });
    },
  };
}
```

**SQLite alternative** (if Subly already has a DB): Store in a `user_settings` table. Avoids adding AsyncStorage as a dependency. Query is synchronous-ish with expo-sqlite.

**DB table approach:**
```sql
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
-- Check: SELECT value FROM settings WHERE key = 'onboarding_complete';
-- Set:  INSERT OR REPLACE INTO settings (key, value) VALUES ('onboarding_complete', 'true');
```

## Gotchas / Warnings

- I18nManager.forceRTL requires app restart -- cannot toggle RTL in-session
- New Architecture had RTL bugs (issue #48311) requiring full app termination, now fixed
- CJK fonts are 2-5MB each -- do not bundle all upfront, lazy-load per language
- SDK 53 has a known issue with router.replace() after AsyncStorage reads -- use Redirect component instead
- Font.loadAsync can fail silently on low-memory devices -- always wrap in try/catch
- expo-localization on iOS returns static locale data during app runtime (won't update if user changes language in Settings while app is open)
- Mixed bidi text (e.g., Arabic with embedded English) requires explicit unicode bidi control characters
- For a language-learning app, per-component writingDirection is likely better than global RTL flip

## References

- [Expo Localization docs](https://docs.expo.dev/versions/latest/sdk/localization/)
- [Expo Font docs](https://docs.expo.dev/versions/latest/sdk/font/)
- [Expo Fonts guide](https://docs.expo.dev/develop/user-interface/fonts/)
- [Expo Router Authentication with Redirects](https://docs.expo.dev/router/advanced/authentication-rewrites/)
- [Expo Blog: Protected Routes](https://expo.dev/blog/simplifying-auth-flows-with-protected-routes)
- [Expo Store Data guide](https://docs.expo.dev/develop/user-interface/store-data/)
- [React Native I18nManager docs](https://reactnative.dev/docs/i18nmanager)
- [GeekyAnts RTL Guide](https://geekyants.com/en-us/blog/implementing-rtl-right-to-left-in-react-native-expo---a-step-by-step-guide)
- [Building RN App for 20+ Languages](https://dev.to/pocket_linguist/building-a-react-native-app-for-20-languages-lessons-in-i18n-378d)
- [Obytes Expo Starter i18n](https://starter.obytes.com/guides/internationalization/)
- [RN Issue #48311 - New Arch RTL](https://github.com/facebook/react-native/issues/48311)
- [Expo Issue #36647 - SDK 53 redirect bug](https://github.com/expo/expo/issues/36647)
- [Expo Issue #39752 - RTL switching](https://github.com/expo/expo/issues/39752)
- [expo-react-native-font-loader](https://github.com/expo/react-native-font-loader)
- [Expo Common Navigation Patterns](https://docs.expo.dev/router/basics/common-navigation-patterns/)
- [AsyncStorage docs](https://docs.expo.dev/versions/latest/sdk/async-storage/)
- [SecureStore docs](https://docs.expo.dev/versions/latest/sdk/securestore/)

---
Web research complete.
