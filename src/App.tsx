import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ACTIVITY_ID, getActivityConfig } from './config/activities';
import { DEFAULT_CITY } from './config/cities';
import { evaluateActivityDecision } from './engine/decisionEngine';
import { floorToHourMs } from './engine/time';
import {
  buildSimulationBundle,
  SIMULATION_START_MS,
} from './fixtures/simulation';
import { useForecast } from './hooks/useForecast';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { getDictionary } from './i18n';
import type { ActivityId, CityLocation } from './types/forecast';
import { ActivityRail } from './components/ActivityRail';
import { CitySearchPanel } from './components/CitySearchPanel';
import { ComparePanel } from './components/ComparePanel';
import { DataStatusBar } from './components/DataStatusBar';
import { FooterAttribution } from './components/FooterAttribution';
import { HourlyStrip } from './components/HourlyStrip';
import { LeadDecision } from './components/LeadDecision';
import { Masthead } from './components/Masthead';
import { WhyDisclosure } from './components/WhyDisclosure';

const STORAGE_KEY_ACTIVITY = 'should-i:selected-activity';
const STORAGE_KEY_CITY = 'should-i:selected-city';

function loadSavedActivity(): ActivityId {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_ACTIVITY);
    if (
      saved === 'jogging' ||
      saved === 'cricket' ||
      saved === 'cycling' ||
      saved === 'laundry' ||
      saved === 'carwash' ||
      saved === 'umbrella'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted browsers.
  }
  return DEFAULT_ACTIVITY_ID;
}

function loadSavedCity(): CityLocation {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CITY);
    if (raw) {
      const parsed = JSON.parse(raw) as CityLocation;
      // Never persist exact GPS coordinates; fall back to Mysuru if entry was GPS-based.
      if (
        parsed &&
        !parsed.isCurrentLocation &&
        typeof parsed.latitude === 'number' &&
        typeof parsed.longitude === 'number' &&
        typeof parsed.name === 'string' &&
        typeof parsed.timezone === 'string'
      ) {
        return parsed;
      }
    }
  } catch {
    // Ignore corrupt or blocked storage.
  }
  return DEFAULT_CITY;
}

