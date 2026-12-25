# Undrive Android App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a native Android app for Undrive in `mobile/` (matching `SmartSpend-2.0/mobile` conventions) that shares the web app's hidden Google Drive `appDataFolder` storage, verified phase-by-phase on the running Android emulator.

**Architecture:** Expo SDK 58 app (`expo-router` + `NativeTabs`, TypeScript, `reactCompiler`, `typedRoutes`) with zero backend and no SQLite. Native Google Sign-In (`drive.appdata` scope only) authenticates directly against Google Drive v3 (`expo/fetch`); Zustand holds live vault state; `expo-secure-store` stores the salted SHA-256 PIN; `fflate` creates ZIP exports in cache saved via SAF or Share sheet.

**Tech Stack:** Expo `~58.0.25`, React `19.3.0`, React Native `0.88.1`, Expo Router `~58.0.31`, TypeScript `~6.0.3`, Zustand `^5.0.12`, `@react-native-google-signin/google-signin` `^17.0.0`, `expo-file-system`, `expo-document-picker`, `expo-image-picker`, `expo-secure-store`, `expo-crypto`, `expo-local-authentication`, `expo-sharing`, `expo-intent-launcher`, `expo-symbols`, `fflate` `^0.8.3`, `react-native-webview`, `react-native-safe-area-context`, `react-native-screens`, `expo-build-properties`, Node built-in test runner (`node:test`).

