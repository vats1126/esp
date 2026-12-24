import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ACTIVITY_ID, getActivityConfig } from './config/activities';
import { CACHE_TTL_MS, DEFAULT_CITY } from './config/cities';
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
import type { ActiveView, ActivityId, CityLocation, LanguageCode } from './types/forecast';
import {
  initNativeChrome,
  registerNativeBackHandler,
  registerNativeResumeHandler,
} from './utils/native';
import { buildShareSummary } from './utils/share';
import { ActivityStrip } from './components/ActivityStrip';
import { BottomNav } from './components/BottomNav';
import { CitySearchPanel } from './components/CitySearchPanel';
import { CompareView } from './components/CompareView';
import { ConditionsRail } from './components/ConditionsRail';
import { DataStatusBar } from './components/DataStatusBar';
import { FooterAttribution } from './components/FooterAttribution';
import { HourlyStrip } from './components/HourlyStrip';
import { LeadDecision } from './components/LeadDecision';
import { Masthead } from './components/Masthead';
import { ShareModal } from './components/ShareModal';
import { SimulationView } from './components/SimulationView';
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

  const [activeView, setActiveView] = useState<ActiveView>('today');
  const [selectedActivityId, setSelectedActivityId] = useState<ActivityId>(loadSavedActivity);
  const [selectedCity, setSelectedCity] = useState<CityLocation>(loadSavedCity);
  const [simOverrides, setSimOverrides] = useState<SimulationOverrides>(DEFAULT_SIMULATION_OVERRIDES);
  const savedLiveRef = useRef<SavedLiveSnapshot | null>(null);

  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedStartMs, setSelectedStartMs] = useState<number>(() =>
    floorToHourMs(Date.now(), DEFAULT_CITY.timezone),
  );
  const [whyOpen, setWhyOpen] = useState<boolean>(false);
  const [cityPanelOpen, setCityPanelOpen] = useState<boolean>(false);
  const [sharePanelOpen, setSharePanelOpen] = useState<boolean>(false);

  const cityButtonRef = useRef<HTMLButtonElement | null>(null);
  const shareButtonRef = useRef<HTMLButtonElement | null>(null);

  const isSimulation = activeView === 'simulator';

  // Live forecast hook stays completely isolated from simulation mode and cache.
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

  // Refresh clock once per minute so local time stays current.
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    // Do not overwrite saved live activity preference while inside simulator mode.
    if (isSimulation) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_ACTIVITY, selectedActivityId);
    } catch {
      // Ignore storage access errors.
    }
  }, [selectedActivityId, isSimulation]);

  useEffect(() => {
    if (selectedCity.isCurrentLocation) return;
    try {
      window.localStorage.setItem(STORAGE_KEY_CITY, JSON.stringify(selectedCity));
    } catch {
      // Ignore storage access errors.
    }
  }, [selectedCity]);

  // Escape key closes open panels cleanly and returns focus.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (sharePanelOpen) {
        setSharePanelOpen(false);
        shareButtonRef.current?.focus();
      } else if (cityPanelOpen) {
        setCityPanelOpen(false);
        cityButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sharePanelOpen, cityPanelOpen]);

  // Configure Android status bar and hide native splash screen promptly.
  useEffect(() => {
    void initNativeChrome();
  }, []);

  // Native Android Back: dismiss open panel first, return from secondary view next, exit cleanly at root.
  useEffect(() => {
    return registerNativeBackHandler(() => {
      if (sharePanelOpen) {
        setSharePanelOpen(false);
        shareButtonRef.current?.focus();
        return true;
      }
      if (cityPanelOpen) {
        setCityPanelOpen(false);
        cityButtonRef.current?.focus();
        return true;
      }
      if (activeView === 'simulator') {
        const restored = savedLiveRef.current;
        savedLiveRef.current = null;
        if (restored) {
          setSelectedActivityId(restored.activityId);
          setSelectedStartMs(restored.startMs);
        } else {
          setSelectedStartMs(floorToHourMs(Date.now(), selectedCity.timezone));
        }
        setActiveView('today');
        return true;
      }
      if (activeView === 'compare') {
        setActiveView('today');
        return true;
      }
      return false; // Root screen -> allow normal Android exit
    });
  }, [sharePanelOpen, cityPanelOpen, activeView, selectedCity.timezone]);

  // On resume, update effective Now hour and refresh expired data without losing user selections.
  useEffect(() => {
    return registerNativeResumeHandler(() => {
      const freshNow = Date.now();
      const prevAnchor = floorToHourMs(nowMs, liveBundle.timezone);
      const nextAnchor = floorToHourMs(freshNow, liveBundle.timezone);
      setNowMs(freshNow);
      if (!isSimulation && selectedStartMs === prevAnchor && nextAnchor !== prevAnchor) {
        setSelectedStartMs(nextAnchor);
      }
      if (
        !isSimulation &&
        (liveBundle.lastFetchedAtMs === null ||
          freshNow - liveBundle.lastFetchedAtMs >= CACHE_TTL_MS)
      ) {
        retry();
      }
    });
  }, [nowMs, isSimulation, selectedStartMs, liveBundle.timezone, liveBundle.lastFetchedAtMs, retry]);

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

  const navigateView = (nextView: ActiveView) => {
    if (nextView === activeView) return;

    // Entering Simulator saves live selection & switches cleanly to the fixed Mysuru scenario.
    if (nextView === 'simulator') {
      savedLiveRef.current = {
        activityId: selectedActivityId,
        startMs: selectedStartMs,
      };
      setCityPanelOpen(false);
      setSharePanelOpen(false);
      setSimOverrides({ ...DEFAULT_SIMULATION_OVERRIDES });
      setSelectedStartMs(SIMULATION_START_MS);
      setActiveView('simulator');
      return;
    }

    // Leaving Simulator restores the original live selection, city, and time.
    if (activeView === 'simulator') {
      const restored = savedLiveRef.current;
      savedLiveRef.current = null;
      if (restored) {
        setSelectedActivityId(restored.activityId);
        setSelectedStartMs(restored.startMs);
      } else {
        setSelectedStartMs(floorToHourMs(Date.now(), selectedCity.timezone));
      }
    }

    setSharePanelOpen(false);
    setCityPanelOpen(false);
    setActiveView(nextView);
  };

  const handleCloseCityPanel = () => {
    setCityPanelOpen(false);
    cityButtonRef.current?.focus();
  };

  const handleCloseSharePanel = () => {
    setSharePanelOpen(false);
    shareButtonRef.current?.focus();
  };

  const handleSelectCity = (city: CityLocation) => {
    if (isSimulation) {
      savedLiveRef.current = null;
      setActiveView('today');
    }
    setSelectedCity(city);
    setSelectedStartMs(floorToHourMs(Date.now(), city.timezone));
    setCityPanelOpen(false);
    cityButtonRef.current?.focus();
  };

  const handleSelectAlternative = (startMs: number) => {
    setSelectedStartMs(startMs);
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const leadEl = document.getElementById('main-decision');
    leadEl?.focus?.();
    leadEl?.scrollIntoView({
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
        activeView={activeView}
        cityPanelOpen={cityPanelOpen}
        cityButtonRef={cityButtonRef}
        onNavigateView={navigateView}
        onToggleCityPanel={() => {
          setCityPanelOpen((prev) => {
            const next = !prev;
            if (next) setSharePanelOpen(false);
            return next;
          });
        }}
        onToggleLanguage={() => setLang((prev) => (prev === 'en' ? 'kn' : 'en'))}
      />

      <ActivityStrip
        dict={dict}
        selectedActivityId={selectedActivityId}
        onSelectActivity={setSelectedActivityId}
      />

      {cityPanelOpen && (
        <CitySearchPanel
          dict={dict}
          selectedCity={activeCity}
          onSelectCity={handleSelectCity}
          onClose={handleCloseCityPanel}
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

      {activeView === 'today' && (
        <main className="grid">
          <article className="feature">
            <LeadDecision
              dict={dict}
              lang={lang}
              decision={decision}
              phase={bundle.phase}
              timeZone={bundle.timezone}
              referenceMs={anchorNowMs}
              mode={bundle.mode}
              cityName={activeCity.isCurrentLocation ? dict.currentLocationLabel : activeCity.name}
              whyOpen={whyOpen}
              shareOpen={sharePanelOpen}
              shareButtonRef={shareButtonRef}
              onToggleWhy={() => setWhyOpen((prev) => !prev)}
              onToggleShare={() => {
                setSharePanelOpen((prev) => {
                  const next = !prev;
                  if (next) setCityPanelOpen(false);
                  return next;
                });
              }}
              onSelectAlternative={handleSelectAlternative}
            />

            {whyOpen && bundle.phase !== 'loading' && (
              <WhyDisclosure
                dict={dict}
                lang={lang}
                decision={decision}
                timeZone={bundle.timezone}
              />
            )}
          </article>

          <ConditionsRail
            dict={dict}
            lang={lang}
            decision={decision}
            phase={bundle.phase}
            timeZone={bundle.timezone}
          />

          <HourlyStrip
            dict={dict}
            lang={lang}
            points={bundle.points}
            phase={bundle.phase}
            activityId={activity.id}
            selectedStartMs={selectedStartMs}
            recommendedStartMs={decision.alternative?.startMs ?? null}
            nowStartMs={anchorNowMs}
            timeZone={bundle.timezone}
            onSelectHour={setSelectedStartMs}
            onResetToNow={() => setSelectedStartMs(anchorNowMs)}
          />

          <DataStatusBar
            dict={dict}
            lang={lang}
            mode={bundle.mode}
            phase={bundle.phase}
            timeZone={bundle.timezone}
            startMs={decision.startMs}
            endMs={decision.endMs}
            localNowMs={nowMs}
            lastFetchedAtMs={bundle.lastFetchedAtMs}
            weatherStatus={bundle.weatherStatus}
            airStatus={bundle.airStatus}
            isLoading={isLoading}
            isOnline={isOnline}
            onRetry={retry}
            onOpenSimulator={() => navigateView('simulator')}
          />
        </main>
      )}

      {activeView === 'compare' && (
        <main id="main-decision">
          <CompareView
            dict={dict}
            lang={lang}
            cityA={activeCity}
            decisionA={decision}
            phaseA={bundle.phase}
            onBack={() => navigateView('today')}
          />
        </main>
      )}

      {activeView === 'simulator' && (
        <main id="main-decision">
          <SimulationView
            dict={dict}
            lang={lang}
            overrides={simOverrides}
            decision={decision}
            onChange={setSimOverrides}
            onOpenShare={() => {
              setSharePanelOpen(true);
              setCityPanelOpen(false);
            }}
            onExit={() => navigateView('today')}
          />
        </main>
      )}

      <FooterAttribution dict={dict} />

      <BottomNav
        dict={dict}
        activeView={activeView}
        onNavigateView={navigateView}
      />
    </div>
  );
}

export default App;
