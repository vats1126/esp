# BUILD_STATUS

## Checkpoint 2 — Public Forecast Integration & Explainable Decisions
- **Commit message:** `feat(forecast): connect public forecasts and explain activity decisions`
- **Status:** Complete
- **Date:** 2026-12-22

### Checks run
- `npm test` — passed (**4 test files, 26 tests passed**):
  - `time.test.ts` (4): IST `+05:30` alignment, UTC/`America/Los_Angeles`, partial hour end-of-interval timestamps, midnight boundary formatting.
  - `decisionEngine.test.ts` (12): US AQI single-round & AirNow bands, WHO UV bands, heat/wind planning thresholds, peak vs summed rain chance, outdoor/laundry/umbrella rain cutoffs, wet WMO codes with low probability, laundry humidity + separate outdoor warning overlays, 3-hour laundry downpour ONLY in hour 3, 2-hour cricket storm ONLY in hour 2 (WMO 95/96/97/99 overriding all activities including umbrella), unlit-ground daylight rule for cricket, windy rain-jacket guidance, missing air-API independence & storm retention.
  - `alternatives.test.ts` (5): Mysuru 10 am cricket UV 9 → 4–6 pm UV 2, null when no better window, ranking by severity/caution/earliest, umbrella never delays trips, fair city comparison with no invented winner on ties or missing data.
  - `openMeteo.test.ts` (5): `URLSearchParams` URLs, `Mysore` → `Mysuru` alias, timestamp-based provider joins with mismatched/shuffled indices, unit validation (including Greek mu `μg/m³` and micro sign `µg/m³`), HTTP 429 rate-limit handling, 20-minute coarse-coordinate cache & stale fallback.
- `npm run typecheck` — passed (0 errors)
- `npm run lint` — passed (0 errors, 0 warnings)
- `npm run build` — passed (`dist/assets/index-*.js` 308.93 kB / 93.11 kB gzip, CSS 17.70 kB / 3.90 kB gzip)
- Live browser verification (`http://localhost:4173`):
  - **Open-Meteo Air Quality (`air-quality-api.open-meteo.com`):** HTTP 200 live — populated real Mysuru night readings (`UV: 0`, `US AQI est.: 99`, `PM2.5: 36.9 µg/m³`) and evaluated midday UV slots (`10 am`–`12 pm`) independently.
  - **Open-Meteo Geocoding (`geocoding-api.open-meteo.com`):** HTTP 200 live — typing `Mysore` returned `Mysuru, Karnataka, India 12.30, 76.64`.
  - **Open-Meteo Weather (`api.open-meteo.com`):** HTTP 429 (`Daily API request limit exceeded. Please try again tomorrow.`) from shared egress IP. Handled honestly with `[role="alert"]`, `Retry forecast`, `Try Mysuru sample data`, and independent AQ readings kept intact. Sample data was never silently substituted.
  - `Try Mysuru sample data` and `Return to live forecast` toggled cleanly.
  - `Compare cities` panel rendered cleanly with search input and two-column layout; no JS console errors.
  - 390×844 mobile alert view wrapped cleanly with zero horizontal overflow.

### Remaining limits / pending for Checkpoint 3
- Complete natural Kannada dictionary (`src/i18n/kn.ts`), language toggle in Masthead, and persistence.
- Interactive "Try a scenario" simulation mode (fixed Mysuru 10 am IST fixture with accessible sliders/storm toggle, persistent `Simulation` label, `Exit` action, full 60-second demo sequence, restoring prior selections on exit).
- Accessible copy/share advisory action (no coordinates or PII; marked as simulated or disabled in simulation).
- Production-only app-shell service worker (`public/sw.js`, excluding provider API responses) + offline reload verification.
- Comprehensive `README.md` (Windows commands, tested Node version, data-flow diagram, activity matrix, threshold assumptions, API limits, privacy, attribution, known limitations, static host setup, 1-minute demo script, 5 viva Q&As, assignment mapping table).
- Clean install (`npm ci`), full accessibility/bilingual/offline QA, and Checkpoint 3 push.
- Weather API rate limit (HTTP 429) on the shared cloud VM egress IP prevents live weather-field QA in this environment; weather parsing and error paths are verified via unit tests and live 429 handling is verified in the browser.

---

## Checkpoint 1 — Editorial Grid UI & Activity Planner
- **Commit:** `8da3509f6159c4bc0abaf4606bb26d52d533f825` (`feat(ui): build accessible editorial grid and activity planner`)
- **Status:** Complete and pushed to `origin/main` (verified SHA match).