**Spec:** [2026-12-25-undrive-android-design.md](file:///c:/Users/kavin/Documents/Github/Undrive/docs/superpowers/specs/2026-12-25-undrive-android-design.md)

## Global Constraints

- App root is `mobile/` inside `c:\Users\kavin\Documents\Github\Undrive`; never edit generated `mobile/android/` or `mobile/ios/` manually — configure via `app.json` and `plugins/`.
- Package name: `com.mathinraj.undrive`; version: `0.4.0`; `versionCode: 1`.
- OAuth scope is strictly `https://www.googleapis.com/auth/drive.appdata` (never request broader Drive scopes).
- Must share `.undrive-folders.json` and `appProperties` (`folder`, `trashed`, `trashedAt`, `originalFolder`) with the web app.
- Install Expo dependencies via `npx expo install <package>` so versions match SDK 58; do not use `npm install <pkg>` for Expo modules.
- Expo Go cannot run `@react-native-google-signin/google-signin`; always test using a dev build (`npx expo run:android`) on the running Android emulator.
- `android.blockedPermissions`: `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, `WRITE_EXTERNAL_STORAGE`.
- `allowBackup: false` and `expo-secure-store` `configureAndroidBackup: false`.
- Every system UI call (Google Sign-In, file/photo picker, SAF folder picker, share sheet, intent launcher, biometric prompt) must run inside `withLockSuppressed`.
- Before writing code that touches an Expo/RN API, verify exact SDK 58 APIs against `https://docs.expo.dev/versions/v58.0.0/` (as warned in `SmartSpend-2.0/mobile/AGENTS.md`).
- No `Alert.alert` — use themed `showDialog` + `DialogHost`.
- Run `npx tsc --noEmit`, `npx expo lint`, and `npm test` (inside `mobile/`) at the end of every phase.

## Review Focus

1. **Special characters in file/folder names (quotes, backslashes, parentheses, Unicode)** — Drive query escaping and folder path normalization must not crash or mis-scope queries (pinned in Phase 2, Task 4 tests).
2. **Expired/revoked Google access token (`401`) during list, upload, or metadata patch** — Drive client must refresh token once via `renewAccessToken`, retry the request, and throw `GoogleSignInRequiredError` on a second `401` (pinned in Phase 2, Task 5 tests).
3. **Partial `appProperties` overwrite losing `trashed`, `trashedAt`, or `originalFolder`** — `mergeAppProperties` must preserve unrelated keys on move and clear trash keys cleanly on restore (pinned in Phase 2, Task 4 tests).
4. **Malformed or legacy `.undrive-folders.json` (missing file, bad JSON, web-only `{ folders }` without `trashedFolders`)** — `parseFolderRegistry` must return `["/"]` with `trashedFolders: []` without throwing, and `serializeFolderRegistry` must always keep the top-level `folders` array sorted with `"/"` included (pinned in Phase 2, Task 4 tests).
5. **Overlapping `withLockSuppressed` calls & restored/orphaned lock state with missing PIN** — Suppress counter must stay `> 0` until all nested system-UI calls settle, and `LockGate` must auto-disable lock if `lockEnabled` is true but `hasPin()` returns false (pinned in Phase 5, Task 12 tests).

---

## Phase Overview

| Phase | Deliverable | Emulator Milestone |
|---|---|---|
| **Phase 1** | Scaffold, branding, theme, UI primitives, config plugins | App boots cleanly on emulator with Undrive icon, light/dark theme, themed dialog |
| **Phase 2** | Native Google Sign-In, Drive REST client, pure vault logic, Zustand store | Sign in on emulator with Google account and see live vault metadata/count |
| **Phase 3** | `NativeTabs`, Vault browser, nested folders, search/sort, uploads, bulk select | Browse/create/move/copy/delete folders and upload small + >5 MB files on emulator |
| **Phase 4** | Preview/detail screen, SAF download, Share sheet, Trash tab + 7-day expiry | Preview image & PDF, save to Downloads, share, trash/restore/delete forever |
| **Phase 5** | PIN + biometric lock, Settings, active-only ZIP export, Feedback, delete vault | Lock/unlock with PIN & fingerprint, export ZIP, verify background lock behavior |
| **Phase 6** | QA matrix, web ↔ Android parity check, R8 release APK verification | Full matrix passes on emulator (light/dark, landscape, foldable, release APK) |

---

## File Structure (`mobile/`)

```text
mobile/
  app.json                                 # Expo config, package com.mathinraj.undrive, blockedPermissions, plugins
  tsconfig.json                            # Strict TS, @/* -> ./src/*
  eslint.config.mjs                        # expo lint config
  package.json                             # Dependencies & scripts (start, android, lint, test, release:android)
  assets/images/                           # Exported from ../public/logo.svg (icon, adaptive layers, splash)
  plugins/
    with-release-signing.js                # Release keystore via UNDRIVE_RELEASE_* Gradle props
    with-version-guard.js                  # Fails Gradle build if android/ version drifts from app.json
  scripts/
    test-aliases.mjs                       # Node --test resolver for @/* imports
    export-icons.mjs                       # Generates PNGs from ../public/logo.svg (or manual Chrome export doc)
  src/
    app/
      _layout.tsx                          # ThemeProvider, DialogHost, LockGate, Stack.Protected auth guard
      sign-in.tsx                          # Branded Google Sign-In screen (drive.appdata explanation)
      (tabs)/
        _layout.tsx                        # NativeTabs: Vault, Trash (badge)
        index.tsx                          # Vault browser screen (breadcrumbs, search, sort, grid/list, FAB)
        trash.tsx                          # Trash screen (folders + files, 7-day expiry, restore/delete)
      file/[id].tsx                        # File detail & preview (image, PDF, metadata, download, share, move, trash)
      move.tsx                             # Modal folder picker for moving file(s) or moving/copying folder
      settings.tsx                         # Account, quota, security, appearance, export ZIP, feedback, danger zone
      pin-setup.tsx                        # Modal 4-6 digit PIN setup / change
      lock-verify.tsx                      # Modal PIN check before disabling lock
      feedback.tsx                         # Modal feedback form (EmailJS + Mailr)
    components/
      ui/
        text.tsx                           # Variant + tone Text primitive
        button.tsx                         # Primary/secondary/outline/destructive button
        card.tsx                           # Elevated/bordered surface
        screen.tsx                         # Safe-area + MaxContentWidth scroll wrapper
        icon.tsx                           # expo-symbols Material/SF icon map
        dialog-host.tsx                    # Themed modal dialog renderer
        fab.tsx                            # Expandable FAB (Upload file, Photos & videos, New folder)
        progress-bar.tsx                   # Determinate bar for quota/upload/export
      file-row.tsx                         # List row for folder/file with selection + overflow
      file-card.tsx                        # Grid card for folder/file with selection + overflow
      upload-sheet.tsx                     # Floating/modal active upload queue with progress + retry
      pin-pad.tsx                          # Portrait + landscape 4-6 digit PIN pad with optional biometric key
      lock-gate.tsx                        # Full-screen lock overlay + background auto-lock timer
    constants/
      theme.ts                             # Undrive light/dark tokens (#2563EB, #0b0d12, etc.), Spacing, Radius
    lib/
      types.ts                             # DriveFile, StorageQuota, TrashedItem, TrashedFolder, AppPreferences
      format.ts                            # formatFileSize, formatDate, getFileCategory, isPreviewable
      vault-logic.ts                       # Pure helpers: folder tree, query escape, registry parse/serialize, appProperties merge, sort/filter, 7-day expiry
      drive-client.ts                      # Google Drive v3 REST client via expo/fetch (multipart + 5 MB resumable, 401 retry)
      google-auth.ts                       # Native Google Sign-In wrapper (drive.appdata only)
      preferences.ts                       # Device-only JSON prefs in Paths.document (theme, viewMode, lock flags, downloadFolderUri)
      lock.ts                              # Salted SHA-256 PIN in expo-secure-store, biometrics, withLockSuppressed
      dialog.ts                            # showDialog / useDialog external store
      uploads.ts                           # Upload queue runner (max concurrency, 3 retries w/ exponential backoff)
      downloads.ts                         # Download to cache, SAF save to Downloads/undrive-downloads, Sharing.shareAsync
      export-zip.ts                        # Active-only vault ZIP export using fflate into cache file
      feedback.ts                          # EmailJS + Mailr submission (matching ../src/lib/emailjs.ts)
      store.ts                             # Zustand vault store (files, folders, trashedFolders, uploads, selection, filters)
```

---

## Phase 1: Foundation, Branding & Emulator Dev Build

### Task 1: Locate Android SDK & Scaffold `mobile/` Project

**Files:**
- Create: `mobile/package.json`
- Create: `mobile/app.json`
- Create: `mobile/tsconfig.json`
- Create: `mobile/eslint.config.mjs`
- Create: `mobile/scripts/test-aliases.mjs`
- Create: `mobile/plugins/with-release-signing.js`
- Create: `mobile/plugins/with-version-guard.js`
- Modify: `.gitignore` (ensure `mobile/android`, `mobile/ios`, `mobile/releases`, `mobile/.expo`, `mobile/node_modules` are ignored)

**Interfaces:**
- Produces: runnable `mobile/` Expo SDK 58 workspace with `npm test`, `npx tsc --noEmit`, `npx expo lint`, and `npx expo-doctor` scripts.

- [ ] **Step 1: Locate Android SDK and verify running emulator**

Run (PowerShell):
```powershell
Get-ChildItem env:ANDROID*
Get-ChildItem -Path "C:\","D:\" -Filter "adb.exe" -Recurse -ErrorAction SilentlyContinue | Select-Object -First 3 -ExpandProperty FullName
```
Record the discovered `ANDROID_HOME` and verify `<sdk>\platform-tools\adb.exe devices` lists the running emulator (`emulator-XXXX   device`).

- [ ] **Step 2: Scaffold `mobile/` with Expo SDK 58 and install dependencies**

Create `mobile/` using `create-expo-app` (blank TypeScript template pinned to SDK 58) or copy minimal base matching `SmartSpend-2.0/mobile/package.json`, then run inside `mobile/`:
```powershell
npx expo install expo-router expo-status-bar expo-splash-screen expo-system-ui expo-constants expo-symbols expo-crypto expo-secure-store expo-local-authentication expo-file-system expo-document-picker expo-image-picker expo-sharing expo-intent-launcher expo-linking expo-build-properties react-native-safe-area-context react-native-screens react-native-webview @react-native-google-signin/google-signin zustand fflate
```
Add `scripts.test`: `node --no-warnings --test --import ./scripts/test-aliases.mjs "src/**/*.test.ts"` and `scripts.lint`: `expo lint`.

- [ ] **Step 3: Copy & adapt `scripts/test-aliases.mjs` and config plugins**

Create `mobile/scripts/test-aliases.mjs` (resolving `@/*` → `src/*.ts|tsx|/index.ts`), `mobile/plugins/with-release-signing.js` (using `UNDRIVE_RELEASE_STORE_FILE`, `UNDRIVE_RELEASE_STORE_PASSWORD`, `UNDRIVE_RELEASE_KEY_ALIAS`, `UNDRIVE_RELEASE_KEY_PASSWORD`), and `mobile/plugins/with-version-guard.js`.

- [ ] **Step 4: Configure `mobile/app.json` and root `.gitignore`**

Pin in `mobile/app.json`:
- `name`: `"Undrive"`, `slug`: `"undrive"`, `version`: `"0.4.0"`, `scheme`: `"undrive"`, `userInterfaceStyle`: `"automatic"`
- `android.package`: `"com.mathinraj.undrive"`, `android.versionCode`: `1`
- `android.allowBackup`: `false`
- `android.blockedPermissions`: `["android.permission.SYSTEM_ALERT_WINDOW", "android.permission.READ_EXTERNAL_STORAGE", "android.permission.WRITE_EXTERNAL_STORAGE"]`
- `plugins`: `expo-router`, `expo-splash-screen` (`backgroundColor: "#0b0d12"`), `["expo-secure-store", { "configureAndroidBackup": false }]`, `expo-sharing`, `["expo-local-authentication", { "faceIDPermission": "Allow Undrive to unlock your vault." }]`, `["expo-image-picker", { "photosPermission": "Allow Undrive to upload photos and videos from your library.", "cameraPermission": false, "microphonePermission": false }]`, `["expo-build-properties", { "android": { "enableMinifyInReleaseBuilds": true, "enableShrinkResourcesInReleaseBuilds": true, "useLegacyPackaging": true } }]`, `./plugins/with-release-signing`, `./plugins/with-version-guard`
- `experiments`: `{ "typedRoutes": true, "reactCompiler": true }`

- [ ] **Step 5: Verify scaffold checks**

Run in `mobile/`: `npx tsc --noEmit; npx expo lint; npx expo-doctor`
Expected: 0 TypeScript errors, 0 lint errors, no critical doctor issues.

- [ ] **Step 6: Commit Phase 1 Task 1**

```bash
git add mobile/package.json mobile/package-lock.json mobile/app.json mobile/tsconfig.json mobile/eslint.config.mjs mobile/scripts mobile/plugins .gitignore
git commit -m "mobile: scaffold Expo SDK 58 Android project"
```

---

### Task 2: Branding Assets, Theme Tokens & UI Primitives

**Files:**
- Create: `mobile/assets/images/icon.png` (1024×1024 from `public/logo.svg`)
- Create: `mobile/assets/images/android-icon-foreground.png` (432×432 white folder+eye-off on transparent)
- Create: `mobile/assets/images/android-icon-background.png` (432×432 `#2563EB` → `#0F1D4A` gradient)
- Create: `mobile/assets/images/android-icon-monochrome.png` (432×432 monochrome silhouette)
- Create: `mobile/assets/images/splash-icon.png` (512×512 centered logo mark)
- Create: `mobile/src/constants/theme.ts`
- Create: `mobile/src/lib/dialog.ts`
- Create: `mobile/src/lib/preferences-core.ts`
- Create: `mobile/src/lib/preferences.ts`
- Create: `mobile/src/hooks/use-theme.ts`
- Create: `mobile/src/components/ui/text.tsx`
- Create: `mobile/src/components/ui/button.tsx`
- Create: `mobile/src/components/ui/card.tsx`
- Create: `mobile/src/components/ui/screen.tsx`
- Create: `mobile/src/components/ui/icon.tsx`
- Create: `mobile/src/components/ui/dialog-host.tsx`
- Create: `mobile/src/components/ui/progress-bar.tsx`
- Create: `mobile/src/components/ui/fab.tsx`
- Create: `mobile/src/app/_layout.tsx` (initial shell rendering placeholder screen + `DialogHost`)
- Test: `mobile/src/lib/preferences.test.ts`

**Interfaces:**
- Produces:
  - `Colors`, `Spacing`, `Radius`, `MaxContentWidth`, `contentWidth`, `ThemeColors` from `@/constants/theme`
  - `useTheme(): ThemeColors` from `@/hooks/use-theme`
  - `showDialog(title: string, message?: string, buttons?: DialogButton[], options?: DialogOptions): void` and `useDialog()` from `@/lib/dialog`
  - `Icon({ name, size, color })` and `IconName` from `@/components/ui/icon`
  - `parsePreferences(raw: string | null): AppPreferences` and `loadPreferences()`, `savePreferences(patch)` from `@/lib/preferences`

- [ ] **Step 1: Export icon PNGs from `public/logo.svg`**

Rasterize `public/logo.svg` into `mobile/assets/images/` (`icon.png`, adaptive foreground/background/monochrome layers, `splash-icon.png`) and reference them in `mobile/app.json`. Verify background gradient matches `#2563EB` → `#0F1D4A` and splash background is `#0b0d12`.

- [ ] **Step 2: Write failing test for preferences parsing in `mobile/src/lib/preferences.test.ts`**

```ts
import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_PREFERENCES, parsePreferences } from './preferences-core.ts';

test('returns defaults for null or corrupt json', () => {
  assert.deepEqual(parsePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(parsePreferences('{bad'), DEFAULT_PREFERENCES);
});

test('clamps invalid theme and autoLockMinutes', () => {
  const prefs = parsePreferences(JSON.stringify({ theme: 'neon', autoLockMinutes: -5, viewMode: 'list' }));
  assert.equal(prefs.theme, 'system');
  assert.equal(prefs.autoLockMinutes, 5);
  assert.equal(prefs.viewMode, 'list');
});
```

- [ ] **Step 3: Run test to verify failure**

Run in `mobile/`: `npm test`
Expected: FAIL (`preferences-core.ts` not found).

- [ ] **Step 4: Implement `preferences-core.ts`, `preferences.ts`, `theme.ts`, `dialog.ts`, `use-theme.ts`, UI primitives, and initial `_layout.tsx`**

Theme palette:
- Brand: `primary: '#2563EB'`, `primaryDark: '#1D4ED8'`, `primaryLight: '#60A5FA'`, `onPrimary: '#FFFFFF'`, `danger: '#EF4444'`, `success: '#10B981'`, `warning: '#F59E0B'`
- Light: `background: '#F8FAFC'`, `card: '#FFFFFF'`, `cardMuted: '#F1F5F9'`, `text: '#0F172A'`, `textSecondary: '#475569'`, `textMuted: '#94A3B8'`, `border: '#E2E8F0'`
- Dark: `background: '#0b0d12'`, `card: '#131720'`, `cardMuted: '#1C2230'`, `text: '#F8FAFC'`, `textSecondary: '#94A3B8'`, `textMuted: '#64748B'`, `border: '#242B3A'`

Include `Icon` entries for: `folder`, `folderOpen`, `file`, `image`, `video`, `audio`, `pdf`, `archive`, `code`, `spreadsheet`, `slides`, `search`, `grid`, `list`, `sort`, `arrowUp`, `arrowDown`, `add`, `upload`, `photo`, `folderAdd`, `download`, `share`, `move`, `copy`, `delete`, `restore`, `more`, `settings`, `lock`, `lockOpen`, `fingerprint`, `sun`, `moon`, `monitor`, `cloud`, `logout`, `back`, `close`, `check`, `warning`, `info`, `refresh`, `feedback`, `chevronRight`.

- [ ] **Step 5: Run tests, typecheck, lint**

Run in `mobile/`: `npm test; npx tsc --noEmit; npx expo lint`
Expected: PASS.

- [ ] **Step 6: First dev build on running emulator**

Run in `mobile/` (with `ANDROID_HOME` configured):
`npx expo run:android`
Verify app installs on the emulator, launches with Undrive splash & adaptive icon, and renders cleanly without crashes.

- [ ] **Step 7: Commit Phase 1 Task 2**

```bash
git add mobile/assets mobile/src mobile/app.json
git commit -m "mobile: add Undrive branding, theme tokens, and UI primitives"
```

---

## Phase 2: Native Google Auth & Drive `appDataFolder` Core

### Task 3: Register Android OAuth Client ID (Manual Google Cloud Step)

- [ ] **Step 1: Print debug keystore SHA-1**

Run:
```powershell
keytool -list -v -keystore "$env:USERPROFILE\.android\debug.keystore" -alias androiddebugkey -storepass android -keypass android
```
*(Or `mobile\android\app\debug.keystore` if Expo generated a project-local debug keystore — check `mobile/android/app/build.gradle`.)*

- [ ] **Step 2: Create Android OAuth 2.0 Client ID in Google Cloud Console**

In the **same Google Cloud project** used by Undrive web (`GOOGLE_CLIENT_ID` on Vercel / `.env.local`):
- Application type: **Android**
- Package name: `com.mathinraj.undrive`
- SHA-1 certificate fingerprint: paste the debug keystore SHA-1 from Step 1.
- Verify the OAuth consent screen includes `https://www.googleapis.com/auth/drive.appdata` and your emulator test Google account is listed as a Test User if the app is in Testing mode.

*(Checkpoint: do not skip — without this, Phase 2 Task 6 sign-in fails with `DEVELOPER_ERROR` code 10.)*

---

### Task 4: Domain Types, Formatting & Pure Vault Logic

**Files:**
- Create: `mobile/src/lib/types.ts`
- Create: `mobile/src/lib/format.ts`
- Create: `mobile/src/lib/vault-logic.ts`
- Test: `mobile/src/lib/vault-logic.test.ts`
- Test: `mobile/src/lib/format.test.ts`

**Interfaces:**
- Produces:
  - Types in `@/lib/types`: `DriveFile`, `StorageQuota`, `TrashedItem`, `TrashedFolder`, `FolderRegistry`, `ViewMode`, `SortField`, `SortOrder`, `UploadItem`, `AppPreferences`, `DriveAccount`
  - Formatters in `@/lib/format`: `formatFileSize(bytes)`, `formatDate(iso)`, `getFileIconName(mimeType)`, `isPreviewable(mimeType): 'image' | 'pdf' | false`
  - Pure functions in `@/lib/vault-logic`:
    - `escapeDriveQueryValue(value: string): string`
    - `normalizeFolderPath(path: string): string`
    - `collectFolders(files: DriveFile[], existing: string[]): string[]`
    - `getChildFolders(folders: string[], parentPath: string): string[]`
    - `getBreadcrumbs(folderPath: string): Array<{ label: string; path: string }>`
    - `mergeAppProperties(existing: Record<string, string> | undefined, patch: Record<string, string>): Record<string, string>`
    - `trashAppProperties(existing: Record<string, string> | undefined, nowMs: number): Record<string, string>`
    - `restoreAppProperties(existing: Record<string, string> | undefined, fallbackFolder: string): Record<string, string>`
    - `parseFolderRegistry(raw: string): FolderRegistry`
    - `serializeFolderRegistry(registry: FolderRegistry): string`
    - `filterAndSortFiles(files: DriveFile[], folder: string, query: string, sortField: SortField, sortOrder: SortOrder): DriveFile[]`
    - `partitionExpiredTrash(trash: TrashedItem[], trashedFolders: TrashedFolder[], nowMs: number): { activeTrash: TrashedItem[]; expiredFileIds: string[]; activeFolders: TrashedFolder[] }`
    - `buildZipEntryPath(file: DriveFile): string`
    - `isSafeFolderName(name: string): boolean`

- [ ] **Step 1: Write failing tests in `format.test.ts` and `vault-logic.test.ts`**

Pin all 4 Review Focus items (#1, #3, #4) plus sorting & 7-day expiry:
- `escapeDriveQueryValue("O'Brien\\docs")` returns `"O\\'Brien\\\\docs"`
- `mergeAppProperties({ folder: '/Work', trashed: 'true', trashedAt: '100', originalFolder: '/Work' }, { folder: '/Docs' })` preserves `trashed`, `trashedAt`, `originalFolder`
- `restoreAppProperties` restores `originalFolder` (defaulting to `fallbackFolder`) and clears `trashed`, `trashedAt`, `originalFolder` to `''`
- `parseFolderRegistry` handles empty/corrupt JSON → `{ folders: ['/'], trashedFolders: [] }`, legacy web `{ folders: ['/A', '/A/B'] }` → `{ folders: ['/', '/A', '/A/B'], trashedFolders: [] }`, and full `{ folders, trashedFolders }`
- `serializeFolderRegistry` always includes `'/'`, deduplicates, and sorts `folders`
- `partitionExpiredTrash` expires entries strictly older than `7 * 24 * 60 * 60 * 1000` ms
- `buildZipEntryPath` strips leading `/` and returns `name` for root files
- `isSafeFolderName` rejects empty, `/`, `..`, `.`, and whitespace-only names

- [ ] **Step 2: Run tests to verify failure**

Run in `mobile/`: `npm test`
Expected: FAIL.

- [ ] **Step 3: Implement `types.ts`, `format.ts`, and `vault-logic.ts`**

Keep zero React/Expo imports so tests run cleanly under `node:test`.

- [ ] **Step 4: Run tests and typecheck**

Run in `mobile/`: `npm test; npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit Phase 2 Task 4**

```bash
git add mobile/src/lib/types.ts mobile/src/lib/format.ts mobile/src/lib/vault-logic.ts mobile/src/lib/*.test.ts
git commit -m "mobile: add vault domain types, formatters, and pure logic with tests"
```

---

### Task 5: Native Google Auth & Drive v3 REST Client

**Files:**
- Create: `mobile/src/lib/google-auth.ts`
- Create: `mobile/src/lib/drive-client.ts`
- Test: `mobile/src/lib/drive-client.test.ts`

**Interfaces:**
- Produces:
  - `@/lib/google-auth`: `DRIVE_SCOPE`, `GoogleSignInRequiredError`, `signInWithGoogle(): Promise<DriveAccount | null>`, `getAccessToken(): Promise<string>`, `renewAccessToken(rejected: string): Promise<string>`, `signOutOfGoogle(): Promise<void>`, `getCurrentGoogleAccount(): DriveAccount | null`
  - `@/lib/drive-client`:
    - `DriveAuthError`, `DriveNetworkError`
    - `createDriveClient(deps: DriveClientDeps)` (pure dependency-injected factory for unit testing!)
    - `defaultDriveClient` (wired to `expo/fetch`, `getAccessToken`, `renewAccessToken`)
    - Methods on client: `listFiles()`, `getStorageQuota()`, `loadFolderRegistry()`, `saveFolderRegistry(registry)`, `updateFileMetadata(fileId, metadata)`, `deleteFile(fileId)`, `downloadFileBytes(fileId)`, `uploadFileMultipart({ name, mimeType, bytes, folder })`, `uploadFileResumable({ name, mimeType, size, readChunk, folder, onProgress })`

- [ ] **Step 1: Write failing tests in `drive-client.test.ts`**

Inject a fake `fetchFn` + token providers into `createDriveClient`:
- `listFiles` paginates across `nextPageToken` and excludes `name != '.undrive-folders.json'`.
- On HTTP `401`, client calls `renewAccessToken(oldToken)` **exactly once**, retries with `newToken`, and returns the result.
- On consecutive `401` responses, client throws `GoogleSignInRequiredError` without looping.
- `uploadFileResumable` sends `POST` initiation (`Location` header), uploads 5 MB chunks with exact `Content-Range` headers, handles `308` + `Range` header resume offset, and resolves on `200`/`201`.
- `saveFolderRegistry` patches existing `.undrive-folders.json` ID if found, otherwise creates it with `parents: ['appDataFolder']`.

- [ ] **Step 2: Run tests to verify failure**

Run in `mobile/`: `npm test`
Expected: FAIL.

- [ ] **Step 3: Implement `google-auth.ts` and `drive-client.ts`**

Model `google-auth.ts` directly on `SmartSpend-2.0/mobile/src/lib/google-auth.ts` (wrap `signIn()` and `addScopes()` in `withLockSuppressed`, handle `PLAY_SERVICES_NOT_AVAILABLE`, `IN_PROGRESS`, and code `10` / `DEVELOPER_ERROR` with a plain message pointing to package name + SHA-1).
Use `expo/fetch` in `drive-client.ts` (matching `SmartSpend-2.0/mobile/src/lib/google-drive.ts`).

- [ ] **Step 4: Run tests and typecheck**

Run in `mobile/`: `npm test; npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit Phase 2 Task 5**

```bash
git add mobile/src/lib/google-auth.ts mobile/src/lib/drive-client.ts mobile/src/lib/drive-client.test.ts
git commit -m "mobile: add native Google Sign-In and Drive appDataFolder client"
```

---

### Task 6: Zustand Vault Store, Auth Context, Sign-In Screen & Emulator Smoke Test

**Files:**
- Create: `mobile/src/lib/store.ts`
- Create: `mobile/src/app/sign-in.tsx`
- Modify: `mobile/src/app/_layout.tsx`

**Interfaces:**
- Produces:
  - `useVaultStore` from `@/lib/store` (account, authReady, files, folders, currentFolder, viewMode, searchQuery, sortField, sortOrder, quota, isLoading, error, uploads, trash, trashedFolders, selectedIds, setters, `loadVault()`, `persistFolders()`, `hydrateAuth()`, `signIn()`, `signOut()`, trash/move/copy actions)

- [ ] **Step 1: Implement `store.ts`**

Mirror `src/lib/store.ts` cleanly, wiring `defaultDriveClient` and `google-auth.ts`, persisting `folders` + `trashedFolders` via `serializeFolderRegistry` with a serialized diff ref so unchanged saves don't fire, and auto-cleaning expired trash (`> 7 days`) after `loadVault()` completes.

- [ ] **Step 2: Build `sign-in.tsx` and wire `Stack.Protected` in `_layout.tsx`**

Show Undrive logo mark, headline ("Your Drive, unseen."), 3 short privacy bullets (`drive.appdata` only, zero middleman server, same Google Drive quota), and primary "Continue with Google" button. In `_layout.tsx`, hydrate auth + preferences on mount, apply `Appearance.setColorScheme`, and guard routes with `Stack.Protected` (`guard={!!account}` vs `guard={!account}`).

- [ ] **Step 3: Verify on running emulator**

Run `npm test; npx tsc --noEmit; npx expo lint`, then install/rebuild via `npx expo run:android`.
Tap "Continue with Google" on the emulator, sign in, and confirm `loadVault()` fetches the real file count and storage quota from `appDataFolder` without `DEVELOPER_ERROR`.

- [ ] **Step 4: Commit Phase 2 Task 6**

```bash
git add mobile/src/lib/store.ts mobile/src/app/sign-in.tsx mobile/src/app/_layout.tsx
git commit -m "mobile: add vault store, Google sign-in screen, and protected routing"
```

---

## Phase 3: Vault Browser, Folders & Uploads

### Task 7: Tabs Layout, Vault Browser, Search, Sort & Grid/List

**Files:**
- Create: `mobile/src/app/(tabs)/_layout.tsx`
- Create: `mobile/src/components/file-card.tsx`
- Create: `mobile/src/components/file-row.tsx`
- Create: `mobile/src/app/(tabs)/index.tsx`

**Interfaces:**
- Consumes: `useVaultStore`, `filterAndSortFiles`, `getChildFolders`, `getBreadcrumbs`, `formatFileSize`, `formatDate`, `getFileIconName`
- Produces:
  - `NativeTabs` layout with **Vault** (`index`) and **Trash** (`trash`, badge = `standaloneTrash.length + trashedFolders.length`)
  - Full Vault screen with header (Undrive title + quota pill + lock-now icon if lock enabled + settings gear), scrollable breadcrumbs, search input, sort field/order chips, grid/list toggle, `FlatList` with pull-to-refresh (`RefreshControl`), long-press multi-select contextual action bar (Download / Move / Trash / Select all / Clear), empty state & no-results state.

- [ ] **Step 1: Create `(tabs)/_layout.tsx` using `NativeTabs` (matching `SmartSpend-2.0/mobile/src/app/(tabs)/_layout.tsx`)**
- [ ] **Step 2: Create `file-card.tsx` and `file-row.tsx`**

Both support folder & file modes, item count for folders, checkbox / highlighted border in multi-select mode, long-press to toggle selection, overflow button opening action dialog/sheet (`Download`, `Move to folder`, `Move to trash` for files; `Move folder`, `Copy folder structure`, `Delete folder` for folders).

- [ ] **Step 3: Build `(tabs)/index.tsx` with breadcrumbs, toolbar, `FlatList`, pull-to-refresh, and multi-select bar**

Ensure `MaxContentWidth` (`contentWidth`) is honored in landscape / tablet widths and `FlatList` switches cleanly via `key={viewMode}` between `numColumns={2}` (or 3–4 on wider screens) and `1`.

- [ ] **Step 4: Run checks & verify on emulator**

Run `npm test; npx tsc --noEmit; npx expo lint`. Test navigation across nested folders (if present from web), search filtering, sort cycling, grid ↔ list toggle, and pull-to-refresh on emulator.

- [ ] **Step 5: Commit Phase 3 Task 7**

```bash
git add mobile/src/app/\(tabs\)/_layout.tsx mobile/src/components/file-card.tsx mobile/src/components/file-row.tsx mobile/src/app/\(tabs\)/index.tsx
git commit -m "mobile: add Vault browser tab with search, sort, grid/list, and multi-select"
```

---

### Task 8: Folder Management & Move/Copy Picker Modal

**Files:**
- Create: `mobile/src/app/move.tsx`
- Modify: `mobile/src/app/(tabs)/index.tsx` (wire Create Folder modal & Move/Copy/Delete folder actions)
- Modify: `mobile/src/app/_layout.tsx` (register `move` modal route)

**Interfaces:**
- Consumes: `useVaultStore`, `isSafeFolderName`, `defaultDriveClient.updateFileMetadata`, `persistFolders()`
- Produces:
  - `/move` modal accepting params `{ mode: 'move-files' | 'move-folder' | 'copy-folder', ids?: string, folderPath?: string }`

- [ ] **Step 1: Create `src/app/move.tsx`**

Lists `"My Drive (root)"` and every valid destination folder (excluding the moved folder itself and its descendants so cycles are impossible). On confirm:
- `move-files`: calls `updateFileMetadata` with `mergeAppProperties` for each file, updates store.
- `move-folder`: patches `folder` `appProperties` for every file inside the subtree, updates store paths, persists `.undrive-folders.json`.
- `copy-folder`: clones folder structure paths (with clear note: *"Copies folder structure only; files are not duplicated."*), persists `.undrive-folders.json`.

- [ ] **Step 2: Add New Folder & Delete Folder flows in `(tabs)/index.tsx`**

Validate folder name with `isSafeFolderName`; prevent duplicates inside current folder; deleting a folder marks all contained files as trashed in Drive (`trashAppProperties`), appends `TrashedFolder` to store, and persists `.undrive-folders.json`.

- [ ] **Step 3: Run checks & verify on emulator**

Create nested folders (`/Test/Nested`), move folder to root, copy folder structure, delete folder, and refresh to confirm `.undrive-folders.json` persisted to Drive.

- [ ] **Step 4: Commit Phase 3 Task 8**

```bash
git add mobile/src/app/move.tsx mobile/src/app/\(tabs\)/index.tsx mobile/src/app/_layout.tsx
git commit -m "mobile: add nested folder creation, move, copy structure, and delete"
```

---

### Task 9: Upload Queue, Document/Photo Pickers & Progress Sheet

**Files:**
- Create: `mobile/src/lib/uploads.ts`
- Create: `mobile/src/components/upload-sheet.tsx`
- Modify: `mobile/src/app/(tabs)/index.tsx` (wire `Fab` with `Upload file`, `Photos & videos`, `New folder`)

**Interfaces:**
- Consumes: `expo-document-picker`, `expo-image-picker`, `expo-file-system` (`File`), `withLockSuppressed`, `defaultDriveClient.uploadFileMultipart`, `defaultDriveClient.uploadFileResumable`, `useVaultStore`
- Produces:
  - `pickAndUploadFiles(folder: string): Promise<void>`
  - `pickAndUploadMedia(folder: string): Promise<void>`
  - `retryUpload(uploadId: string): Promise<void>`
  - `<UploadSheet />` showing active/completed/failed uploads with progress bar, retry, and dismiss

- [ ] **Step 1: Implement `src/lib/uploads.ts`**

- Wrap `DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true })` and `ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images', 'videos'], allowsMultipleSelection: true })` in `withLockSuppressed`.
- Route files `<= 5 MB` to `uploadFileMultipart` and `> 5 MB` to `uploadFileResumable` (reading 5 MB slices via `File` handle so large files never blow up JS RAM).
- Warn users for files `> 100 MB`.
- Run up to 3 attempts with exponential backoff (`2s`, `4s`) before marking `error`.
- Auto-dismiss completed uploads after 2.5 seconds; clean up temporary copied cache files after upload finishes or fails permanently.

- [ ] **Step 2: Implement `upload-sheet.tsx` and wire `Fab` in `(tabs)/index.tsx`**

FAB options: `Upload file`, `Photos & videos`, `New folder`. Show compact floating upload card above the tab bar whenever `uploads.length > 0`.

- [ ] **Step 3: Run checks & verify on emulator**

Push a small file and a `> 5 MB` test file to the emulator (`adb push`), upload both via the FAB picker, confirm progress bar updates, verify both appear in Drive and after pull-to-refresh.

- [ ] **Step 4: Commit Phase 3 Task 9**

```bash
git add mobile/src/lib/uploads.ts mobile/src/components/upload-sheet.tsx mobile/src/app/\(tabs\)/index.tsx
git commit -m "mobile: add multi-file upload queue, document/media pickers, and progress UI"
```

---

## Phase 4: File Preview, Download, Share & Trash

### Task 10: Downloads (SAF), Share Sheet & File Detail / Preview Screen

**Files:**
- Create: `mobile/src/lib/downloads.ts`
- Create: `mobile/src/app/file/[id].tsx`
- Modify: `mobile/src/app/_layout.tsx` (register `file/[id]` route)

**Interfaces:**
- Consumes: `defaultDriveClient.downloadFileBytes`, `expo-file-system` (`Directory`, `File`, `Paths`), `expo-sharing`, `expo-intent-launcher`, `withLockSuppressed`, `isPreviewable`
- Produces:
  - `downloadToCache(file: DriveFile): Promise<File>`
  - `saveFileToDownloads(file: DriveFile): Promise<string | null>` (saves into remembered `Downloads/undrive-downloads` SAF folder, matching `SmartSpend-2.0/mobile/src/lib/backup-actions.ts`)
  - `shareDriveFile(file: DriveFile): Promise<void>`
  - `openDriveFileExternal(file: DriveFile): Promise<void>` (via `IntentLauncher.startActivityAsync` with content URI)
  - `/file/[id]` detail screen

- [ ] **Step 1: Implement `src/lib/downloads.ts`**

Use `Paths.cache/undrive-preview` for temporary preview downloads (clear stale preview files on sign-out and lock), `DOWNLOADS_URI = 'content://com.android.externalstorage.documents/document/primary%3ADownload'`, subfolder `undrive-downloads`, and wrap SAF picker, `Sharing.shareAsync`, and `IntentLauncher.startActivityAsync` in `withLockSuppressed`. Handle revoked SAF folder URI gracefully by re-prompting once.

- [ ] **Step 2: Build `src/app/file/[id].tsx`**

- Header: file name + back button.
- Preview area:
  - `image`: download to cache file and render with `<Image contentFit="contain" />` (or RN `Image` with `{ uri }`), plus tap-to-open-externally for pinch-zoom if preferred.
  - `pdf`: download to cache file, render inline preview option (via WebView/PDF data URI or embedded minimal preview) **and** prominent `"Open in PDF viewer"` button using `openDriveFileExternal` (because Android WebView does not natively render raw PDF URLs without a viewer; launching the native viewer guarantees crisp pinch-zoom and zero broken blank frames!).
  - Non-previewable: large icon + `"No inline preview"` + `"Open with app"` button.
- Details card: Type (MIME), Size, Uploaded date, Modified date, Location (`My Drive` or folder path).
- Action buttons: **Save to Downloads**, **Share**, **Move**, **Move to trash**.

- [ ] **Step 3: Wire bulk Download in `(tabs)/index.tsx` multi-select bar**

Download selected files sequentially into `undrive-downloads` with progress feedback and summary dialog.

- [ ] **Step 4: Run checks & verify on emulator**

Preview a PNG/JPEG image, preview/open a PDF, save a file to `Downloads/undrive-downloads`, open Android Share sheet, and move/trash from the detail screen.

- [ ] **Step 5: Commit Phase 4 Task 10**

```bash
git add mobile/src/lib/downloads.ts mobile/src/app/file/\[id\].tsx mobile/src/app/_layout.tsx mobile/src/app/\(tabs\)/index.tsx
git commit -m "mobile: add file preview, SAF Downloads saving, and Share sheet"
```

---

### Task 11: Trash Tab & 7-Day Auto-Expiry

**Files:**
- Create: `mobile/src/app/(tabs)/trash.tsx`
- Modify: `mobile/src/lib/store.ts` (verify `restoreFiles`, `restoreFolder`, `permanentlyDeleteFiles`, `permanentlyDeleteFolder`, `emptyTrash` sync Drive + persist registry)

**Interfaces:**
- Consumes: `useVaultStore`, `defaultDriveClient.updateFileMetadata`, `defaultDriveClient.deleteFile`, `restoreAppProperties`, `formatFileSize`
- Produces: Trash screen with header + `Empty trash`, trashed folders section, standalone trashed files section, multi-select restore/delete-forever bar, countdown (`Deletes in N days` / `Deleting soon`), and themed confirmation dialogs.

- [ ] **Step 1: Build `src/app/(tabs)/trash.tsx`**

Compute standalone trashed files by excluding IDs inside `trashedFolders`. Support restoring or permanently deleting individual files, folders, selected batches, or emptying all trash (also clearing `trashedFolders` in `.undrive-folders.json`).

- [ ] **Step 2: Run checks & verify on emulator**

Trash a file and a folder, verify the Trash tab badge increments, restore the file (confirming it returns to its original folder!), permanently delete the folder, pull-to-refresh Vault, and confirm state matches Drive.

- [ ] **Step 3: Commit Phase 4 Task 11**

```bash
git add mobile/src/app/\(tabs\)/trash.tsx mobile/src/lib/store.ts
git commit -m "mobile: add Trash tab with folder/file restore and permanent delete"
```

---

## Phase 5: Security (PIN + Biometrics), Settings & Vault Export

### Task 12: Salted SHA-256 PIN, Biometrics & `LockGate`

**Files:**
- Create: `mobile/src/lib/lock-core.ts` (pure suppression counter for unit tests)
- Create: `mobile/src/lib/lock.ts`
- Create: `mobile/src/components/pin-pad.tsx`
- Create: `mobile/src/components/lock-gate.tsx`
- Create: `mobile/src/app/pin-setup.tsx`
- Create: `mobile/src/app/lock-verify.tsx`
- Modify: `mobile/src/app/_layout.tsx` (wrap authenticated stack with `LockGate`)
- Test: `mobile/src/lib/lock-core.test.ts`

**Interfaces:**
- Produces:
  - `@/lib/lock`: `savePin(pin)`, `verifyPin(pin)`, `hasPin()`, `clearPin()`, `biometricsAvailable()`, `authenticateWithBiometrics(cancelLabel?)`, `withLockSuppressed(task)`, `isLockSuppressed()`
  - `<LockGate>` wrapping protected screens in `_layout.tsx`
  - `/pin-setup` modal (`mode: 'enable' | 'change'`, supports 4–6 digits with Confirm button or 4-digit/6-digit clear length indicator)
  - `/lock-verify` modal (verifies current PIN before disabling lock)

- [ ] **Step 1: Write failing test in `lock-core.test.ts`**

Pin Review Focus #5:
- Nested/overlapping `withLockSuppressed` keeps `isSuppressed()` true until all tasks complete and settle delay expires.
- `shouldDisableOrphanedLock(lockEnabled: boolean, pinExists: boolean)` returns `true` only when `lockEnabled && !pinExists`.
- `shouldLockOnResume(backgroundedAt: number | null, nowMs: number, timeoutMinutes: number, suppressed: boolean)` handles null timestamp, suppressed return, and exact threshold boundary.

- [ ] **Step 2: Run tests to verify failure**

Run in `mobile/`: `npm test`
Expected: FAIL.

- [ ] **Step 3: Implement `lock-core.ts`, `lock.ts`, `pin-pad.tsx`, `lock-gate.tsx`, `pin-setup.tsx`, `lock-verify.tsx`**

Match `SmartSpend-2.0/mobile/src/lib/lock.ts` (`Crypto.getRandomBytes(16)` salt + SHA-256 stored in `expo-secure-store` under key `undrive.pin`). Support **4–6 digit PIN** (matching web's spec) with explicit dot count + backspace + submit for variable length, landscape side-by-side layout in `PinPad`, hardware back button blocker while locked, and auto-clear preview cache on lock.

- [ ] **Step 4: Run tests, typecheck, lint**

Run in `mobile/`: `npm test; npx tsc --noEmit; npx expo lint`
Expected: PASS.

- [ ] **Step 5: Verify on emulator**

Enable PIN (`1234`), lock immediately from Vault header button, test wrong PIN error + right PIN unlock, enable fingerprint if enrolled on emulator, background app past timeout (or verify 1-minute option), and confirm file picker / Share sheet / Google Sign-In do **not** falsely trigger lock.

- [ ] **Step 6: Commit Phase 5 Task 12**

```bash
git add mobile/src/lib/lock-core.ts mobile/src/lib/lock-core.test.ts mobile/src/lib/lock.ts mobile/src/components/pin-pad.tsx mobile/src/components/lock-gate.tsx mobile/src/app/pin-setup.tsx mobile/src/app/lock-verify.tsx mobile/src/app/_layout.tsx
git commit -m "mobile: add salted SHA-256 PIN lock, biometrics, and LockGate"
```

---

### Task 13: Active-Only ZIP Export, Feedback & Settings Screen

**Files:**
- Create: `mobile/src/lib/export-zip.ts`
- Create: `mobile/src/lib/feedback.ts`
- Create: `mobile/src/app/settings.tsx`
- Create: `mobile/src/app/feedback.tsx`
- Modify: `mobile/src/app/_layout.tsx` (register `settings`, `feedback`, `pin-setup`, `lock-verify`)
- Test: `mobile/src/lib/export-zip.test.ts`

**Interfaces:**
- Consumes: `fflate` (`zipSync` / `Zip`), `defaultDriveClient`, `buildZipEntryPath`, `useVaultStore`, `usePasscode`/lock helpers, `saveFileToDownloads` / `Sharing.shareAsync`, `savePreferences`
- Produces:
  - `exportActiveFilesToZip(files: DriveFile[], onProgress: (pct: number) => void): Promise<File>` (filters out `appProperties?.trashed === 'true'`, writes `undrive-export-YYYY-MM-DD.zip` to `Paths.cache`, prompts Save to Downloads or Share)
  - `sendFeedback({ category, message, email }): Promise<void>` (reusing public EmailJS + Mailr endpoints from `src/lib/emailjs.ts` with `app: "undrive-android"`)
  - Complete `/settings` screen: Account + Sign out, Storage quota progress bar + vault file count/size, Passcode lock (Enable / Biometrics toggle / Auto-lock chips: 1, 5, 15, 30, 60 min / Change PIN / Remove), Appearance (`Light` / `Dark` / `System`), Export Vault ZIP, Send Feedback, Danger Zone (`Delete all vault files` with confirmation + progress bar + `.undrive-folders.json` reset).

- [ ] **Step 1: Write failing test in `export-zip.test.ts`**

Verify `selectExportableFiles(files)` excludes `.undrive-folders.json` and any file where `appProperties?.trashed === 'true'`, and `dedupeZipPaths(paths)` prevents filename collisions in the same folder (`photo.jpg` → `photo (1).jpg`).

- [ ] **Step 2: Run tests to verify failure**

Run in `mobile/`: `npm test`
Expected: FAIL.

- [ ] **Step 3: Implement `export-zip.ts`, `feedback.ts`, `settings.tsx`, `feedback.tsx`**

Use `fflate` with level `0` (store — already-compressed images/PDFs zip much faster and use far less CPU/memory on mobile!) writing the final ZIP into `Paths.cache` and deleting temp bytes once saved/shared.

- [ ] **Step 4: Run checks & verify on emulator**

Test theme switching (`Light` / `Dark` / `System`), quota bar, PIN auto-lock timer update, exporting vault as ZIP (verify ZIP opens cleanly and excludes trashed files), and Sign out → returns cleanly to `sign-in`.

- [ ] **Step 5: Commit Phase 5 Task 13**

```bash
git add mobile/src/lib/export-zip.ts mobile/src/lib/export-zip.test.ts mobile/src/lib/feedback.ts mobile/src/app/settings.tsx mobile/src/app/feedback.tsx mobile/src/app/_layout.tsx
git commit -m "mobile: add Settings screen, active-only ZIP export, and Feedback"
```

---

## Phase 6: Hardening, Emulator QA Matrix & Release APK Verification

### Task 14: Full Test Suite, Cross-Device Parity & R8 Release Build Check

**Files:**
- Modify: any files needing fixes surfaced during QA (including `mobile/android/app/proguard-rules.pro` only if generated via config plugin — prefer a small plugin if R8 needs keep rules!)

- [ ] **Step 1: Run automated checks**

Run in `mobile/`:
```powershell
npm test; npx tsc --noEmit; npx expo lint; npx expo-doctor
```
Expected: All pass with 0 errors.

- [ ] **Step 2: Emulator QA Matrix**

Run on the connected Android emulator using discovered `adb`:
1. **Light & Dark modes:** Verify Sign-in, Vault (grid + list), Trash, File Detail, Settings, PIN pad, dialogs.
2. **Landscape orientation:** `<adb> shell settings put system user_rotation 1` — confirm `PinPad` switches to side-by-side layout, breadcrumbs/toolbar stay usable, content centers at `720dp`. Reset with `user_rotation 0`.
3. **Foldable / wide width:** `<adb> shell wm size 2208x1840` — confirm no stretched full-bleed forms or clipped cards. Reset with `wm size reset`.
4. **Web ↔ Android round-trip parity:**
   - Upload file + create folder on Undrive web → pull-to-refresh on Android → verify visible at exact folder path.
   - Upload file (`< 5 MB` and `> 5 MB`) + move/trash on Android → reload Undrive web → verify exact folder & trash state.
5. **Failure modes:** Toggle airplane mode on emulator → verify graceful offline message & retry (no crash); test canceling file picker / SAF picker / Google Sign-In.

- [ ] **Step 3: Build & smoke-test R8-minified release APK**

Run in `mobile/android`:
`.\gradlew.bat assembleRelease -PreactNativeArchitectures=arm64-v8a` *(or `x86_64` to install on an x86_64 emulator!)*
Verify R8 shrinking + resource shrinking succeeds without stripping `@react-native-google-signin/google-signin`, `expo-secure-store`, `expo-local-authentication`, or `fflate`. Note final APK size. (Reminder: if publishing to Play/GitHub later, configure `UNDRIVE_RELEASE_*` keystore in `~/.gradle/gradle.properties` and register the **release keystore SHA-1** as a second Android OAuth Client ID in Google Cloud Console.)

- [ ] **Step 4: Commit any QA/ProGuard fixes**

```bash
git add mobile/
git commit -m "mobile: polish QA findings and verify R8 release build"
```

---

## Self-Review Notes

- **Spec coverage:** Every spec requirement maps to a concrete task — `mobile/` layout (Task 1), branding/theme (Task 2), Android OAuth setup (Task 3), web Drive compatibility + pure logic (Task 4), native Google Sign-In + `expo/fetch` Drive client (Task 5), protected routes + Sign-In (Task 6), Vault browser/search/sort/grid/list (Task 7), nested folders/move/copy structure (Task 8), multipart + 5 MB resumable uploads (Task 9), preview/SAF Downloads/Share (Task 10), Trash + 7-day expiry (Task 11), salted SHA-256 PIN + biometrics + `withLockSuppressed` (Task 12), Settings + active-only ZIP export + Feedback + Danger Zone (Task 13), QA + R8 release APK (Task 14).
- **Review Focus:** All 5 edge cases are pinned to unit tests in Tasks 4, 5, 12, and 13.
- **Proportion:** Exact file paths, interfaces, commands, and assertions without transcribing full component bodies.
- **Note on PDF preview:** Android WebView does not natively render raw local PDF URIs; Task 10 explicitly includes `"Open in PDF viewer"` via `expo-intent-launcher` alongside inline preview so PDF viewing always works reliably.
