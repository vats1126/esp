# Should I? — Editorial Grid Edition

A bilingual (English / ಕನ್ನಡ), zero-backend public advisory planner that turns open environmental forecasts into plain-language daily decisions for Indian cities. Defaults to **Mysuru, Karnataka** and displays times in **IST (`Asia/Kolkata`)**.

No accounts, API keys, AI services, backend servers, databases, or paid dependencies are required.

---

## Tested Environment

- **Node.js:** `v22.23.5` (LTS-compatible, Node 20+ recommended)
- **npm:** `12.2.2`
- **Stack:** React 19, TypeScript 5.8, Vite 6, Lucide Icons, Vitest 3, ESLint 9, Vanilla CSS (Editorial Grid tokens)
- **Bundled Fonts:** `@fontsource/playfair-display` (`latin-900`) and `@fontsource/noto-serif-kannada` (`kannada-400`, `kannada-700`)

---

## Run, Test, Build & Preview (Windows-Compatible)

All commands run identically in **Windows PowerShell**, **Command Prompt (`cmd.exe`)**, macOS, and Linux:

```powershell
# Clean install using the committed lockfile
npm ci

# Start local development server
npm run dev

# Run unit tests (Vitest)
npm test

# Type-check with TypeScript
npm run typecheck

# Lint with ESLint
npm run lint

# Build production bundle into dist/
npm run build

# Serve production build locally (includes app-shell service worker)
npm run preview
```

Then open `http://localhost:4173` in a browser.

> **Tip:** To test the offline app-shell cache, load `http://localhost:4173` once while online in `npm run preview`, then turn off network / toggle **Offline** in DevTools and reload. External Open-Meteo API calls are excluded from the service worker cache.

---

## Data Flow

```mermaid
flowchart LR
  User["User selection (City, Activity, Hour, EN/KN)"] --> UI["Editorial Grid UI (React)"]
  UI --> Geo["Open-Meteo Geocoding (GeoNames)"]
  UI --> Cache["20-min Coarse-Coord Cache"]
  Cache --> Wx["Open-Meteo Weather API"]
  Cache --> AQ["Open-Meteo Air Quality / UV (CAMS ~45 km)"]
  Wx --> Join["Timestamp Joiner (unixtime ms)"]
  AQ --> Join
  Sim["Offline Mysuru Simulation Fixture"] --> Engine["Pure Decision Engine"]
  Join --> Engine
  Engine --> Alt["24h Alternative Finder"]
  Engine --> Cmp["Two-City Comparator"]
  Engine --> UI
```

Each endpoint is validated and handled independently: if the Air Quality API fails, **Dry clothes** and **Umbrella** still run cleanly from Weather data; if the Weather API returns HTTP 429 or is offline, known Air Quality / UV warnings remain visible and missing fields are reported honestly rather than silently replaced with sample data.

---

## Activity Matrix (`src/config/activities.ts`)

| Question | Duration | Important Factors | Supports Better Window |
|---|---|---|---|
| Should I go jogging? | 1 hour | Air (US AQI est.), UV, feels-like temperature, rain, wind | Yes |
| Should I play cricket? | 2 hours | Rain, **full daylight (unlit ground)**, heat, UV, air, wind | Yes |
| Should I cycle to college? | 1 hour | Rain, wind, air, heat, UV | Yes |
| Should I dry clothes outside? | 3 hours | Rain, humidity, wind *(serious UV/AQI/heat shown as separate overlay warning)* | Yes |
| Should I wash my car? | 2 hours | Rain, UV, heat, air, wind | Yes |
| Should I carry an umbrella? | 3 hours | Rain, wind, thunderstorms *(never delays a trip)* | No |

---

## Thresholds: Public Reference Bands vs. App Planning Rules (`src/config/thresholds.ts`)

### Public Reference Bands
- **US AQI (AirNow scale, rounded once to nearest integer):**
  - `0–50`: Good
  - `51–100`: Moderate
  - `101–150`: Unhealthy for sensitive groups *(caution for strenuous outdoor activity)*
  - `151–200`: Unhealthy *(suggests postponing sustained outdoor activity)*
  - `201–300`: Very unhealthy
  - `301+`: Hazardous
