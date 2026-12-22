# Should I? — Editorial Grid edition

## Three messages to send in Antigravity

Place this file at the root of the Should I? project. Open that project in Antigravity and send the messages below separately, in order. Use the same workspace and Git branch for all three. If the project already has a GitHub origin, use it. Otherwise specify the intended GitHub repository URL in your first message. For a new project, an empty repository is easiest. Keep credentials in your local Git credential manager.

1. Read Should_I_Antigravity.md. Apply the shared design and GitHub instructions. Execute Prompt 1 only, including the editorial layout and responsive checks. Commit, push and verify checkpoint 1. Return the preview address and verified commit link.
2. Reread Should_I_Antigravity.md and BUILD_STATUS.md. Execute Prompt 2, preserving the editorial interface. Test the data and decisions, then commit, push and verify checkpoint 2 on the same branch. Return the verified commit link.
3. Reread Should_I_Antigravity.md and BUILD_STATUS.md. Execute Prompt 3, resolve outstanding issues, finish the accessibility and release checks, then commit, push and verify checkpoint 3. Return the verified commit link, run instructions and viva demo.

## GitHub workflow for all three prompts

Treat each completed prompt as one reviewable GitHub update. Follow this section even if the agent starts a new session. Permissions cover the project changes and their push to the intended repository only. No publishing the website or changing repository visibility.

1. Before editing, inspect the workspace, repository root, working tree, staged changes, active branch, upstream and origin. Never print tokens or full credential-bearing URLs. Use the configured GitHub remote if it belongs to this project. If there is no origin and the user supplied a destination, verify it before adding it. Never guess the owner, replace an unrelated remote or initialise Git inside a different project. In a fresh isolated folder, initialise Git if needed. For an existing remote with history, work from that history and preserve local changes.
2. Use the same project branch for all three updates. Respect branch rules. For a new empty repository use main. If a protected branch requires a feature branch, use feature/should-i-editorial for all checkpoints and report the branch. Do not push unrelated local commits or changes. Check for upstream changes and avoid destructive syncs, force pushes, rebases of published commits, resets and bypassing hooks.
3. At the end of the stage, run its checks, correct defects, and record the stage, checks, outcome and remaining limits in BUILD_STATUS.md. Include the lockfile and appropriate .gitignore. Keep secrets, .env files, credentials, personal files, exact GPS data, node_modules, coverage, dist and local caches out of commits. Review the diff and stage only intended project paths. Inspect the staged diff and run git diff --cached --check. Preserve other work already staged. Use path-scoped commits if needed.
4. Create one commit with the stage message below. Push it to the verified origin and the selected branch using git push -u origin HEAD:refs/heads/BRANCH, substituting the verified branch name. Check git rev-parse HEAD against git ls-remote --heads origin refs/heads/BRANCH. Only report GitHub updated when both full commit IDs match. Return the branch, short hash and clickable https://github.com/OWNER/REPO/commit/FULL_SHA link using the verified destination. Do not create empty commits or duplicate an already verified checkpoint on retries.
5. When a remote is missing, sign-in is unavailable, a check cannot run, or a push fails, finish every independent local task. Preserve a local commit when appropriate. State what was verified, what is pending and the exact next action. Ask for the repository URL only if needed and never request a token in chat. If a required local build or test fails, fix it before marking the checkpoint complete. Retry a pending push in order when the blocker clears. Never report an unverified push as successful.

| Stage | Commit message |
|---|---|
| 1 | feat(ui): build accessible editorial grid and activity planner |
| 2 | feat(forecast): connect public forecasts and explain activity decisions |
| 3 | feat(release): finish Kannada, simulation, offline support and QA |

## Shared brief for all three prompts

Act as the engineer and product designer responsible for this project. Implement directly in the current workspace. A plan alone is insufficient. Inspect existing files, preserve unrelated changes and reuse the package manager and working configuration. If the folder contains only this brief, initialise the app alongside it. Never delete the brief. Use existing GitHub authentication for source updates. The app itself must require no account.

The college assignment asks for a simple interface that converts environmental risk information into understandable public advisories. It needs a location, risk indicators, categories or thresholds, and advisory messages. Write for someone deciding what to do today. Each result should answer the question in one line, explain the main reason with a reading and time, then suggest a practical action. Offer a better time when the forecast supports one.

