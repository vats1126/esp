import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ACTIVITY_ID, getActivityConfig } from './config/activities';
import { DEFAULT_CITY } from './config/cities';
import { evaluateActivityDecision } from './engine/decisionEngine';
import { floorToHourMs } from './engine/time';
import {
  buildSimulationBundle,
  DEFAULT_SIMULATION_OVERRIDES,
  SIMULATION_START_MS,
  type SimulationOverrides,
} from './fixtures/simulation';
import { useForecast } from './hooks/useForecast';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { getDictionary } from './i18n';
import type { ActivityId, CityLocation, LanguageCode } from './types/forecast';
import { buildShareSummary } from './utils/share';
import { ActivityRail } from './components/ActivityRail';
import { CitySearchPanel } from './components/CitySearchPanel';
import { ComparePanel } from './components/ComparePanel';
import { DataStatusBar } from './components/DataStatusBar';
import { FooterAttribution } from './components/FooterAttribution';
import { HourlyStrip } from './components/HourlyStrip';
import { LeadDecision } from './components/LeadDecision';
import { Masthead } from './components/Masthead';
import { ShareModal } from './components/ShareModal';
import { SimulationPanel } from './components/SimulationPanel';
import { WhyDisclosure } from './components/WhyDisclosure';

const STORAGE_KEY_ACTIVITY = 'should-i:selected-activity';
const STORAGE_KEY_CITY = 'should-i:selected-city';
const STORAGE_KEY_LANG = 'should-i:language';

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

function loadSavedLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_LANG);
    if (saved === 'kn' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors.
  }
  return 'en';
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

interface SavedLiveSnapshot {
  activityId: ActivityId;
  startMs: number;
}