- **WHO UV Index (cloud-adjusted):**
  - `3–7`: Include sun protection and shade
  - `8+`: Prioritise avoiding midday sun *(suggests postponing sustained outdoor activity)*
  - Values below `3` are not described as risk-free.
- **WMO Weather Codes:**
  - `95, 96, 97, 99`: Thunderstorm forecast — overrides **all six activities**, including Umbrella.
  - Wet codes (`51–57, 61–67, 71–77, 80–86`): Prevent contradictory dry-weather advice even when hourly probability is low.

### Adjustable v1 App Planning Rules (Design Assumptions, NOT Government Mandates)
- **Feels-like temperature:** `≥ 32°C` caution, `≥ 38°C` reschedule
- **Sustained wind:** `≥ 25 km/h` caution (for umbrella: prefer a rain jacket), `≥ 40 km/h` reschedule/avoid
- **Peak hourly rain chance** *(never summed across hours)*:
  - Jogging / Cricket / Cycling / Car wash: `30–59%` caution, `≥ 60%` wait
  - Dry clothes: `20–39%` caution, `≥ 40%` wait
  - Umbrella: `< 20%` probably unnecessary (no wet code), `20–39%` consider one, `≥ 40%` take one
- **Humidity (Dry clothes):** `≥ 80%` slower drying caution
- **Cricket daylight:** requires `is_day === 1` throughout the full 2-hour window (unlit ground assumption)

---

## API Fields & Limits

| Provider | Endpoint | Key Parameters / Fields | Notes & Limits |
|---|---|---|---|
| Geocoding | `https://geocoding-api.open-meteo.com/v1/search` | `name`, `countryCode=IN`, `count=6`, `language=en`, `format=json` | Debounced 350 ms; `AbortController` cancels stale queries. `Mysore` is aliased to `Mysuru` because Open-Meteo returns `Mysore Airport` for `Mysore`. |
| Weather | `https://api.open-meteo.com/v1/forecast` | `temperature_2m`, `apparent_temperature`, `relative_humidity_2m`, `precipitation_probability`, `wind_speed_10m`, `weather_code`, `is_day`, `wind_speed_unit=kmh`, `forecast_days=3`, `timeformat=unixtime` | `precipitation_probability` represents the **preceding hour** ending at its timestamp; engine reads end-of-interval timestamps. Subject to Open-Meteo public daily rate limits (HTTP 429). |
| Air Quality | `https://air-quality-api.open-meteo.com/v1/air-quality` | `us_aqi`, `pm2_5`, `pm10`, `uv_index`, `forecast_days=3`, `timeformat=unixtime` | Regional CAMS model (~45 km grid). Labelled as US AQI estimate and `µg/m³` — **never** Indian NAQI or street-level sensor observations. Handles both Greek mu (`μg/m³`) and micro sign (`µg/m³`). |

---

## Privacy Behaviour

- **No accounts, cookies, analytics, or backend tracking.**
- **Geolocation is opt-in only** (explicit button tap after explaining coordinates go to Open-Meteo). Coordinates are rounded to 2 decimal places (`~1.1 km`) immediately and **exact GPS coordinates are never stored** in `localStorage`, caches, or shared messages.
- **City cache:** 20-minute TTL keyed by coarse coordinates and endpoint (`weather` / `air`).
- **Share summary:** Includes city name, IST time, activity, verdict, reason, data status, and attribution. Never contains coordinates or personal identifiers. Simulation messages are explicitly labelled `SIMULATION`.

---

## Attribution & Licences

