import { useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_ACTIVITY_ID, getActivityConfig } from './config/activities';
import { DEFAULT_CITY } from './config/cities';
import { evaluateActivityDecision } from './engine/decisionEngine';
import {
  buildSimulationBundle,
  SIMULATION_START_MS,
} from './fixtures/simulation';
import { getDictionary } from './i18n';
import type { ActivityId } from './types/forecast';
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

export function App() {
  const lang = 'en' as const;
  const dict = getDictionary(lang);

  const [selectedActivityId, setSelectedActivityId] = useState<ActivityId>(loadSavedActivity);
  const [selectedStartMs, setSelectedStartMs] = useState<number>(SIMULATION_START_MS);
  const [whyOpen, setWhyOpen] = useState<boolean>(false);
  const [cityPanelOpen, setCityPanelOpen] = useState<boolean>(false);
  const [comparePanelOpen, setComparePanelOpen] = useState<boolean>(false);

  const cityButtonRef = useRef<HTMLButtonElement | null>(null);
  const compareButtonRef = useRef<HTMLButtonElement | null>(null);

  // Checkpoint 1 uses the single allowed Mysuru sample fixture clearly labelled as sample data.
  // Checkpoint 2 connects live Open-Meteo geocoding, weather, and air-quality endpoints.
  const bundle = useMemo(() => buildSimulationBundle(), []);
  const city = DEFAULT_CITY;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_ACTIVITY, selectedActivityId);
    } catch {
      // Ignore storage access errors.
    }
  }, [selectedActivityId]);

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
        city={city}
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
          selectedCity={city}
          onSelectDefault={handleCloseCityPanel}
          onClose={handleCloseCityPanel}
        />
      )}

      {comparePanelOpen && (
        <ComparePanel
          dict={dict}
          lang={lang}
          cityA={city}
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
            referenceMs={SIMULATION_START_MS}
            mode={bundle.mode}
            cityName={city.name}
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
            nowStartMs={SIMULATION_START_MS}
            timeZone={bundle.timezone}
            onSelectHour={setSelectedStartMs}
            onResetToNow={() => setSelectedStartMs(SIMULATION_START_MS)}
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
          localNowMs={SIMULATION_START_MS}
          lastFetchedAtMs={bundle.lastFetchedAtMs}
        />
      </main>

      <FooterAttribution dict={dict} />
    </div>
  );
}

export default App;
