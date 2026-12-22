# BUILD_STATUS

## Checkpoint 3 — Kannada, Simulation, Offline App Shell & Release QA
- **Commit message:** `feat(release): finish Kannada, simulation, offline support and QA`
- **Status:** Complete
- **Date:** 2026-12-22

### Checks run
- `npm ci` — clean install from `package-lock.json` passed (268 packages audited in 8s; npm 12 blocked optional `esbuild` postinstall script, Vite bundled cleanly regardless).
- `npm test` — passed (**6 test files, 30 tests passed**):
  - `time.test.ts` (4)
  - `decisionEngine.test.ts` (12)
  - `alternatives.test.ts` (5)
  - `openMeteo.test.ts` (5)
  - `i18n.test.ts` (2): full key-structure parity between English (`en.ts`) and Kannada (`kn.ts`) with non-empty activity labels & questions.
  - `simulation.test.ts` (2): full 4-step Prompt 3 presentation sequence + coordinate-free simulation-marked share summaries.
- `npm run lint` — passed (0 errors, 0 warnings).
- `npm run typecheck` — passed (0 errors).
- `npm run build` — passed (`dist/index.html` 0.79 kB, `dist/assets/index-*.css` 15.17 kB / 3.48 kB gzip, `dist/assets/index-*.js` 351.62 kB / 101.97 kB gzip, trimmed `playfair-display-latin-900` + `noto-serif-kannada-kannada-400/700` fonts, `manifest.webmanifest`, `icon.svg`, `sw.js`).
- PWA / asset headers verified via `curl -sI http://localhost:4173/...`:
  - `/manifest.webmanifest` → HTTP 200 (`application/manifest+json`)
  - `/sw.js` → HTTP 200 (`text/javascript`, explicitly excludes `*.open-meteo.com` responses)
  - `/icon.svg` → HTTP 200 (`image/svg+xml`)
  - `/assets/noto-serif-kannada-kannada-400-normal-*.woff2` → HTTP 200 (`font/woff2`, `-rw-r--r--`)
  - `/assets/playfair-display-latin-900-normal-*.woff2` → HTTP 200 (`font/woff2`, `-rw-r--r--`)
- Final browser QA (`http://localhost:4173`):
  - **60-second presentation sequence passed:**
    1. `Try a scenario` → Cricket at 10:00 am IST → UV 9 `Postpone`, better window `Today, 4:00 pm–6:00 pm IST — lower UV (9 → 2)`, `Why?` shows `WHO UV guidance`, `9`, `≥ 8`.
    2. `Dry clothes` → `Good for drying outside.` (`Go ahead`) while separate `UV 9` outdoor warning remains visible.
    3. Rain chance raised to `80%` → `Dry clothes` switches immediately to `Wait`; `Umbrella` recommends `Take one.`.
    4. `Thunderstorm forecast (WMO 95)` toggled ON → overrides Umbrella (`Do not rely on an umbrella.`).
  - **Share modal:** conspicuously marks simulated messages (`[SIMULATION] SIMULATION (invented sample values, not live weather)`), omits all coordinates/PII, and returns focus cleanly to the `Share` button on close.
  - **Kannada (`ಕನ್ನಡ`):** complete UI localized (masthead, questions, verdicts, storm/UV warnings, `Why?`, simulation panel, activities, readings, footer, and status bar `aria-label` localized in final polish).
  - **Responsive Kannada checks:** 1440×900, 768×900 (stacked), 360×800, and 320×700 — zero horizontal page overflow, zero clipped words/script, zero JS runtime errors.
  - **Exit simulation:** restores previous activity (`Cricket`) and returns cleanly to live/partial forecast (`Live forecast · Mysuru` with live CAMS AQ readings and honest Weather API 429 notice).

### Known limitations / honest notes
- **Open-Meteo Weather API HTTP 429:** `api.open-meteo.com/v1/forecast` returned HTTP 429 (`Daily API request limit exceeded. Please try again tomorrow.`) from this cloud egress IP. Geocoding and Air Quality APIs returned HTTP 200 live. Weather parsing and error paths are verified via unit tests and live 429 handling is verified in the browser.
- **Kannada translation review:** Full dictionary parity is tested, and natural Kannada phrasing was used, but translations were drafted with AI assistance and have **not yet been reviewed by a fluent Kannada speaker**.
- **Offline sandbox font quirk:** `vite preview` serves all bundled Noto Serif Kannada font files with HTTP 200 and `font/woff2` MIME type (confirmed via `curl -sI`), though the remote browser sandbox proxy returned HTTP 403 for those font sub-requests and fell back cleanly to system Kannada fonts.
- **No deployment performed:** Per brief instructions, the site was not deployed to any external host.

---

## Checkpoint 2 — Public Forecast Integration & Explainable Decisions
- **Commit:** `5ae193325505286a9da81f4288091530e4f358c4` (`feat(forecast): connect public forecasts and explain activity decisions`)
- **Status:** Complete and pushed to `origin/main` (verified SHA match).

## Checkpoint 1 — Editorial Grid UI & Activity Planner
- **Commit:** `8da3509f6159c4bc0abaf4606bb26d52d533f825` (`feat(ui): build accessible editorial grid and activity planner`)
- **Status:** Complete and pushed to `origin/main` (verified SHA match).
