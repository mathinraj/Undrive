# Undrive Android App — Design Spec

**Date:** 2026-12-25
**Status:** Approved by user (design summary + package name `com.mathinraj.undrive`)
**Reference app:** `C:\Users\kavin\Documents\Github\SmartSpend-2.0\mobile`

## Intent & Why

Undrive currently runs as a Next.js web app storing user files privately in Google Drive's hidden `appDataFolder`. This project adds a native Android app inside `mobile/` so users can browse, upload, preview, organize, lock, and export the exact same hidden vault directly on Android — with zero Undrive backend and full parity with the web app.

## Goals

- Live in `mobile/` alongside the Next.js web app (Expo Continuous Native Generation; no shared runtime code with web).
- Share the exact same Google Drive `appDataFolder` storage, `.undrive-folders.json` registry, and `appProperties` metadata schema so files uploaded on web appear on Android and vice versa.
- Match the proven stack, architecture, UI primitives, test setup, and release plugins from `SmartSpend-2.0/mobile`.
- Deliver full web-vault parity plus Android-native biometric unlock, gallery/file pickers, and Storage Access Framework (SAF) downloads.
- Verify every milestone on the user's running Android emulator using a development build (`npx expo run:android`).

## Non-Goals (Out of Scope for v1)

- End-to-end encryption (Phase 2 of Undrive roadmap). Files remain raw inside `appDataFolder` so web and Android stay interoperable today.
- Android Share Target ("Share to Undrive" from other apps' share sheets) and camera capture intent.
- Offline full-vault file caching or local SQLite database (Google Drive is the source of truth).
- Marketing landing page, changelog page, or goodbye survey inside the app.
- iOS App Store distribution (Expo keeps the project cross-platform, but v1 targets and tests Android only).

## Anti-Goals (Failure Conditions)

- Requesting any Google Drive scope broader than `https://www.googleapis.com/auth/drive.appdata`.
- Routing user files through any intermediate server or writing cached previews into Android Auto Backup.
- Copying web bugs into Android: weak non-crypto PIN hashing (`hashPinSync` in `localStorage`), overwriting `appProperties` without merging, or exporting trashed files inside the vault ZIP.
- Attempting to run `@react-native-google-signin/google-signin` in Expo Go (requires a native dev build).

## Constraints

- **Package name:** `com.mathinraj.undrive` (initial version `0.4.0`, `versionCode: 1`, matching web's current `0.4.0`).
- **Google OAuth:** Requires an **Android OAuth 2.0 Client ID** in the **same Google Cloud project** as the web app, matched by `com.mathinraj.undrive` and the debug/release signing keystore SHA-1. (Without it, sign-in fails with `DEVELOPER_ERROR` code 10, and a separate project would isolate `appDataFolder`.)
- **Expo SDK:** Mirror `SmartSpend-2.0/mobile` (`expo: ~58.0.25`, `react: 19.3.0`, `react-native: 0.88.1`, `expo-router: ~58.0.31`, `typedRoutes: true`, `reactCompiler: true`, `typescript: ~6.0.3`).
- **Permissions:** Block `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE`, and `WRITE_EXTERNAL_STORAGE`. File picking and saving use SAF / system pickers; biometric prompt uses `expo-local-authentication`.
- **Android Auto Backup:** Disabled (`android:allowBackup="false"` and `expo-secure-store` `configureAndroidBackup: false`) so cached vault previews and device-only settings never leave the device.
- **No unnecessary native libraries:** Only add packages imported by the app. Use `fflate` (already proven in SmartSpend) instead of `jszip`.
- **Emulator environment:** `adb` was not on the default `PATH` or at `%LOCALAPPDATA%\Android\Sdk\platform-tools\adb.exe` during initial discovery; Phase 1 locates the Android SDK path before building.

## Approaches Considered

1. **WebView wrapper around `undrive-app.vercel.app`** — Fastest to build, but poor mobile UX, unreliable file upload/download/SAF handling, no native Google Sign-In or biometrics, weak PIN storage in `localStorage`, and does not match `SmartSpend-2.0/mobile`. Rejected.
2. **Expo (React Native) in `mobile/` mirroring `SmartSpend-2.0/mobile`** *(Selected)* — Reuses the user's existing Expo SDK 58 conventions (`expo-router`, `NativeTabs`, `expo/fetch`, `@react-native-google-signin/google-signin`, `expo-secure-store`, `expo-local-authentication`, `fflate`, `node:test`, R8/signing config plugins), shares Google Drive `appDataFolder` natively with zero backend, and compiles cleanly to a small release APK.
3. **Native Kotlin / Jetpack Compose** — Best raw Android polish, but discards all patterns from `SmartSpend-2.0/mobile`, duplicates maintenance skills, and requires substantially more boilerplate for parity. Rejected.

## Decisions Made

- **State & storage:** No SQLite. Use Zustand (`useVaultStore`) for live vault state (files, folders, uploads, trash, quota, filters), `expo-secure-store` for salted SHA-256 PIN hash, and a small JSON file in `Paths.document` for preferences (`theme`, `viewMode`, `autoLockMinutes`, `lockEnabled`, `lockBiometric`, `downloadFolderUri`).
- **Web Drive compatibility:**
  - Registry file: `.undrive-folders.json` in `appDataFolder`. Read both `{ folders }` (web) and optional `{ folders, trashedFolders }` (Android enhancement — web ignores unknown keys).
  - File `appProperties`: always merge existing keys when moving, trashing, or restoring (`folder`, `trashed`, `trashedAt`, `originalFolder`).
  - Uploads: multipart (`< 5 MB`) and chunked resumable (`>= 5 MB`, 5 MB chunks) with progress callback and up to 3 retries with exponential backoff.
  - Copy folder: clearly label current web-compatible behavior ("Copy folder structure") so users are not surprised files are not duplicated.
- **Navigation & screens:**
  - Protected auth route (`Stack.Protected`): Sign-in screen when signed out; `LockGate` overlay when signed in + locked.
  - `NativeTabs`: **Vault** (`index`) and **Trash** (`trash`, with badge count).
  - Stack screens / modals: **File Detail & Preview** (`file/[id]`), **Folder Picker** (`move` modal), **Settings** (`settings`), **PIN Setup / Change / Remove** (`pin-setup`, `lock-verify` modals), **Feedback** (`feedback` modal reusing EmailJS + Mailr endpoints from `src/lib/emailjs.ts`).
- **Branding & theme:** Export icon PNGs (`icon.png`, adaptive foreground/background/monochrome, splash blank/mark) from `public/logo.svg` (`#2563EB` → `#0F1D4A`). Dark base `#0b0d12` (from `src/app/manifest.ts`), light base `#F8FAFC`, primary `#2563EB`. Supports `light`, `dark`, and `system` (default `system`).
- **Security:** 4–6 digit PIN hashed with random 16-byte salt + SHA-256 via `expo-crypto`, stored only in `expo-secure-store`. Optional biometric unlock via `expo-local-authentication`. Wrap every external system UI call (Google Sign-In, document/image picker, SAF folder picker, share sheet, biometric prompt, external intent) in `withLockSuppressed`.

## Left to the Builder

- Exact spacing/typography micro-tweaks within Undrive's design tokens.
- Exact PDF preview rendering strategy if Android WebView requires a base64 PDF.js bundle vs. external `IntentLauncher` fallback (see Phase 4).
- Exact local emulator SDK discovery path on this Windows host.
- Whether to include subtle splash/launch animation (keep startup fast and non-blocking).