export function App() {
  const lang = 'en' as const;
  const dict = getDictionary(lang);
  const isOnline = useOnlineStatus();

  const [selectedActivityId, setSelectedActivityId] = useState<ActivityId>(loadSavedActivity);
  const [selectedCity, setSelectedCity] = useState<CityLocation>(loadSavedCity);
  const [useSample, setUseSample] = useState<boolean>(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedStartMs, setSelectedStartMs] = useState<number>(() =>
    floorToHourMs(Date.now(), DEFAULT_CITY.timezone),
  );
  const [whyOpen, setWhyOpen] = useState<boolean>(false);
  const [cityPanelOpen, setCityPanelOpen] = useState<boolean>(false);
  const [comparePanelOpen, setComparePanelOpen] = useState<boolean>(false);

  const cityButtonRef = useRef<HTMLButtonElement | null>(null);
  const compareButtonRef = useRef<HTMLButtonElement | null>(null);

  const { bundle: liveBundle, isLoading, retry } = useForecast(useSample ? null : selectedCity);
  const sampleBundle = useMemo(() => buildSimulationBundle(), []);
  const bundle = useSample ? sampleBundle : liveBundle;
  const activeCity = useSample ? DEFAULT_CITY : selectedCity;

  const anchorNowMs = useSample ? SIMULATION_START_MS : floorToHourMs(nowMs, bundle.timezone);

  // Refresh clock once per minute so "Local time" stays accurate.
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_ACTIVITY, selectedActivityId);
    } catch {
      // Ignore storage access errors.
    }
  }, [selectedActivityId]);

  useEffect(() => {
    if (selectedCity.isCurrentLocation) return; // Never store GPS location.
    try {
      window.localStorage.setItem(STORAGE_KEY_CITY, JSON.stringify(selectedCity));
    } catch {
      // Ignore storage access errors.
    }
  }, [selectedCity]);

  const decision = useMemo(
    () =>
      evaluateActivityDecision(
        selectedActivityId,
        bundle.points,
        selectedStartMs,
        bundle.timezone,
      ),
    [selectedActivityId, bundle.points, selectedStartMs, bundle.timezone],
  );

  const handleCloseCityPanel = () => {
    setCityPanelOpen(false);
    cityButtonRef.current?.focus();
  };

  const handleCloseComparePanel = () => {
    setComparePanelOpen(false);
    compareButtonRef.current?.focus();
  };

  const handleSelectCity = (city: CityLocation) => {
    setUseSample(false);
    setSelectedCity(city);
    setSelectedStartMs(floorToHourMs(Date.now(), city.timezone));
    setCityPanelOpen(false);
    cityButtonRef.current?.focus();
  };

  const handleLoadSample = () => {
    setUseSample(true);
    setSelectedStartMs(SIMULATION_START_MS);
  };

  const handleExitSample = () => {
    setUseSample(false);
    setSelectedStartMs(floorToHourMs(Date.now(), selectedCity.timezone));
  };

  const handleSelectAlternative = (startMs: number) => {
    setSelectedStartMs(startMs);
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('main-decision')?.scrollIntoView({
      behavior: prefersReduced ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const activity = getActivityConfig(selectedActivityId);

  return (
    <div className="page" lang={lang}>
      <a href="#main-decision" className="skip-link">
        {dict.skipToContent}
      </a>

      <Masthead
        dict={dict}
        city={activeCity}
        cityPanelOpen={cityPanelOpen}
        comparePanelOpen={comparePanelOpen}
        cityButtonRef={cityButtonRef}
        compareButtonRef={compareButtonRef}
        onToggleCityPanel={() => {
          setCityPanelOpen((prev) => {
            const next = !prev;
            if (next) setComparePanelOpen(false);
            return next;
          });
        }}
        onToggleComparePanel={() => {
          setComparePanelOpen((prev) => {
            const next = !prev;
            if (next) setCityPanelOpen(false);
            return next;
          });
        }}
      />

      {cityPanelOpen && (
        <CitySearchPanel
          dict={dict}
          selectedCity={activeCity}
          onSelectCity={handleSelectCity}
          onClose={handleCloseCityPanel}
        />
      )}

      {comparePanelOpen && (
        <ComparePanel
          dict={dict}
          lang={lang}
          cityA={activeCity}
          decisionA={decision}
          onClose={handleCloseComparePanel}
        />
      )}

      <main className="grid">
        <article className="feature">
          <LeadDecision
            dict={dict}
            lang={lang}
            decision={decision}
            timeZone={bundle.timezone}
            referenceMs={anchorNowMs}
            mode={bundle.mode}
            cityName={activeCity.isCurrentLocation ? dict.currentLocationLabel : activeCity.name}
            whyOpen={whyOpen}
            onToggleWhy={() => setWhyOpen((prev) => !prev)}
            onSelectAlternative={handleSelectAlternative}
          />

          {whyOpen && (
            <WhyDisclosure
              dict={dict}
              lang={lang}
              decision={decision}
              timeZone={bundle.timezone}
            />
          )}

          <HourlyStrip
            dict={dict}
            lang={lang}
            points={bundle.points}
            activityId={activity.id}
            selectedStartMs={selectedStartMs}
            nowStartMs={anchorNowMs}
            timeZone={bundle.timezone}
            onSelectHour={setSelectedStartMs}
            onResetToNow={() => setSelectedStartMs(anchorNowMs)}
          />
        </article>

        <ActivityRail
          dict={dict}
          selectedActivityId={selectedActivityId}
          metrics={decision.metrics}
          onSelectActivity={setSelectedActivityId}
        />

        <DataStatusBar
          dict={dict}
          lang={lang}
          mode={bundle.mode}
          timeZone={bundle.timezone}
          startMs={decision.startMs}
          endMs={decision.endMs}
          localNowMs={useSample ? SIMULATION_START_MS : nowMs}
          lastFetchedAtMs={bundle.lastFetchedAtMs}
          weatherStatus={bundle.weatherStatus}
          airStatus={bundle.airStatus}
          isLoading={isLoading}
          isOnline={isOnline}
          onRetry={retry}
          onLoadSample={useSample ? undefined : handleLoadSample}
          onExitSample={useSample ? handleExitSample : undefined}
        />
      </main>

      <FooterAttribution dict={dict} />
    </div>
  );
}

export default App;