export function App() {
  const [lang, setLang] = useState<LanguageCode>(loadSavedLanguage);
  const dict = getDictionary(lang);
  const isOnline = useOnlineStatus();

  const [selectedActivityId, setSelectedActivityId] = useState<ActivityId>(loadSavedActivity);
  const [selectedCity, setSelectedCity] = useState<CityLocation>(loadSavedCity);
  const [isSimulation, setIsSimulation] = useState<boolean>(false);
  const [simOverrides, setSimOverrides] = useState<SimulationOverrides>(DEFAULT_SIMULATION_OVERRIDES);
  const savedLiveRef = useRef<SavedLiveSnapshot | null>(null);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedStartMs, setSelectedStartMs] = useState<number>(() =>
    floorToHourMs(Date.now(), DEFAULT_CITY.timezone),
  );
  const [whyOpen, setWhyOpen] = useState<boolean>(false);
  const [cityPanelOpen, setCityPanelOpen] = useState<boolean>(false);
  const [comparePanelOpen, setComparePanelOpen] = useState<boolean>(false);
  const [sharePanelOpen, setSharePanelOpen] = useState<boolean>(false);

  const cityButtonRef = useRef<HTMLButtonElement | null>(null);
  const compareButtonRef = useRef<HTMLButtonElement | null>(null);
  const simButtonRef = useRef<HTMLButtonElement | null>(null);
  const shareButtonRef = useRef<HTMLButtonElement | null>(null);

  // Never disrupt real forecast hook/cache when entering simulation.
  const { bundle: liveBundle, isLoading, retry } = useForecast(selectedCity);
  const simBundle = useMemo(() => buildSimulationBundle(simOverrides), [simOverrides]);
  const bundle = isSimulation ? simBundle : liveBundle;
  const activeCity = isSimulation ? DEFAULT_CITY : selectedCity;

  const anchorNowMs = isSimulation ? SIMULATION_START_MS : floorToHourMs(nowMs, bundle.timezone);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(STORAGE_KEY_LANG, lang);
    } catch {
      // Ignore storage errors.
    }
  }, [lang]);

  // Refresh clock once per minute so "Local time" stays accurate.
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    // Do not overwrite saved live activity preference while inside simulation mode.
    if (isSimulation) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_ACTIVITY, selectedActivityId);
    } catch {
      // Ignore storage access errors.
    }
  }, [selectedActivityId, isSimulation]);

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

  const shareSummary = useMemo(
    () =>
      buildShareSummary({
        dict,
        lang,
        city: activeCity,
        decision,
        mode: bundle.mode,
        timeZone: bundle.timezone,
      }),
    [dict, lang, activeCity, decision, bundle.mode, bundle.timezone],
  );

  const enterSimulation = () => {
    savedLiveRef.current = {
      activityId: selectedActivityId,
      startMs: selectedStartMs,
    };
    setCityPanelOpen(false);
    setComparePanelOpen(false);
    setSharePanelOpen(false);
    setSimOverrides({ ...DEFAULT_SIMULATION_OVERRIDES });
    setSelectedStartMs(SIMULATION_START_MS);
    setIsSimulation(true);
  };

  const exitSimulation = () => {
    const restored = savedLiveRef.current;
    setIsSimulation(false);
    if (restored) {
      setSelectedActivityId(restored.activityId);
      setSelectedStartMs(restored.startMs);
      savedLiveRef.current = null;
    } else {
      setSelectedStartMs(floorToHourMs(Date.now(), selectedCity.timezone));
    }
    simButtonRef.current?.focus();
  };

  const handleCloseCityPanel = () => {
    setCityPanelOpen(false);
    cityButtonRef.current?.focus();
  };

  const handleCloseComparePanel = () => {
    setComparePanelOpen(false);
    compareButtonRef.current?.focus();
  };

  const handleCloseSharePanel = () => {
    setSharePanelOpen(false);
    shareButtonRef.current?.focus();
  };

  const handleSelectCity = (city: CityLocation) => {
    if (isSimulation) {
      setIsSimulation(false);
      savedLiveRef.current = null;
    }
    setSelectedCity(city);
    setSelectedStartMs(floorToHourMs(Date.now(), city.timezone));
    setCityPanelOpen(false);
    cityButtonRef.current?.focus();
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
        isSimulation={isSimulation}
        cityPanelOpen={cityPanelOpen}
        comparePanelOpen={comparePanelOpen}
        sharePanelOpen={sharePanelOpen}
        cityButtonRef={cityButtonRef}
        compareButtonRef={compareButtonRef}
        simButtonRef={simButtonRef}
        shareButtonRef={shareButtonRef}
        onToggleCityPanel={() => {
          setCityPanelOpen((prev) => {
            const next = !prev;
            if (next) {
              setComparePanelOpen(false);
              setSharePanelOpen(false);
            }
            return next;
          });
        }}
        onToggleComparePanel={() => {
          setComparePanelOpen((prev) => {
            const next = !prev;
            if (next) {
              setCityPanelOpen(false);
              setSharePanelOpen(false);
            }
            return next;
          });
        }}
        onToggleSimulation={() => {
          if (isSimulation) exitSimulation();
          else enterSimulation();
        }}
        onToggleSharePanel={() => {
          setSharePanelOpen((prev) => {
            const next = !prev;
            if (next) {
              setCityPanelOpen(false);
              setComparePanelOpen(false);
            }
            return next;
          });
        }}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'kn' : 'en'))}
      />

      {isSimulation && (
        <SimulationPanel
          dict={dict}
          lang={lang}
          overrides={simOverrides}
          onChange={setSimOverrides}
          onExit={exitSimulation}
        />
      )}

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

      {sharePanelOpen && (
        <ShareModal
          dict={dict}
          summaryText={shareSummary}
          mode={bundle.mode}
          onClose={handleCloseSharePanel}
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
          localNowMs={isSimulation ? SIMULATION_START_MS : nowMs}
          lastFetchedAtMs={bundle.lastFetchedAtMs}
          weatherStatus={bundle.weatherStatus}
          airStatus={bundle.airStatus}
          isLoading={isLoading}
          isOnline={isOnline}
          onRetry={retry}
          onLoadSample={isSimulation ? undefined : enterSimulation}
          onExitSample={isSimulation ? exitSimulation : undefined}
        />
      </main>

      <FooterAttribution dict={dict} />
    </div>
  );
}

export default App;
