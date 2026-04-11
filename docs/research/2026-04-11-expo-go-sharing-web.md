# Web Research: Expo Go Sharing with Friends

## Sources Used
WebSearch + WebFetch (both used)

## Key Findings

### 1. How Expo Go Sharing Works

There are two primary methods to share an Expo project with friends via Expo Go:

**Method A: Tunnel Mode (Simplest -- recommended for your case)**
- Run `npx expo start --tunnel` to create a publicly accessible URL via ngrok
- A QR code appears in the terminal that ANYONE with Expo Go can scan from ANYWHERE in the world
- Friends do NOT need to be on the same Wi-Fi network
- Your dev server must remain running for friends to access the app
- Slower reload times compared to LAN mode

**Method B: LAN Mode (Same network only)**
- Run `npx expo start` (default)
- QR code works only when both devices are on the same Wi-Fi network
- Faster reloads but limited to local sharing

### 2. expo publish is DEAD -- EAS Update is the replacement

- `expo publish` (Classic Updates) was **sunset on February 12, 2024**. It no longer works.
- EAS Update is the replacement, BUT it has a critical limitation: **updates published with runtimeVersion cannot be loaded in Expo Go**. EAS Update requires a development build (expo-dev-client) or a release build.
- For sharing with Expo Go specifically, **tunnel mode is the way to go**, not EAS Update.

### 3. Requirements for Friends

- Friends MUST install **Expo Go** from the App Store (iOS) or Google Play Store (Android)
- No Expo account needed for friends -- they just scan the QR code
- The developer (you) may need an Expo account if prompted when starting tunnel mode
- Your computer must keep running `npx expo start --tunnel` the entire time friends are using the app

### 4. Limitations of Expo Go vs Dev Build

- Expo Go can ONLY run libraries included in the Expo SDK bundle
- Any library with custom native code that is NOT pre-bundled in Expo Go will crash
- You cannot add native modules to Expo Go -- what's in the app store bundle is all you get
- Development builds (via EAS Build) solve this by creating a custom Expo Go-like app with your native modules included

### 5. Native Modules NOT Available in Expo Go

Confirmed NOT available in Expo Go:
- **@react-native-ml-kit/text-recognition** -- requires custom native code, NOT bundled in Expo Go
- **react-native-mlkit** (Infinite Red wrapper) -- also requires a development build
- **react-native-firebase** -- explicitly mentioned in Expo docs as not working in Expo Go
- Any library requiring custom native code that is not part of the Expo SDK

This CONFIRMS the decision to replace @react-native-ml-kit/text-recognition with OpenAI Vision API (a pure JS/network call) for Expo Go compatibility.

### 6. Simplest Way to Share

**Step-by-step for tunnel sharing:**

1. Install ngrok dependency (if not already): `npx expo install @expo/ngrok`
2. Run: `npx expo start --tunnel`
3. Wait for the QR code to appear in terminal
4. Screenshot the QR code and send to friends (or they can scan your screen directly)
5. Friends open Expo Go app and scan the QR code
6. App loads on their phone -- keep your terminal running

**Alternative:** In Expo's dev tools sidebar, there is an option to send a link via email.

### 7. expo-image-picker in Expo Go

- **YES, expo-image-picker works in Expo Go** -- it is part of the Expo SDK
- Supports both picking from photo library and taking photos with camera
- Permissions needed: camera permission for taking photos, media library permission for picking
- Known to work well in Expo Go; some issues have been reported in production APK builds but NOT in Expo Go
- Current version: 17.0.x (as of late 2025)

## Gotchas / Warnings

- **Tunnel mode is SLOW** -- reloads take significantly longer than LAN mode. Good for demos, bad for active development.
- **Server must stay running** -- if you close the terminal or your computer sleeps, friends lose access immediately.
- **expo publish no longer works** -- do not follow old tutorials that reference it.
- **EAS Update does NOT work with Expo Go** -- only with development builds or release builds.
- **Tunnel URLs are temporary** -- they change each time you restart the dev server. You need to reshare the QR code each session.
- **MLKit is also not supported in iOS simulator** -- another reason to use OpenAI Vision API instead.
- **ngrok may have rate limits** -- free tier should be fine for a few friends testing.

## References

- https://docs.expo.dev/more/qr-codes/
- https://docs.expo.dev/eas-update/introduction/
- https://docs.expo.dev/eas-update/getting-started/
- https://docs.expo.dev/versions/latest/sdk/third-party-overview/
- https://docs.expo.dev/workflow/customizing/
- https://docs.expo.dev/more/expo-cli/
- https://docs.expo.dev/get-started/start-developing/
- https://catdoes.com/blog/expo-qr-code
- https://www.codestudy.net/blog/expo-publish-equivalent-for-eas-expo-application-service/
- https://www.npmjs.com/package/@react-native-ml-kit/text-recognition
- https://docs.expo.dev/versions/latest/sdk/imagepicker/
- https://blog.expo.dev/sunsetting-expo-publish-and-classic-updates-6cb9cd295378

---
Web research complete.
