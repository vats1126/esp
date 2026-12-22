import { useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { GEOCODE_DEBOUNCE_MS } from '../config/cities';
import { compareCityDecisions } from '../engine/compare';
import { evaluateActivityDecision } from '../engine/decisionEngine';
import { formatIntervalLabel } from '../engine/time';
import { useForecast } from '../hooks/useForecast';
import { formatReasonText, type Dictionary } from '../i18n';
import { searchIndianCities } from '../services/openMeteo';
import type { CityLocation, DecisionResult, LanguageCode } from '../types/forecast';

interface ComparePanelProps {
  dict: Dictionary;
  lang: LanguageCode;
  cityA: CityLocation;
  decisionA: DecisionResult;
  onClose: () => void;
}

export function ComparePanel({
  dict,
  lang,
  cityA,
  decisionA,
  onClose,
}: ComparePanelProps) {
  const [cityB, setCityB] = useState<CityLocation | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const { bundle: bundleB, isLoading: loadingB, retry: retryB } = useForecast(cityB);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      setSearching(false);
      setSearchError(null);
      setHasSearched(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setSearching(true);
      setSearchError(null);
      searchIndianCities(trimmed, controller.signal)
        .then((cities) => {
          if (controller.signal.aborted) return;
          setResults(cities);
          setHasSearched(true);
          setSearching(false);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setResults([]);
          setHasSearched(true);
          setSearching(false);
          setSearchError(dict.citySearchError);
        });
    }, GEOCODE_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, dict.citySearchError]);

  const decisionB = useMemo(() => {
    if (!cityB) return null;
    return evaluateActivityDecision(
      decisionA.activityId,
      bundleB.points,
      decisionA.startMs,
      cityB.timezone,
    );
  }, [cityB, bundleB.points, decisionA.activityId, decisionA.startMs]);

  const comparison = useMemo(() => {
    if (!decisionB) return null;
    return compareCityDecisions(decisionA, decisionB);
  }, [decisionA, decisionB]);

  const intervalLabel = formatIntervalLabel(
    decisionA.startMs,
    decisionA.endMs,
    cityA.timezone,
    lang,
  );
  const verdictA =
    dict.activities[decisionA.activityId].verdicts[decisionA.verdictKey] ??
    dict.verdicts[decisionA.verdictKey];

  const verdictB = decisionB
    ? (dict.activities[decisionB.activityId].verdicts[decisionB.verdictKey] ??
      dict.verdicts[decisionB.verdictKey])
    : null;

  let outcomeLine = '';
  if (comparison && cityB) {
    if (comparison.outcome === 'city_a') outcomeLine = dict.compare.outcomeA(cityA.name);
    else if (comparison.outcome === 'city_b') outcomeLine = dict.compare.outcomeB(cityB.name);
    else if (comparison.outcome === 'tie') outcomeLine = dict.compare.outcomeTie;
    else outcomeLine = dict.compare.outcomeIncomplete;
  }

  return (
    <section
      id="compare-panel"
      className="utility-panel full-width"
      aria-label={dict.compare.title}
    >
      <div className="panel-header">
        <div>
          <h2>{dict.compare.title}</h2>
          <p className="secondary" style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>
            {dict.compare.subtitle} <span className="reading">{intervalLabel}</span>
          </p>
        </div>
        <button type="button" className="btn btn-quiet" onClick={onClose}>
          <X size={16} aria-hidden="true" />
          <span>{dict.compareClose}</span>
        </button>
      </div>

      <div className="field-group">
        <label htmlFor="compare-city-search">
          <Search size={14} aria-hidden="true" style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
          {dict.compare.pickCityB}
        </label>
        <input
          id="compare-city-search"
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={dict.citySearchPlaceholder}
        />
      </div>

      {searching && <p className="secondary" role="status">{dict.status.loading}</p>}
      {searchError && (
        <p role="alert" style={{ color: 'var(--accent)', fontWeight: 600 }}>{searchError}</p>
      )}
      {!searching && hasSearched && !searchError && results.length === 0 && (
        <p className="secondary">{dict.citySearchEmpty}</p>
      )}

      {results.length > 0 && (
        <ul className="search-results" style={{ marginBottom: '1rem' }}>
          {results.map((city) => (
            <li key={city.id}>
              <button
                type="button"
                className="search-result-btn"
                aria-pressed={cityB?.id === city.id}
                onClick={() => {
                  setCityB(city);
                  setResults([]);
                  setQuery('');
                  setHasSearched(false);
                }}
              >
                <span>
                  <strong>{city.name}</strong>
                  {city.admin1 ? `, ${city.admin1}` : ''}
                </span>
                <span className="secondary">{dict.compare.pickCityB}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="compare-grid">
        <div className="compare-col">
          <h3>{dict.compare.cityA}: {cityA.isCurrentLocation ? dict.currentLocationLabel : cityA.name}</h3>
          <p className="compare-verdict">{verdictA}</p>
          <p style={{ margin: 0, fontSize: '0.9375rem' }}>
            {formatReasonText(decisionA.primaryReason, dict, cityA.timezone, lang)}
          </p>
        </div>

        <div className="compare-col">
          <h3>
            {dict.compare.cityB}: {cityB ? cityB.name : dict.compare.notSelected}
          </h3>
          {!cityB ? (
            <p className="secondary" style={{ margin: '0.25rem 0 0' }}>
              {dict.compare.sameTimeNote}
            </p>
          ) : loadingB ? (
            <p className="secondary" role="status" style={{ margin: '0.25rem 0 0' }}>
              {dict.status.loading}
            </p>
          ) : decisionB ? (
            <>
              <p className="compare-verdict">{verdictB}</p>
              <p style={{ margin: 0, fontSize: '0.9375rem' }}>
                {formatReasonText(decisionB.primaryReason, dict, cityB.timezone, lang)}
              </p>
              {(bundleB.weatherStatus.state === 'error' || bundleB.airStatus.state === 'error') && (
                <button
                  type="button"
                  className="btn btn-quiet"
                  style={{ marginTop: '0.65rem' }}
                  onClick={retryB}
                >
                  {dict.retry}
                </button>
              )}
            </>
          ) : null}
        </div>
      </div>

      {outcomeLine && (
        <p className="compare-outcome" role="status">
          {outcomeLine}
        </p>
      )}
    </section>
  );
}
