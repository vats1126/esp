# BUILD_STATUS

## Android APK Packaging & Release Pipeline (Capacitor 7)
- **Commit message:** `feat(android): package Should I and automate signed APK releases`
- **Status:** Source, native project, tests, signing helper, and release workflow complete — **APK publication awaiting one-time owner signing secrets** (`scripts/setup-android-signing.ps1`).
- **Date:** 2026-12-24

### App Identity & Toolchain
- **Launcher name:** `Should I?`
- **Application ID:** `in.shouldi.planner`
- **First release version:** `android-v1.0.0` (`versionName "1.0.0"`, `versionCode 1`)
- **Supported Android:** `minSdkVersion 23` (Android 6.0+), `compileSdkVersion 35`, `targetSdkVersion 35` (Android 15)
- **Repository visibility:** `PRIVATE` (`vats1126/ai-`, default branch `main`) — visibility left unchanged.
- **Pinned versions:** Capacitor `7.6.11` (`core`, `cli`, `android`), Node `22`, JDK `21`, Gradle `8.11.1`, AGP `8.7.2`, Build Tools `35.0.0`.
- **Plugins:** `@capacitor/app@7.1.2`, `@capacitor/browser@7.0.5`, `@capacitor/geolocation@7.1.8`, `@capacitor/share@7.0.4`, `@capacitor/splash-screen@7.0.5`, `@capacitor/status-bar@7.0.6`.

### Security & Native Integration
- Bundled local `dist/` assets with **no `server.url`**, `androidScheme: 'https'`, `cleartext: false`, `allowMixedContent: false`, `webContentsDebuggingEnabled: false`, `android:usesCleartextTraffic="false"`, `android:allowBackup="false"`.
- Minimal permissions only: `INTERNET`, `ACCESS_NETWORK_STATE`, `ACCESS_COARSE_LOCATION` (foreground approximate on explicit tap only).
- Web service worker registration skipped inside packaged native builds (`src/utils/registerSw.ts`) so stale PWA caches never shadow bundled APK assets.
- Native Android Back hierarchy (dismiss open dialog → return from Compare/Simulator to Today → normal root exit), app resume refresh of expired data/Now hour without discarding selections, native Share sheet with web fallback, external attribution/IMD links opened in system browser, and original white/black/`#DC2626` adaptive + legacy launcher icons and splash drawables.
- Isolated 3-job GitHub Actions workflow (`.github/workflows/android-release.yml`): `build` (no secrets) → `sign` (`android-release` environment, `zipalign` before `apksigner`, signer SHA-256 verification, `aapt2` metadata/permission checks, `Should-I.apk.sha256`, temp keystore cleanup) → `publish` (draft-first stable GitHub Release with `contents: write`).

### Checks Run
- `npm test` — passed (**8 test files, 39 tests passed**), including 3 new native guard tests (`src/__tests__/native.test.ts`).
- `npm run typecheck` — passed (`0` errors).
- `npm run lint` — passed (`0` errors, `0` warnings).
- `npm run android:sync` (`vite build` + `cap sync android`) — passed; all 6 plugins synced and generated `capacitor.config.json` verified free of `server.url` and secrets.
- Secret scan on `dist/` — clean (zero tokens/passwords/private keys).
- Local `./android/gradlew -p android :app:assembleRelease :app:lintRelease --no-daemon` — Gradle 8.11.1 started cleanly, then failed downloading Maven artifacts with `HTTP 429 Too Many Requests` from `repo.maven.apache.org` (shared cloud VM IP rate limit). Compilation runs cleanly on GitHub Actions Linux runners after push.

### Remaining Blocker for Signed APK Publication
- **APK not published yet** because `vats1126/ai-` has zero Android signing secrets configured, and this non-interactive remote environment cannot securely prompt a hidden password or hand you an encrypted local backup of a newly generated release keystore.
- **Smallest remaining action:** run `.\scripts\setup-android-signing.ps1` once on your Windows laptop, then notify me (or run `gh workflow run android-release.yml --repo vats1126/ai- --ref main`) so the signed `Should-I.apk` can be built, verified, and published to GitHub Releases.

---

## Earlier V2 & V1 History
- V2 Redesign: `74637404d0096ed16be82a078d589f42e747c6f7` (`feat(ui): redesign Should I planner and clarify forecast states`)
- V1 Checkpoint 3: `3131d0fb95dec92711b484b50305e8f0c6354934` (`feat(release): finish Kannada, simulation, offline support and QA`)
- V1 Checkpoint 2: `5ae193325505286a9da81f4288091530e4f358c4` (`feat(forecast): connect public forecasts and explain activity decisions`)
- V1 Checkpoint 1: `8da3509f6159c4bc0abaf4606bb26d52d533f825` (`feat(ui): build accessible editorial grid and activity planner`)
