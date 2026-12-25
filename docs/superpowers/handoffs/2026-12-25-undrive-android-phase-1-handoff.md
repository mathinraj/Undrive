# Undrive Android App — Phase 1 Handoff

**Date:** 2026-12-25
**Branch:** `feature-android-app`
**Commit status:** Uncommitted when written (`.gitignore` modified; `docs/` and `mobile/` untracked)
**Plan:** `docs/superpowers/plans/2026-12-25-undrive-android.md`
**Spec:** `docs/superpowers/specs/2026-12-25-undrive-android-design.md`

> **For the next agent:** Start from Section 7 ("Next Steps on the New PC"). Do **not** redo Phase 1 Tasks 1–2 code — all files, dependencies, config plugins, icons, theme, primitives, tests, and Gradle build fixes are already implemented and verified. First run the checks + live emulator UI smoke test to finish Phase 1, then move into Phase 2 (starting with Task 3 OAuth Client ID registration for the new PC's debug keystore SHA-1).

---

## 1. Project Snapshot & Locked Constraints

- **App root:** `mobile/` inside the `Undrive` repo (Expo Continuous Native Generation; `mobile/android/`, `mobile/ios/`, `mobile/node_modules/`, `mobile/.expo/`, `mobile/releases/`, `mobile/dist/`, `mobile/expo-env.d.ts`, and `mobile/.env.local` are gitignored).
- **Package / identity:** `com.mathinraj.undrive`, `version: "0.4.0"`, `versionCode: 1`, `scheme: "undrive"`, `userInterfaceStyle: "automatic"`, `orientation: "default"`.
- **Expo / RN stack:** `expo ~58.0.25` (installed `58.0.26`), `react 19.3.0`, `react-dom 19.3.0`, `react-native 0.88.1`, `expo-router ~58.1.2`, `typescript ~6.0.3`, `zustand ^5.1.1`, `fflate ^0.8.4`, `@react-native-google-signin/google-signin ^17.0.0`, `experiments: { typedRoutes: true, reactCompiler: true }`.
- **Zero backend / no SQLite:** Direct Google Drive v3 REST calls (`expo/fetch`) using `https://www.googleapis.com/auth/drive.appdata` **only**.
- **Web Drive compatibility:** Must share `.undrive-folders.json` and `appProperties` (`folder`, `trashed`, `trashedAt`, `originalFolder`) with the web app.
- **Security rules:**
  - `android.allowBackup: false` and `expo-secure-store` `configureAndroidBackup: false`.
  - `android.blockedPermissions`: `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`.
  - `expo-image-picker`: `cameraPermission: false`, `microphonePermission: false`.
  - Never use `Alert.alert` — always use `showDialog` + `DialogHost`.
  - Wrap every system UI call (Google Sign-In, file/photo picker, SAF folder picker, share sheet, intent launcher, biometric prompt) in `withLockSuppressed` (introduced in Phase 5).
  - Never hand-edit `mobile/android/` or `mobile/ios/` — configure native changes via `mobile/app.json` and `mobile/plugins/`.
- **Expo Go does not work** for `@react-native-google-signin/google-signin`; always use a native dev build.

---

## 2. What Was Completed in Phase 1

### Root Repo Change
- `.gitignore` — added ignores for `/mobile/node_modules`, `/mobile/.expo`, `/mobile/android`, `/mobile/ios`, `/mobile/releases`, `/mobile/dist`, `/mobile/expo-env.d.ts`, `/mobile/.env.local`.

### Config, Scripts & Plugins (`mobile/`)
- `mobile/package.json` — Expo SDK 58 dependencies (`expo`, `react`, `react-dom`, `react-native`, `expo-router`, `expo-status-bar`, `expo-splash-screen`, `expo-system-ui`, `expo-constants`, `expo-font`, `expo-symbols`, `expo-crypto`, `expo-secure-store`, `expo-local-authentication`, `expo-file-system`, `expo-document-picker`, `expo-image-picker`, `expo-sharing`, `expo-intent-launcher`, `expo-linking`, `expo-build-properties`, `react-native-safe-area-context`, `react-native-screens`, `react-native-webview`, `@react-native-google-signin/google-signin`, `zustand`, `fflate`), `overrides` (see Section 3), and scripts (`start`, `android`, `lint`, `test`). `main` is `expo-router/entry`.
- `mobile/package-lock.json` — locked dependency tree.
- `mobile/app.json` — app metadata, Android permissions/backup flags, adaptive icon config, plugins (`expo-router`, `expo-splash-screen`, `expo-secure-store`, `expo-sharing`, `expo-local-authentication`, `expo-image-picker`, `expo-build-properties`, `./plugins/with-release-signing`, `./plugins/with-version-guard`, `./plugins/with-windows-cmake-path`, `expo-status-bar`), `experiments`.
- `mobile/tsconfig.json` — extends `expo/tsconfig.base`, `strict: true`, `@/* -> ./src/*`, `@/assets/* -> ./assets/*`, excludes `src/**/*.test.ts`.
- `mobile/tsconfig.test.json` — extends `./tsconfig.json`, adds `"types": ["node"]`, includes `src/**/*.test.ts`.
- `mobile/eslint.config.mjs` — ESLint flat config extending `eslint-config-expo/flat.js`, ignoring `dist/*`, `.expo/*`, `android/*`, `ios/*`.
- `mobile/scripts/test-aliases.mjs` — Node test alias resolver supporting both Node 22.15+ (`registerHooks`) and Node 22.13 (`module.register`).
- `mobile/scripts/test-aliases-loader.mjs` — async loader hook used on Node `< 22.15`.
- `mobile/scripts/export-icons.mjs` — generates all 5 PNG assets from the geometry of `public/logo.svg` using headless Chrome or Edge.
- `mobile/plugins/with-release-signing.js` — signs release builds via `UNDRIVE_RELEASE_STORE_FILE`, `UNDRIVE_RELEASE_STORE_PASSWORD`, `UNDRIVE_RELEASE_KEY_ALIAS`, `UNDRIVE_RELEASE_KEY_PASSWORD` in `~/.gradle/gradle.properties`; falls back to debug key with a warning if unset.
- `mobile/plugins/with-version-guard.js` — fails Gradle build if generated `android/` version/versionCode drifts from `mobile/app.json`.
- `mobile/plugins/with-windows-cmake-path.js` — Windows-only CMake/ninja `MAX_PATH` workaround (no-op on macOS/Linux; details in Section 3).

### Branding Assets (`mobile/assets/images/`)
All 5 generated by `mobile/scripts/export-icons.mjs` and visually inspected:
- `icon.png` (1024×1024, full-bleed `#2563EB` → `#0F1D4A` gradient + white folder/eye-off mark)
- `android-icon-background.png` (432×432, full-bleed gradient)
- `android-icon-foreground.png` (432×432, transparent background, mark scaled `0.72` inside adaptive safe zone)
- `android-icon-monochrome.png` (432×432, transparent background, white silhouette scaled `0.72`)
- `splash-icon.png` (512×512, rounded-square logo mark on transparent background, paired with `#0b0d12` splash)

### Source Code (`mobile/src/`)
- `mobile/src/constants/theme.ts` — Undrive brand (`#2563EB`, `#1D4ED8`, `#60A5FA`, `#EF4444`, `#10B981`, `#F59E0B`), light (`#F8FAFC` / `#FFFFFF`), dark (`#0b0d12` / `#131720`), `Spacing`, `Radius`, `BottomTabInset`, `MaxContentWidth` (720), `contentWidth`.
- `mobile/src/hooks/use-color-scheme.ts` — re-exports `useColorScheme` from `react-native`.
- `mobile/src/hooks/use-theme.ts` — returns `Colors.dark` or `Colors.light`.
- `mobile/src/lib/preferences-core.ts` — pure JSON preference parser & defaults (`theme`, `viewMode`, `autoLockMinutes` clamped to 1–60 defaulting to 5, `lockEnabled`, `lockBiometric`, `downloadFolderUri`).
- `mobile/src/lib/preferences.ts` — device-only storage at `Paths.document/preferences.json` via SDK 58 `expo-file-system` (`File`, `Paths`, `textSync`, `writeSync`).
- `mobile/src/lib/preferences.test.ts` — 4 unit tests (TDD: watched fail with `ERR_MODULE_NOT_FOUND`, then pass 4/4).
- `mobile/src/lib/dialog.ts` — `useSyncExternalStore` dialog store (`showDialog`, `pressDialogButton`, `useDialog`).
- `mobile/src/components/ui/text.tsx` — variants (`display`, `title`, `heading`, `body`, `bodyStrong`, `caption`, `label`), tones, `numeric` (`tabular-nums`).
- `mobile/src/components/ui/icon.tsx` — `expo-symbols` `SymbolView` map with all 45 planned icons and Android `size / fontScale` compensation so large font scale doesn't clip Material Symbols.
- `mobile/src/components/ui/button.tsx` — `Button` (`primary`, `secondary`, `outline`, `destructive`; `regular` / `small`) and `IconButton`.
- `mobile/src/components/ui/card.tsx` — bordered surface (`flush`, `muted`).
- `mobile/src/components/ui/screen.tsx` — safe-area + `MaxContentWidth` scroll container + `ScreenHeader`.
- `mobile/src/components/ui/dialog-host.tsx` — themed modal dialog renderer mounted at app root.
- `mobile/src/components/ui/progress-bar.tsx` — determinate accessible progress bar.
- `mobile/src/components/ui/fab.tsx` — supports both single-action and expandable menu (`actions[]`), aligned to `MaxContentWidth` on wide screens.
- `mobile/src/app/_layout.tsx` — `ThemeProvider`, `Stack`, `DialogHost`, `StatusBar`, hydrates preferences, applies `Appearance.setColorScheme`, hides splash screen.
- `mobile/src/app/index.tsx` — Phase 1 verification shell (logo, tagline, progress bar preview, live Light/Dark/System switcher, dialog preview buttons, expandable FAB). Replace/re-route in Phases 2–3.

---

## 3. Gotchas Already Discovered & Fixed (Do Not Undo)

1. **Remove `@react-native-google-signin/google-signin` from `app.json` `plugins`:** `expo install` auto-added it, but calling that plugin with no options triggers Firebase `withGoogleServicesFile` (`google-services.json`), which Undrive does **not** use. On Android without Firebase, no config plugin is needed — it matches package name + signing SHA-1 directly. Already removed.
2. **`expo-font` peer dep + `react-dom: "19.3.0"` pin:** `expo-symbols` requires `expo-font` directly (flagged by `expo-doctor`). Installing it hit a peer conflict because `expo-router`'s `@radix-ui/*` pulled `react-dom@19.3.1` while `react` was `19.3.0`. Both are now fixed cleanly in `mobile/package.json` without `--legacy-peer-deps`.
3. **`react-native-worklets` / `react-native-reanimated` overrides:** npm auto-installed optional peer deps `react-native-worklets@0.15.0` and `react-native-reanimated@4.9.0`. `worklets@0.15.0` requires `WORKLETS_STABLE_API_TARGET` in `StableApi.h`, which breaks compiling `expo-modules-core@58.1.0` (`Worklet.cpp`). Fixed via `overrides` in `mobile/package.json`:
   ```json
   "overrides": {
     "react-native-reanimated": "4.7.1",
     "react-native-worklets": "0.13.3"
   }
   ```
4. **Windows CMake/ninja 260-char `MAX_PATH` error:** Even with `LongPathsEnabled=1`, Android SDK CMake `3.22.1`'s bundled `ninja.exe` `1.10.2` enforces `MAX_PATH` in `Stat()`, failing on `react-native-worklets`, `react-native-reanimated`, and `:app` autolinked codegen (`RNGestureHandlerDetectorShadowNode.cpp.o`, 295 chars). Fixed in `mobile/plugins/with-windows-cmake-path.js`:
   - Windows-only guard (`os.name` contains `windows`); completely skipped on macOS/Linux.
   - Stages library `.cxx` directories under `~/.u/<4-char-hash>` during `withPlugin('com.android.library')` (not `afterEvaluate`, which throws `"It is too late to set buildStagingDirectory"`).
   - Stages `:app` `.cxx` under `~/.u/a` via `withAppBuildGradle`.
   - Passes `-DCMAKE_OBJECT_PATH_MAX=230` (note: `180` was too small because `140 + 32 (MD5) + 40 (filename) = 212`, causing CMake to give up hashing; `230` hashed `RNGestureHandlerDetectorShadowNode.cpp.o` cleanly from 295 chars down to 172 chars with zero warnings).
   - *Tip if transferring to another Windows PC with a longer username:* if paths still approach 260 chars, change `undriveCxxRoot` / `.u/a` to `new File('C:/u')` / `C:/u/a` or install a newer CMake/ninja.
5. **Node 22.13 test runner compatibility:** `node:module`'s `registerHooks` was added in Node 22.15 and unflagged TS stripping in 22.18+. `scripts.test` passes `--experimental-strip-types`, and `scripts/test-aliases.mjs` falls back to `module.register('./test-aliases-loader.mjs', import.meta.url)` when `registerHooks` is missing.
6. **TypeScript 6.0 + `@types/node` isolation:** `mobile/tsconfig.json` excludes `src/**/*.test.ts`, and `mobile/tsconfig.test.json` enables `"types": ["node"]` so `node:test` / `node:assert/strict` typecheck without polluting React Native globals (`setTimeout` returning `NodeJS.Timeout`).
7. **React Native 0.88 API updates:**
   - `Appearance.setColorScheme()` takes `'auto'` (not `'unspecified'`) to follow the system theme.
   - `StyleSheet.absoluteFillObject` is missing from RN 0.88 `types_generated`; `fab.tsx` uses explicit `{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }`.
8. **Windows PowerShell 5.1 & telemetry:**
   - Use `npm.cmd` / `npx.cmd` if PowerShell execution policy blocks `npm.ps1`.
   - In sandboxed environments where `~/.expo/state.json` is not writable, set `$env:EXPO_NO_TELEMETRY = '1'` and run `npx.cmd eslint .` directly.
9. **`expo-doctor` minor/patch notice:** `expo` is `58.0.26` (doctor notes `~58.1.5`) and `react-native` is `0.88.1` (doctor notes `0.88.2`). This is intentional to match the plan and `SmartSpend-2.0/mobile`.

---

## 4. Verification Status (From Previous PC)

| Check | Result |
|---|---|
| `npx tsc --noEmit` | PASS (exit `0`) |
| `npx tsc -p tsconfig.test.json --noEmit` | PASS (exit `0`) |
| `npx eslint .` | PASS (exit `0`, 0 errors, 0 warnings) |
| `npm test` | PASS (exit `0`, 4/4 tests in ~378 ms) |
| `npx expo-doctor` | 19/20 PASS (only notice: intentional `expo`/`react-native` pin above) |
| `npx expo prebuild --platform android --no-install` | PASS (exit `0`); verified `allowBackup="false"`, blocked permissions removed, package `com.mathinraj.undrive`, release signing, version guard, Windows CMake plugin |
| `gradlew.bat app:installDebug -PreactNativeArchitectures=x86_64 --max-workers=3 --no-daemon` | PASS (`BUILD SUCCESSFUL in 13m 31s`, `354 actionable tasks`, installed on `Medium_Phone_API_37.0(AVD) - 17`) |
| Live emulator UI smoke test (Metro + launch + visual check) | **NOT YET RUN** |
| Git commit for Phase 1 | **NOT YET DONE** |

---

## 5. Remaining Work Roadmap (From Plan)

- **Finish Phase 1:** Live emulator smoke test + commit Phase 1.
- **Phase 2:** Native Google Auth & Drive `appDataFolder` Core
  - Task 3: Register Android OAuth 2.0 Client ID (`com.mathinraj.undrive` + debug keystore SHA-1) in the **same Google Cloud project** as Undrive web.
  - Task 4: Domain types, formatters, pure vault logic + unit tests (`types.ts`, `format.ts`, `vault-logic.ts`).
  - Task 5: Native Google Sign-In + Drive v3 REST client (`google-auth.ts`, `drive-client.ts`) + unit tests.
  - Task 6: Zustand vault store, `sign-in.tsx`, `Stack.Protected` in `_layout.tsx` + live emulator Google Sign-In smoke test.
- **Phase 3:** `NativeTabs`, Vault browser, nested folders, search/sort, uploads (multipart + 5 MB resumable), bulk select (Tasks 7–9).
- **Phase 4:** File detail/preview, SAF Downloads, Share sheet, Trash tab + 7-day expiry (Tasks 10–11).
- **Phase 5:** Salted SHA-256 PIN + biometrics + `LockGate`, Settings, active-only ZIP export, Feedback, Danger Zone (Tasks 12–13).
- **Phase 6:** QA matrix (light/dark, landscape, foldable, web ↔ Android round-trip, offline), R8 release APK verification (Task 14).

---

## 6. Before Leaving the Old PC

Commit and push so the other PC gets everything cleanly (remember `mobile/android/`, `mobile/node_modules/`, and `mobile/.expo/` are gitignored and regenerated):

```powershell
git add .gitignore docs/ mobile/
git commit -m "mobile: implement Phase 1 scaffold, branding, theme, and UI primitives"
git push -u origin feature-android-app
```

---

## 7. Next Steps on the New PC

### Step A: Sync & verify Phase 1
1. Pull branch `feature-android-app`.
2. Ensure `ANDROID_HOME` (and `JAVA_HOME`) point to your Android SDK and JDK (17–23). Check `<sdk>\platform-tools\adb.exe devices` lists a running emulator (e.g. `emulator-5554   device`).
3. Inside `mobile/`:
   ```powershell
   npm.cmd install
   npm.cmd test
   npx.cmd tsc --noEmit
   npx.cmd tsc -p tsconfig.test.json --noEmit
   npx.cmd eslint .
   npx.cmd expo prebuild --platform android --no-install
   ```
4. Build & launch on the emulator:
   ```powershell
   npx.cmd expo run:android
   ```
   *(On Windows, if you want faster single-arch builds for an `x86_64` emulator and to avoid memory spikes, build via `mobile/android`: `.\gradlew.bat app:installDebug -PreactNativeArchitectures=x86_64 --max-workers=3 --no-daemon`, then start Metro with `npx.cmd expo start` and run `adb reverse tcp:8081 tcp:8081`.)*
5. Smoke-test Phase 1 on the emulator:
   - Adaptive launcher icon & splash screen (`#0b0d12` background)
   - Light / Dark / System theme toggle (persists across app restart)
   - Preview themed dialog & destructive confirmation dialog
   - Expandable FAB actions
   - Progress bar preview
6. If any Phase 1 tweak is needed, fix and commit.

### Step B: Start Phase 2 — Task 3 (Important Per-PC Step!)
Each PC usually has its own debug keystore SHA-1! Print the **new PC's** debug keystore SHA-1:
```powershell
keytool -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```
*(Or check `mobile\android\app\debug.keystore` if Expo generated a project-local debug keystore — match whichever `signingConfigs.debug` in `mobile/android/app/build.gradle` uses!)*

In Google Cloud Console (in the **same project** as Undrive web's `GOOGLE_CLIENT_ID`):
- Create an **Android** OAuth 2.0 Client ID with package name `com.mathinraj.undrive` and this PC's SHA-1 fingerprint.
- Confirm the consent screen includes `https://www.googleapis.com/auth/drive.appdata` and the emulator's test Google account is added as a Test User if the app is in Testing mode.

### Step C: Implement Phase 2 Tasks 4 → 5 → 6
Follow `docs/superpowers/plans/2026-12-25-undrive-android.md` strictly with TDD (`node:test` failing first → minimal implementation → green suite → `tsc` → `eslint` → commit per task).

---

## 8. Copy-Paste Prompt for the Next Agent

```text
@docs/superpowers/handoffs/2026-12-25-undrive-android-phase-1-handoff.md
@docs/superpowers/plans/2026-12-25-undrive-android.md
@docs/superpowers/specs/2026-12-25-undrive-android-design.md

We finished Phase 1 code and a clean debug APK build on the previous PC.
First run the Phase 1 verification & live emulator smoke test from Section 7 Step A.
Then guide me through Task 3 (debug keystore SHA-1 for this PC) and implement Phase 2 (Tasks 4–6).
Do not undo any of the fixes listed in Section 3 of the handoff doc.
```