Build a mobile-first React, TypeScript and Vite app using ordinary CSS or an already configured Tailwind setup, Lucide icons and lightweight local assets. Use only anonymous public data endpoints. No AI services, tokens, backend, database, accounts or paid dependencies. Target a modest Windows laptop and Android phone. Keep advisory rules in pure functions, data retrieval in adapters, UI strings in dictionaries and the UI independent of the data source. Use one canonical set of units and stable IDs for activities and reasons. Keep app code out of a single giant component.

Focus on India, default to Mysuru, Karnataka (12.2958, 76.6394), and show IST. Use six activities for v1. Make it easy to extend this list in one configuration file.

| Question | Forecast duration | Important factors |
|---|---|---|
| Should I go jogging? | 1 hour | Air, UV, feels-like temperature, rain, wind |
| Should I play cricket? | 2 hours | Rain, daylight, heat, UV, air, wind |
| Should I cycle to college? | 1 hour | Rain, wind, air, heat, UV |
| Should I dry clothes outside? | 3 hours | Rain, humidity, wind |
| Should I wash my car? | 2 hours | Rain, UV, heat and outdoor exposure |
| Should I carry an umbrella? | 3 hours | Rain, wind and thunderstorms |

Use a concise verdict tailored to each question. Do not promise safety, diagnose health conditions, imply government endorsement or use a made-up health score. Separate the forecast, the app's planning preferences and any official guidance. For every stage run available checks, fix issues, then report commands run, what works, what remains unverified and how to open the result.

## Editorial Grid design contract for every stage

This is a short-form forecast tool. Borrow the hierarchy of a magazine front page while keeping changing answers immediate and easy to scan. Apply the layout to the existing components, handlers, information and states. Preserve city selection, all six activities, time selection, explanations, comparison, language settings, simulator, feedback states and offline behaviour wherever already implemented. Use the functional content specified in this brief for a fresh build. Do not add new copy, placeholder data, invented readings, stock photos, illustrations, advertisements, issue numbers or news sections for styling. Keep any existing meaningful media and its behaviour. If no artwork exists, use typography and whitespace alone.

### Compose the front page

- **Masthead.** Use the existing Should I? wordmark on the left and location and existing utility controls on the right. Allow wrapping without overlap. Use a crisp two-pixel black rule above the main grid. No decorative ribbon or large blank hero.
- **Lead, eight columns.** Use the selected activity question as the single h1. Set the existing data status or period above it in small red kicker type. Place the verdict, concise reason, alternative slot when available and Why? disclosure directly below. Present the verdict once, as strong serif type. Never format it as a quotation. Show the current result immediately when inputs change. Put the hourly strip below it with a clear selected marker and an accessible reset. Avoid burying the answer under the full list of metrics.
- **Right rail, four columns.** Separate it with a hairline rule. Arrange the six existing activity choices as compact labelled controls divided by thin rules. Use a persistent marker and aria-pressed for the active item. Keep readings and units aligned in short rows, with tabular figures. Never use CSS newspaper columns to lay out controls or numbers. Let expanded comparisons and simulator controls occupy full-width rows if needed.
- **Small screens.** At 768 px and below stack the lead and rail, remove the vertical rule and left padding, and put a horizontal rule above the rail. Keep the question, answer and activity switcher close together. Allow a two-column activity selector when labels fit, otherwise stack. Keep DOM, reading and keyboard order aligned. Horizontal scrolling belongs inside the time strip alone. Check long English and Kannada labels at 320 px.
- **Editorial restraint.** The present interface contains no long-form article. Omit drop caps, pull quotes and multi-column prose. Never manufacture an article to justify them. If a real existing article body is present in the user's workspace, restrict those treatments to that body, using only genuine existing quoted text. No drop caps on short descriptions, advisories or Kannada text.
- **Typography and palette.** Use Playfair Display in weight 900 when available, with Georgia and Times fallbacks. Keep controls, units and supporting text in system sans. Use a Kannada-capable system or bundled font, looser line height, normal tracking and no forced uppercase for Kannada. Use white paper, black ink, red accents and muted grey. Avoid translucent layers, low-contrast text over artwork, heavy shadows and rounded dashboard tiles.

### CSS to apply or map directly onto the matching components

Use short class selectors. Scope the grid if a utility class with the same name already exists. Preserve these design tokens, proportions, responsive breakpoint and motion behaviour.