- **Weather & Geocoding:** [Open-Meteo](https://open-meteo.com/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))
- **Air Quality & UV:** [Copernicus Atmosphere Monitoring Service (CAMS)](https://open-meteo.com/en/docs/air-quality-api)
- **City Names:** [GeoNames](https://open-meteo.com/en/docs/geocoding-api)
- **Public Reference Scales:** [AirNow US AQI](https://www.airnow.gov/aqi/aqi-basics/), [WHO UV Index Guidance](https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index)
- **Official India Weather Warnings:** [India Meteorological Department (IMD)](https://mausam.imd.gov.in/)

This app is **not** affiliated with or endorsed by IMD or any government agency.

---

## Known Limitations

1. **Public Weather API Rate Limits:** Shared IP addresses (including cloud sandboxes) may encounter HTTP 429 from `api.open-meteo.com/v1/forecast`. The app displays an honest retry alert and keeps **Try a scenario** (offline Mysuru simulation) and independent Air Quality readings available.
2. **Regional Model Resolution:** CAMS air-quality and UV grids (~45 km) are unsuitable for street-level conclusions or medical decisions.
3. **Kannada Translation Review:** The Kannada dictionary (`src/i18n/kn.ts`) has full key parity with English (`en.ts`) and uses natural phrasing, but it was drafted with AI assistance and **has not yet been reviewed by a fluent Kannada speaker**.
4. **No Local Station NAQI:** Values are strictly modelled **US AQI estimates**, not Indian NAQI observations.

---

## Optional Static-Host Setup (Not Deployed)

Because the app is a static Vite build with no server secrets, it can be hosted on any static host (e.g., GitHub Pages, Netlify, Cloudflare Pages):

1. Build command: `npm run build`
2. Output directory: `dist`
3. SPA fallback (if using deep paths): rewrite unknown routes to `/index.html`.
4. Ensure HTTPS is enabled so browser geolocation, clipboard copy, and the service worker work properly.

---

## Android APK Packaging & Release (Capacitor 7)

The app is packaged as an installable Android APK (`in.shouldi.planner`, launcher name **Should I?**, version `1.0.0`, `versionCode 1`, minimum **Android 6.0 / API 23**, target **Android 15 / API 35**) with **locally bundled web assets** (`dist/`) — not a remote website wrapper.

> **Important:** Deploying the web app to Vercel alone does **not** update the bundled assets inside an installed Android APK. Bump `versionName` and `versionCode` in [android/app/build.gradle](android/app/build.gradle) and run the Android release workflow to publish a new APK.

### Toolchain Versions (Pinned in CI)
- **Capacitor:** `7.6.11` (`core`, `cli`, `android`) + plugins `@capacitor/app@7.1.2`, `@capacitor/browser@7.0.5`, `@capacitor/geolocation@7.1.8`, `@capacitor/share@7.0.4`, `@capacitor/splash-screen@7.0.5`, `@capacitor/status-bar@7.0.6`
- **Node.js:** `22`
- **JDK:** `21` (Temurin)
- **Gradle / AGP:** Gradle `8.11.1` wrapper, AGP `8.7.2`, Compile/Target SDK `35`, Build Tools `35.0.0`, Min SDK `23`

### One-Time Signing Setup (Windows PowerShell)
Run once on your own laptop to generate a dedicated long-lived PKCS12 release keystore outside the repo (`%USERPROFILE%\.android\should-i-release.p12`) and upload signing secrets to GitHub via `gh` stdin:

```powershell
.\scripts\setup-android-signing.ps1
```

Back up `should-i-release.p12` to an encrypted offline location and save the password separately in a password manager. Never commit keystores, passwords, or `.b64` files.

### Rebuild, Sync & Trigger a Release

```powershell
# Rebuild web bundle and sync assets into android/
npm run android:sync

# Trigger the isolated build -> sign -> publish workflow on GitHub Actions
gh workflow run android-release.yml --repo vats1126/ai- --ref main
```

For each subsequent Android release:
1. Bump `versionName` (e.g. `"1.0.1"`) and strictly increment `versionCode` (e.g. `2`) in `android/app/build.gradle`.
2. Commit and push to `main`.
3. Run `gh workflow run android-release.yml --repo vats1126/ai- --ref main` (or use **Actions → Android Release APK → Run workflow** on GitHub).

### Installing on Android
1. Download `Should-I.apk` from the verified GitHub Release (`android-v1.0.0`). Because this repository is private, download requires signed-in access to `vats1126/ai-`.
2. Open the APK on your Android phone and permit installation from your browser or file manager if prompted.
3. Future releases signed with the same certificate update in place without losing saved preferences.

---

## Assignment Mapping Table

| Requirement | UI Screen / Element | Primary Source Files |
|---|---|---|
| **Location selection & IST** | Masthead city pill, **Choose an Indian city** panel, coarse GPS opt-in | [CitySearchPanel.tsx](src/components/CitySearchPanel.tsx), [openMeteo.ts](src/services/openMeteo.ts), [geolocation.ts](src/services/geolocation.ts), [time.ts](src/engine/time.ts) |
| **Environmental risk indicators** | Cause-first **Conditions** rail, **All readings**, **Plan your day** timeline, **Why this advice?** disclosure | [ConditionsRail.tsx](src/components/ConditionsRail.tsx), [HourlyStrip.tsx](src/components/HourlyStrip.tsx), [WhyDisclosure.tsx](src/components/WhyDisclosure.tsx), [formatters.ts](src/utils/formatters.ts) |
| **Categories & threshold logic** | Public bands (AirNow, WHO, WMO) + adjustable planning rules + pure engine + unit tests | [thresholds.ts](src/config/thresholds.ts), [activities.ts](src/config/activities.ts), [decisionEngine.ts](src/engine/decisionEngine.ts), [alternatives.ts](src/engine/alternatives.ts), [decisionEngine.test.ts](src/__tests__/decisionEngine.test.ts), [v2Regressions.test.tsx](src/__tests__/v2Regressions.test.tsx) |
| **Understandable public advisories** | Horizontal activity strip, status chip & verdict, warm **Choose this time →** panel, focused **Compare** & **Simulator** views, mobile bottom nav, Share summary, Kannada toggle | [ActivityStrip.tsx](src/components/ActivityStrip.tsx), [LeadDecision.tsx](src/components/LeadDecision.tsx), [CompareView.tsx](src/components/CompareView.tsx), [SimulationView.tsx](src/components/SimulationView.tsx), [BottomNav.tsx](src/components/BottomNav.tsx), [ShareModal.tsx](src/components/ShareModal.tsx), [en.ts](src/i18n/en.ts), [kn.ts](src/i18n/kn.ts) |

---

## One-Minute Demo Script (60 Seconds)

1. Click **Try a scenario** in the header and keep **Cricket** selected at **10:00 am IST**. Point out that the 2-hour match is advised to **Postpone** due to **UV 9**, with **Better window: Today, 4:00 pm–6:00 pm IST — lower UV (9 → 2)**. Click **Why?** to show the exact reading (`9`), band (`≥ 8`), and source (`WHO UV guidance`).
2. Keep the exact same forecast and click **Dry clothes**. Explain that dry, low-humidity conditions support drying (**Go ahead**), while the separate **UV 9 outdoor warning** remains visible without altering the fabric-drying verdict.
3. Raise **Rain chance (%)** to **80%** over the first three hours. **Dry clothes** immediately switches to **Wait**. Click **Umbrella** and verify it recommends **Take one.**.
4. Toggle **Thunderstorm forecast (WMO 95)** ON. Confirm the storm warning overrides Umbrella (**Do not rely on an umbrella.**). Switch language to **ಕನ್ನಡ** to show the identical advisory in Kannada, then click **Exit simulation** to restore the previous selections and real forecast/honest status.

---

## Five Viva Questions & Short Answers

1. **Why use `precipitation_probability` timestamped at the END of the hour?**

   In Open-Meteo, each hourly `precipitation_probability` value covers the *preceding* hour. For a 10:00–12:00 window, point-in-time readings use 10:00 and 11:00, while rain probabilities must be read at 11:00 and 12:00 so a downpour in the final hour is never missed.

2. **Why take the maximum hourly rain probability instead of adding them?**

   Probabilities across overlapping or consecutive hours are not mutually exclusive events; three hours at 20% do not equal a 60% chance. Showing the **peak single-hour probability** is statistically honest and clearly labelled.

3. **How do you separate official guidance from app design choices?**

   In `src/config/thresholds.ts` and the **Why?** disclosure, every rule carries a `source` field distinguishing public bands (`AirNow US AQI band`, `WHO UV guidance`, `WMO weather code`) from adjustable v1 assumptions (`App planning rule`).

4. **Why handle Weather and Air Quality APIs independently?**

   They are separate endpoints (`api.open-meteo.com` vs `air-quality-api.open-meteo.com`). If Air Quality fails or times out, activities that do not depend on air/UV (such as **Dry clothes** and **Umbrella**) stay fully usable, while outdoor activities pause confident favourable advice and still retain known weather warnings.

5. **How does the app protect user privacy and work offline?**

   There are no accounts or backend databases. Browser location is opt-in only, rounded to ~1 km (`0.01°`), and never saved to `localStorage` or share text. A production-only service worker caches only the static app shell (never API JSON) so the UI and **Try a scenario** work offline.