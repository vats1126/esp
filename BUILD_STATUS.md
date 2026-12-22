# BUILD_STATUS

## Checkpoint 1 — Editorial Grid UI & Activity Planner
- **Commit message:** `feat(ui): build accessible editorial grid and activity planner`
- **Status:** Complete
- **Date:** 2026-12-22

### Checks run
- `npm run typecheck` — passed (0 errors)
- `npm run lint` — passed (0 errors, 0 warnings)
- `npm run build` — passed (`dist/assets/index-*.js` 286.91 kB / 86.87 kB gzip, CSS 17.70 kB / 3.90 kB gzip, bundled Playfair Display 900 + Noto Serif Kannada 400/700)
- Browser QA (`http://localhost:4173`, `vite preview`):
  - Initial Cricket view at 1440×900: single `h1` (`Should I play cricket?`), red kicker (`Sample data · Mysuru / Today · 10:00 am–12:00 pm IST`), serif verdict (`Move the match to another window.`), UV 9 reason, better window (`Today, 4:00 pm–6:00 pm IST — lower UV (9 → 2)`), right rail readings all populated (`Clear`, `5%`, `9`, `45`, `11 µg/m³`, `28°C`, `50%`, `10 km/h`, `Full daylight`).
  - `Why?` disclosure expanded cleanly showing `WHO UV GUIDANCE`, worst reading `9`, threshold `≥ 8`, and methodology notes.
  - All 6 activities tested (`Jogging`, `Cricket`, `Cycling`, `Dry clothes`, `Wash car`, `Umbrella`) with `aria-pressed` active marker. `Dry clothes` showed `Go ahead` while surfacing the separate outdoor UV 9 warning.
  - Better-window jump (`4:00 pm`) updated verdict to `Good window for a match.` (`Go ahead`) and enabled `Reset to Now`, which restored `10:00 am–12:00 pm IST`.
  - City panel opened cleanly and returned focus to the trigger button on close. Compare panel rendered cleanly.
  - Responsive layout checked at 1440×900, 1024×768, 769×900 (8/4 split), 768×900 (stacked with horizontal top rule above rail), 390×844 (2-col activities), and 320×700 (1-col activities). Zero horizontal page overflow, zero clipped words, zero console errors.

### Issue caught & fixed during Checkpoint 1 QA
- `floorToHourMs` originally floored timestamps to UTC top-of-hour (`:00Z`) instead of local timezone top-of-hour (`:30Z` for IST `UTC+05:30`), which caused window lookups against IST-aligned hourly points to miss. Updated `floorToHourMs` to floor using `Intl.DateTimeFormat` parts in the explicit location timezone and threaded `timeZone` through `getTouchedHourStarts`, `getPrecipitationProbabilityTimestamps`, `decisionEngine.ts`, `alternatives.ts`, `HourlyStrip.tsx`, and `App.tsx`.
- Minor rail wrapping polish at `769px`: enabled wrapping and `overflow-wrap: anywhere` inside `.metric-row` so `Daylight / Full daylight` wraps cleanly without crowding borders.

### Pending for Checkpoint 2 & 3
- **Live provider probe observations (pre-Checkpoint 2):**
  - Open-Meteo Geocoding (`name=Mysuru`): HTTP 200. Note: `name=Mysore` returns `Mysore Airport` instead of `Mysuru` city — Checkpoint 2 will alias `Mysore` -> `Mysuru`.
  - Open-Meteo Air Quality (`latitude=12.2958&longitude=76.6394`): HTTP 200, `hourly_units.pm2_5` uses Greek mu `μg/m³`.
  - Open-Meteo Weather (`api.open-meteo.com/v1/forecast`): returned HTTP 429 (`Daily API request limit exceeded. Please try again tomorrow.`) from this shared egress IP — Checkpoint 2 must handle HTTP 429 gracefully per provider while keeping independent providers usable.
- Checkpoint 2: live Open-Meteo adapters (geocoding, weather, air quality), AbortController, debounce, 20-min coarse-coord cache, opt-in coarse GPS, city search & two-city comparison, error/retry/stale reference states, and full deterministic Vitest test suite.
- Checkpoint 3: complete Kannada dictionary, interactive "Try a scenario" simulation mode, copy/share advisory, production-only app-shell service worker, final README & viva guide, clean `npm ci` + final QA.