```css
:root {
  --ink: #000000;
  --paper: #FFFFFF;
  --accent: #DC2626;
  --muted: #6B7280;
  --secondary-text: #4B5563;
  --display: "Playfair Display", Georgia, "Times New Roman", serif;
}
*, *::before, *::after { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--paper);
  color: var(--ink);
  font: 1rem/1.5 system-ui, "Helvetica Neue", Arial, sans-serif;
}
.page { max-width: 76rem; margin-inline: auto; padding: clamp(1rem, 4vw, 3rem); }
.grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 2rem;
  border-top: 2px solid var(--ink);
  padding-top: 2rem;
  align-items: start;
}
.grid > * { min-width: 0; }
.grid > .feature { grid-column: span 8; }
.grid > aside {
  grid-column: span 4;
  border-left: 1px solid var(--ink);
  padding-left: 2rem;
}
.full-width { grid-column: 1 / -1; }
.kicker { color: var(--accent); font-size: .875rem; font-weight: 700; text-transform: uppercase; }
h1, h2 {
  font-family: var(--display);
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -.02em;
  text-wrap: balance;
  overflow-wrap: anywhere;
  margin-block: .25em .4em;
}
h1 { font-size: clamp(2.2rem, 5.4vw, 4.8rem); }
h2 { font-size: clamp(1.5rem, 3vw, 2.5rem); }
:lang(kn) { letter-spacing: normal; text-transform: none; }
:is(h1,h2,.kicker):lang(kn) {
  font-family: "Noto Serif Kannada", "Nirmala UI", system-ui, sans-serif;
  line-height: 1.45;
  letter-spacing: normal;
  text-transform: none;
}
.reading { font-variant-numeric: tabular-nums; }
.secondary { color: var(--secondary-text); }
.rule-row { border-block-start: 1px solid var(--muted); padding-block: .625rem; }
.activity { background: var(--paper); color: var(--ink); text-align: start; }
.activity[aria-pressed="true"] {
  font-weight: 700;
  box-shadow: inset 4px 0 var(--accent);
  text-decoration: underline;
  text-underline-offset: .2em;
}
button, input, select { font: inherit; }
button, .tap-target { min-height: 44px; min-width: 44px; }
a { color: var(--ink); text-underline-offset: .2em; }
:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}
.on-dark:focus-visible, .on-accent:focus-visible {
  outline-color: var(--paper);
  box-shadow: 0 0 0 7px var(--ink);
}
@media (max-width: 768px) {
  .grid { gap: 1.25rem; padding-top: 1.25rem; }
  .grid > .feature, .grid > aside { grid-column: 1 / -1; }
  .grid > aside {
    border-left: 0;
    padding-left: 0;
    border-top: 1px solid var(--ink);
    padding-top: 1rem;
  }
  .article-body { column-count: 1; }
}
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
  @supports (animation-timeline: view()) {
    .reveal {
      animation: rise linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 40%;
    }
  }
}
@keyframes rise {
  from { opacity: 0; transform: translateY(1.5rem); }
  to { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .reveal { animation: none; transform: none; opacity: 1; }
}
```

Apply .reveal only to below-the-fold section headings. Keep primary questions, verdicts, warnings and interactive controls visible without animation. Honour reduced motion in JS scrolling and any existing transitions as well.

### Accessibility acceptance criteria

Check WCAG AA contrast on actual rendered colours, including hover, focus, disabled context, active states and both languages. Target at least 4.5:1 for normal text, 3:1 for large type and 3:1 for essential controls and state indicators. Use the darker secondary text token where necessary. Avoid red text on grey or black, opacity-reduced labels and colour-only warnings. Keep native keyboard behaviour, visible unclipped focus, semantic buttons, associated form labels, correct page language and accessible names for all icon-only controls using localised aria-label values. Hide redundant icons from screen readers. Use aria-expanded on disclosures and a brief polite live region for changed verdicts. Avoid announcing the whole timeline on every interaction. Return focus when sheets close.

## Prompt 1 — Build the editorial interface

Implement the shared design contract now. If an interface exists, refactor the presentation in place and keep its data, routes, control states, event handlers and behaviour. If starting from the brief, build only the defined functionality. Open directly to the activity planner. Do not add a landing page.

### Interaction and layout

