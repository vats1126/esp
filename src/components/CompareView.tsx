import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { GEOCODE_DEBOUNCE_MS } from '../config/cities';
import { compareCityDecisions } from '../engine/compare';
import { evaluateActivityDecision } from '../engine/decisionEngine';
import { formatIntervalLabel } from '../engine/time';
import { useForecast } from '../hooks/useForecast';
import { describeWeatherCode, formatReasonText, type Dictionary } from '../i18n';
import { searchIndianCities } from '../services/openMeteo';
import type { CityLocation, DecisionResult, ForecastPhase, LanguageCode } from '../types/forecast';
import {
  formatAqiValue,
  formatHumidityValue,
  formatPmValue,
  formatRainValue,
  formatTempValue,
  formatUvValue,
  formatWindValue,
} from '../utils/formatters';

interface CompareViewProps {
  dict: Dictionary;
  lang: LanguageCode;
  cityA: CityLocation;
  decisionA: DecisionResult;
  phaseA: ForecastPhase;
  onBack: () => void;
}

export function CompareView({
  dict,
  lang,
  cityA,
  decisionA,
  phaseA,
  onBack,
}: CompareViewProps) {
  const [cityB, setCityB] = useState<CityLocation | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CityLocation[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const { bundle: bundleB, retry: retryB } = useForecast(cityB);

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

  const isLoadingA = phaseA === 'loading';
  const isLoadingB = Boolean(cityB) && bundleB.phase === 'loading';

  const decisionB = useMemo(() => {
    if (!cityB || isLoadingB) return null;
    return evaluateActivityDecision(
      decisionA.activityId,
      bundleB.points,
      decisionA.startMs,
      cityB.timezone,
    );
  }, [cityB, bundleB.points, isLoadingB, decisionA.activityId, decisionA.startMs]);

  const comparison = useMemo(() => {
    // Never claim comparison is incomplete while either city's request is still pending!
    if (!decisionB || isLoadingA || isLoadingB) return null;
    return compareCityDecisions(decisionA, decisionB);
  }, [decisionA, decisionB, isLoadingA, isLoadingB]);

  const intervalLabel = formatIntervalLabel(
    decisionA.startMs,
    decisionA.endMs,
    cityA.timezone,
    lang,
  );
  const actDict = dict.activities[decisionA.activityId];
  const verdictA = actDict.verdicts[decisionA.verdictKey] ?? dict.verdicts[decisionA.verdictKey];
  const verdictB = decisionB
    ? (actDict.verdicts[decisionB.verdictKey] ?? dict.verdicts[decisionB.verdictKey])
    : null;

  let outcomeLine = '';
  if (comparison && cityB) {
    if (comparison.outcome === 'city_a') {
      outcomeLine = dict.compare.outcomeA(cityA.isCurrentLocation ? dict.currentLocationLabel : cityA.name);
    } else if (comparison.outcome === 'city_b') {
      outcomeLine = dict.compare.outcomeB(cityB.name);
    } else if (comparison.outcome === 'tie') {
      outcomeLine = dict.compare.outcomeTie(actDict.label);
    } else {
      outcomeLine = dict.compare.outcomeIncomplete;
    }
  }

  const mA = decisionA.metrics;
  const mB = decisionB?.metrics ?? null;

  const tableRows = [
    {
      label: dict.metricsLabels.weatherCode,
      a: describeWeatherCode(mA.worstWeatherCode, dict),
      b: mB ? describeWeatherCode(mB.worstWeatherCode, dict) : dict.whyNoData,
    },
    {
      label: dict.metricsLabels.peakRain,
      a: formatRainValue(mA.peakRainProbability) ?? dict.whyNoData,
      b: mB ? (formatRainValue(mB.peakRainProbability) ?? dict.whyNoData) : dict.whyNoData,
    },
    {
      label: dict.metricsLabels.uvIndex,
      a: formatUvValue(mA.uvIndex) ?? dict.whyNoData,
      b: mB ? (formatUvValue(mB.uvIndex) ?? dict.whyNoData) : dict.whyNoData,
    },
    {
      label: dict.metricsLabels.usAqi,
      a: formatAqiValue(mA.usAqi) ?? dict.whyNoData,
      b: mB ? (formatAqiValue(mB.usAqi) ?? dict.whyNoData) : dict.whyNoData,
    },
    {
      label: dict.metricsLabels.pm25,
      a: formatPmValue(mA.pm25) ?? dict.whyNoData,
      b: mB ? (formatPmValue(mB.pm25) ?? dict.whyNoData) : dict.whyNoData,
    },
    {
      label: dict.metricsLabels.feelsLike,
      a: formatTempValue(mA.apparentTemperature) ?? dict.whyNoData,
      b: mB ? (formatTempValue(mB.apparentTemperature) ?? dict.whyNoData) : dict.whyNoData,
    },
    {
      label: dict.metricsLabels.humidity,
      a: formatHumidityValue(mA.humidity) ?? dict.whyNoData,
      b: mB ? (formatHumidityValue(mB.humidity) ?? dict.whyNoData) : dict.whyNoData,
    },
    {
      label: dict.metricsLabels.wind,
      a: formatWindValue(mA.windSpeed) ?? dict.whyNoData,
      b: mB ? (formatWindValue(mB.windSpeed) ?? dict.whyNoData) : dict.whyNoData,
    },
  ];

  const cityAName = cityA.isCurrentLocation ? dict.currentLocationLabel : cityA.name;

  return (
    <section className="focused-view" aria-label={dict.compare.title}>
      <div className="panel-header">
        <div>
          <p className="kicker">
            <span className="kicker-accent">{actDict.label}</span>
            <span className="kicker-sep" aria-hidden="true">·</span>
            <span className="reading">{intervalLabel}</span>
          </p>
          <h1>{dict.compare.title}</h1>
          <p className="secondary" style={{ margin: '0.25rem 0 0', fontSize: '0.9375rem' }}>
            {dict.compare.subtitle}
          </p>
        </div>

        <button type="button" className="btn btn-quiet" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{dict.backToToday}</span>
        </button>
      </div>

      <div className="field-group">
        <label htmlFor="compare-city-search">
          <Search size={14} aria-hidden="true" style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
          {cityB ? dict.compare.changeCityB : dict.compare.pickCityB}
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

      {searching && (
        <p className="secondary" role="status" style={{ margin: '0 0 0.5rem' }}>
          {dict.status.loading}
        </p>
      )}
      {searchError && (
        <p role="alert" style={{ color: 'var(--accent)', fontWeight: 600, margin: '0 0 0.5rem' }}>
          {searchError}
        </p>
      )}
      {!searching && hasSearched && !searchError && results.length === 0 && (
        <p className="secondary" style={{ margin: '0 0 0.5rem' }}>
          {dict.citySearchEmpty}
        </p>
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
                <span className="secondary reading" style={{ fontSize: '0.85rem' }}>
                  {city.latitude.toFixed(2)}, {city.longitude.toFixed(2)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="compare-cards">
        <div className="compare-city-card">
          <h3>{dict.compare.cityA}</h3>
          <p className="compare-city-name">{cityAName}</p>
          {isLoadingA ? (
            <div aria-busy="true" role="status">
              <p className="secondary" style={{ margin: '0 0 0.5rem' }}>{dict.compare.loadingCity(cityAName)}</p>
              <div className="skeleton-block skeleton-line" aria-hidden="true" />
              <div className="skeleton-block skeleton-line-short" aria-hidden="true" />
            </div>
          ) : (
            <>
              <span className={`status-chip status-chip-${decisionA.severity}`}>
                {dict.verdicts[decisionA.verdictKey]}
              </span>
              <p className="compare-verdict-line">{verdictA}</p>
              <p className="secondary" style={{ margin: 0, fontSize: '0.9375rem' }}>
                {formatReasonText(decisionA.primaryReason, dict, cityA.timezone, lang)}
              </p>
            </>
          )}
        </div>

        <div className="compare-city-card">
          <h3>{dict.compare.cityB}</h3>
          <p className="compare-city-name">{cityB ? cityB.name : dict.compare.notSelected}</p>
          {!cityB ? (
            <p className="secondary" style={{ margin: '0.25rem 0 0' }}>
              {dict.compare.sameTimeNote}
            </p>
          ) : isLoadingB ? (
            <div aria-busy="true" role="status">
              <p className="secondary" style={{ margin: '0 0 0.5rem' }}>{dict.compare.loadingCity(cityB.name)}</p>
              <div className="skeleton-block skeleton-line" aria-hidden="true" />
              <div className="skeleton-block skeleton-line-short" aria-hidden="true" />
            </div>
          ) : decisionB ? (
            <>
              <span className={`status-chip status-chip-${decisionB.severity}`}>
                {dict.verdicts[decisionB.verdictKey]}
              </span>
              <p className="compare-verdict-line">{verdictB}</p>
              <p className="secondary" style={{ margin: 0, fontSize: '0.9375rem' }}>
                {formatReasonText(decisionB.primaryReason, dict, cityB.timezone, lang)}
              </p>
              {(bundleB.phase === 'failed' || bundleB.phase === 'partial') && (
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
        <p className="compare-outcome-banner" role="status">
          {outcomeLine}
        </p>
      )}

      {cityB && !isLoadingA && !isLoadingB && (
        <div className="compare-table-wrap">
          <h3>{dict.compare.diffHeading}</h3>
          <table className="compare-table reading">
            <thead>
              <tr>
                <th scope="col">{dict.compare.metricColumn}</th>
                <th scope="col">{cityAName}</th>
                <th scope="col">{cityB.name}</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row) => (
                <tr key={row.label}>
                  <th scope="row" style={{ fontWeight: 500, color: 'var(--secondary-text)' }}>
                    {row.label}
                  </th>
                  <td style={{ fontWeight: 700 }}>{row.a}</td>
                  <td style={{ fontWeight: 700 }}>{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
