# Building HAOMA Android (documentation only)

No APK is built in this phase (no Android SDK in this environment). Steps for the maintainer:

## Prerequisites
- Node 18+, Java 17, Android SDK (platform-tools, build-tools), Gradle.

## Install dependencies
```
cd capacitor
npm install
npx cap add android
```

## Sync web assets
```
npx cap sync android
```
This copies `app/` into the Android project and injects the Capacitor runtime.

## Build debug APK
```
cd android
./gradlew assembleDebug
```
Output: `android/app/build/outputs/apk/debug/app-debug.apk`

## Install for testing
```
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

## Notes
- Storage on Android uses IndexedDB (persistent in the WebView). The shared offline engine uses the IndexedDB adapter.
- Network status uses `@capacitor/network` (bridged to browser online/offline events).
- Notifications use `@capacitor/local-notifications`; permission requested on first run.
- Camera/files via `@capacitor/camera` and `@capacitor/filesystem` when needed.
- Academic/financial records remain local; syncable=false enforced by shared layer.
- No Google Play release, no production build.