- Use the existing header, location control and settings. Keep data-source status visible. Preserve language switching when present. Otherwise complete it in Prompt 3.
- Default to cricket for a fresh installation. The six activity buttons update the question, duration, verdict and reason in place. Preserve any saved selection. Derive every verdict and alternative from the same source as its explanation.
- Keep the hourly strip tappable, including Now, upcoming hours, local date boundaries, keyboard-accessible labels and an explicit selected time. Re-evaluate on change. Expose relevant readings and units through the existing disclosure.
- Keep the city search, clear return path and same-time comparison. Stack comparisons on narrow screens.
- Use existing data and fixtures. For a fresh project the only demo values allowed are the Mysuru simulation specified in Prompt 3, clearly labelled as sample data. Never invent another city forecast. If a second dataset, map, image or reading is absent, omit it until the real provider is connected. Where a working live integration exists, retain it. No inert controls or fake live status.

### Checkpoint 1

Run type checks, production build and existing lint checks. Test all six activities, time selection, explanation, keyboard use and the available city controls. Inspect 320, 390, 768, 769, 1024 and 1440 px views where browser access exists. Check the 8/4 split, stacked layout, rule placement, contrast, reduced motion and focus. Verify no added editorial filler, horizontal page overflow or clipped words. Record the results and any pending provider checks in BUILD_STATUS.md. Complete GitHub checkpoint 1 before stopping.

## Prompt 2 — Connect the forecast and implement explainable decisions

Continue in place. Read BUILD_STATUS.md. Preserve the design and replace fixture verdicts with a shared decision engine. Keep sample data behind an explicit demo action. Reuse the same engine for live forecasts, demo, timeline, compare and later simulation.

### Data contract

Use URLSearchParams, fetch and AbortController. Test the actual requests with Mysuru. Start from these public endpoints and the official documentation listed below.

- City search — https://geocoding-api.open-meteo.com/v1/search with name, countryCode=IN, count=6, language=en and format=json. Debounce around 350 ms and handle zero results, ambiguous names and stale responses. Support both Mysore and Mysuru. Keep the default available if search fails.
- Weather — https://api.open-meteo.com/v1/forecast with hourly=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,wind_speed_10m,weather_code,is_day and wind_speed_unit=kmh.
- Air quality — https://air-quality-api.open-meteo.com/v1/air-quality with hourly=us_aqi,pm2_5,pm10,uv_index. Use cloud-adjusted UV. Label US AQI as an estimate. Label particle concentrations in µg/m³. These are regional model estimates. The global CAMS grid is roughly 45 km, unsuitable for street-level conclusions. Never label values as Indian NAQI or local station observations.
- For both forecast requests pass latitude, longitude, forecast_days=3, timezone=Asia/Kolkata, timeformat=unixtime. Format seconds as milliseconds in Intl.DateTimeFormat with the explicit location timezone. Join each endpoint's arrays to its own timestamps, then join providers by timestamp. Do not assume matching indices. Validate response shape and units. Preserve nulls as unknown. Handle each provider independently.
- For Now, describe the current forecast hour and actual period assessed. Evaluate every hourly interval touched by the activity, including the last partial hour. Use the probability timestamped at the END of each interval because it covers the preceding hour. Use the corresponding point-in-time readings for other fields. Test this detail across midnight and on a device set to a different timezone.
- Browser location requires an explicit tap and a short explanation that coordinates go to the forecast provider. Use a limited-precision coordinate pair, handle denial/timeouts and keep manual search usable. Label it “Current location” unless a city is known. Use Asia/Kolkata for Indian cities. When using GPS outside India, use the resolved local timezone or ask the user to select an Indian city manually. Do not store exact GPS coordinates. 
- Show forecast period, local time and last fetch time separately. Cache by city or coarse coordinates and endpoint for 20 minutes. Reuse fresh data. Abort superseded requests. Handle 429, timeout, invalid response, network loss and missing provider. Show an explicit retry action. Stale data may appear as a timestamped reference, never as current advice. Never silently substitute fixtures.

### Decision engine

Return a structured verdict, relevant measurements, reason IDs, affected interval, practical action, missing fields, and optional alternative. Keep numbers separate from translated text. In “Why?” show the actual value, category or cutoff, what triggered the advice, and the source or “App planning rule”. Use the worst relevant hour in the chosen interval. Display the peak hourly chance of rain as such. Never add probabilities or describe the maximum as the probability for the entire period.

Use these public reference categories.

- Round US AQI to an integer once. Use AirNow's 0–50 Good, 51–100 Moderate, 101–150 Unhealthy for sensitive groups, 151–200 Unhealthy, 201–300 Very unhealthy and 301+ Hazardous. Apply those bands only to US AQI. Never infer a diagnosis from the value.
- Use WHO UV action guidance. At UV 3 and above include sun protection and shade. At 8 and above prioritise avoiding midday sun. Do not call all lower values risk-free.
- For weather codes 95, 96, 97 and 99 treat the interval as a forecast thunderstorm. Prioritise postponing outdoor plans and checking local official alerts. Never tell someone an umbrella makes those conditions suitable.

Use the following version-one planning preferences, explicitly identified in the app as adjustable design assumptions, not public standards. Keep them together in one configuration module.

1. Evaluate known high-priority warnings first. A thunderstorm overrides all six activities. For activities involving sustained outdoor exposure, US AQI 151+ or UV 8+ suggests postponing. At US AQI 101–150 show the sensitive-group label and suggest a lower-exposure time for strenuous exercise. At UV 3–7 include a precaution. Apply these exposure rules to jogging, cricket, cycling and washing a car. Clothes drying and umbrella decisions focus on their own inputs. Surface any separate serious known outdoor warning without treating it as a factor in whether fabric dries.
2. For sustained outdoor activities, feels-like temperature of 32°C or more triggers a comfort caution and 38°C or more suggests rescheduling. Sustained wind of 25 km/h or more triggers caution and 40 km/h or more suggests rescheduling. For cricket require daylight throughout the interval. Explain the assumption of an unlit ground.
3. For jogging, cycling, cricket or car washing, peak hourly rain chance 30–59% triggers caution and 60% or more suggests waiting. For clothes drying use 20% and 40% instead. Humidity of 80% or more indicates slower drying. Flag strong wind for laundry too. Use forecast codes for rain or showers to prevent a contradictory dry-weather answer even with low probability.
4. For an umbrella, return “Take one” at 40% or more or if rain is forecast, “Consider one” from 20% to below 40%, and “Probably unnecessary” below 20% with no wet-weather code. At strong wind prefer a rain jacket. Storm warnings still override everything. Do not suggest delaying a trip merely to avoid carrying an umbrella.
5. If a required factor is missing, retain any known warning and clearly state what is unavailable. Suppress confident favourable answers and alternative slots that depend on missing data. Each activity needs only its relevant factors. An air API outage must leave a fully supported laundry decision usable.
6. For eligible activities, test later hourly starts in the next 24 hours, using the full duration. Prefer complete daylight windows for daytime plans. Exclude any postponement window. Rank by worst verdict severity, then count of relevant cautions, then earliest start. Recommend only a strictly better outcome. Show the exact day and interval and one measurable improvement. If none qualifies, say so. Never present an arbitrary percentage score.
7. Compare two selected Indian cities using the same start time, duration, units and activity. Show reasons for each verdict. Do not invent a winner when conditions tie or data is incomplete.

### Checkpoint 2

Add deterministic tests around every threshold, missing fields, zero rain, weather codes, maximum versus summed probability, partial hours, midnight, alternate slots, ties, city changes and service failure. Test a three-hour laundry window with a downpour only in hour three. Test a two-hour cricket match with a storm only in hour two. Verify that the umbrella answer cannot overrule a storm. Try real requests and report their status honestly if the environment blocks them. Run tests, type checking and the production build. Retest the editorial grid with long place names, missing values and warning text. Update BUILD_STATUS.md. Complete GitHub checkpoint 2 before stopping.

## Prompt 3 — Finish the bilingual demo and verify the app

Continue from the existing repository. Fix unresolved issues in BUILD_STATUS.md. Keep the scope lean. Complete the following work and run the checks yourself.

### Simulation and demonstration

Put “Try a scenario” in the header menu. It must open without a working connection after initial app load or from a local build. Keep the editorial grid, masthead, typography and accessible controls consistent in this mode. Use a persistent “Simulation” label, an obvious Exit action, and a fixed fictional Mysuru day starting at 10 am IST. Show the simulated start time. Use the real decision engine. Do not change the user's location, network cache or forecast when entering simulation. Restore prior selections on exit.

Provide accessible controls for US AQI, UV, rain chance, feels-like temperature, humidity, wind and a storm toggle. Each change recomputes immediately. Explain which hours are being changed. Keep the following hours independent so an alternative can still appear. Clear contradictory weather codes when resetting a preset.

Use a repeatable daytime fixture. For the first three hourly intervals from 10 am, set UV to 9, US AQI to 45, rain probability to 5%, humidity to 50%, feels-like temperature to 28°C, wind to 10 km/h and weather to clear. From 1 pm through 3:59 pm use UV 6 and from 4 pm use UV 2 until sunset and 0 overnight. Keep other readings favourable throughout, and set daylight from 6 am until 6 pm. Generate enough data through the following day. Explain that these are invented demonstration values.

Expected 60-second presentation sequence

1. Select cricket at 10 am. Show that the two-hour match is better moved to 4–6 pm because the later window has lower UV. Open Why to reveal the numbers.
2. Keep the same forecast and switch to drying clothes. Explain why the dry, low-humidity conditions support drying even though the separate UV warning remains visible.
3. Raise rain chance to 80% over the first three hours. Laundry should now suggest waiting. Switch to the umbrella question and verify that it recommends carrying one.
4. Turn on thunderstorms. The storm warning must take priority. Switch to Kannada, show the same advice and exit simulation. Verify that the real forecast or its honest unavailable state returns.

### Finish and test

- Supply complete English and natural Kannada dictionaries. Translate the questions as whole sentences, all dynamic verdicts, explanations, actions, errors, simulation controls, time labels and accessibility names. Preserve proper names and standard units. Check for missing keys, line wrapping and legible script. Persist the language preference. State whether a fluent speaker reviewed the translations.
- Add an accessible copy/share action for the public advisory. Include city, time in IST, activity, decision, reason, data status and source. Mark simulated messages conspicuously or disable sharing during simulation. Let the user initiate sharing. Do not include coordinates or personal identifiers.
- Bundle local assets. Provide a minimal web manifest, original app icon and production-only app-shell cache. Keep provider responses outside the service worker cache. When offline, show timestamped older forecasts only as reference, plus simulation and a retry action. Verify a production preview after an online load followed by offline reload. Avoid infinite reloads or old bundles surviving an update.
- Test keyboard access, focus return, screen-reader labels, reduced motion, 200% text zoom, adequate contrast, 44 px targets, 320/360/390 px phones, tablet and desktop. Test both languages. Fix overlaps, layout jumps, empty charts, console errors, stale results and dead buttons. Verify no credentials are required to use the app. Inspect network requests and rendered screens if tools permit.
- Show accessible attribution in the UI for forecast and geocoding data, including Open-Meteo, CAMS and GeoNames. Link to source guidance and the applicable licence. Make the app's own decision rules distinct from provider forecasts. Include an official warning link in India. No official affiliation claims.
- Deliver a README with exact Windows-compatible installation, development, test, build and local preview commands. Include the tested Node version, a small data-flow diagram, the activity matrix, threshold assumptions, API fields and limits, privacy behaviour, attribution, known limitations, optional static-host setup, a one-minute demo script and five viva questions with short answers. Keep student identifiers out of the public UI.
- Add an assignment mapping table to the README showing which screen and source file demonstrate each of location, indicators, threshold logic and public advisories. Keep the source structure understandable enough to explain in class.
- Run a final clean install with the lockfile where feasible, tests, lint, type check and production build. Confirm the compiled app opens. Resolve failures, document anything actually blocked, and report the local preview address, actual checks passed and any outstanding limitations. Update BUILD_STATUS.md. Complete GitHub checkpoint 3. Do not deploy the website.

## Primary references for implementation

Consult these when implementing. If an API changes, follow its current official documentation and record any material adjustment.

- Keyless non-commercial use and attribution — https://open-meteo.com/
- Weather variables, interval timing and weather codes — https://open-meteo.com/en/docs
- Modelled air quality, UV and CAMS attribution — https://open-meteo.com/en/docs/air-quality-api
- City search and GeoNames credit — https://open-meteo.com/en/docs/geocoding-api
- US AQI categories — https://www.airnow.gov/aqi/aqi-basics/
- WHO UV guidance — https://www.who.int/news-room/questions-and-answers/item/radiation-the-ultraviolet-(uv)-index
- India Meteorological Department — https://mausam.imd.gov.in/
- Licence — https://creativecommons.org/licenses/by/4.0/