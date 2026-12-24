import { AlertTriangle, RotateCcw, Share2, X } from 'lucide-react';
import { formatDayShort, formatIntervalLabel, formatTimeShort } from '../engine/time';
import {
  DEFAULT_SIMULATION_OVERRIDES,
  SIMULATION_START_MS,
  type SimulationOverrides,
} from '../fixtures/simulation';
import { formatReasonText, type Dictionary } from '../i18n';
import type { DecisionResult, LanguageCode } from '../types/forecast';
import { formatUvValue } from '../utils/formatters';

interface SimulationViewProps {
  dict: Dictionary;
  lang: LanguageCode;
  overrides: SimulationOverrides;
  decision: DecisionResult;
  onChange: (next: SimulationOverrides) => void;
  onOpenShare: () => void;
  onExit: () => void;
}

export function SimulationView({
  dict,
  lang,
  overrides,
  decision,
  onChange,
  onOpenShare,
  onExit,
}: SimulationViewProps) {
  const startLabel = `${formatDayShort(SIMULATION_START_MS, 'Asia/Kolkata', lang)}, ${formatTimeShort(SIMULATION_START_MS, 'Asia/Kolkata', lang)} IST`;
  const intervalLabel = formatIntervalLabel(decision.startMs, decision.endMs, 'Asia/Kolkata', lang);
  const actDict = dict.activities[decision.activityId];
  const verdictLine = actDict.verdicts[decision.verdictKey] ?? dict.verdicts[decision.verdictKey];
  const reasonLine = formatReasonText(decision.primaryReason, dict, 'Asia/Kolkata', lang);

  const update = <K extends keyof SimulationOverrides>(key: K, value: SimulationOverrides[K]) => {
    onChange({ ...overrides, [key]: value });
  };

  return (
    <section className="focused-view" aria-label={dict.simulationTitle}>
      <div className="panel-header">
        <div>
          <p className="kicker">
            <span className="kicker-accent">{dict.simulationBadge}</span>
            <span className="kicker-sep" aria-hidden="true">·</span>
            <span className="reading">{dict.simulationStartLabel}: {startLabel}</span>
          </p>
          <h1>{dict.simulationTitle}</h1>
          <p className="secondary" style={{ margin: '0.3rem 0 0', fontSize: '0.9375rem', maxWidth: '46rem' }}>
            {dict.simulationIntro}
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => onChange({ ...DEFAULT_SIMULATION_OVERRIDES })}
          >
            <RotateCcw size={15} aria-hidden="true" />
            <span>{dict.simulationReset}</span>
          </button>
          <button type="button" className="btn btn-accent" onClick={onExit}>
            <X size={16} aria-hidden="true" />
            <span>{dict.simulationExit}</span>
          </button>
        </div>
      </div>

      <div className="sim-layout">
        <div className="sim-controls-col">
          <p className="secondary" style={{ margin: '0 0 0.85rem', fontSize: '0.875rem' }}>
            {dict.simulationScopeNote}
          </p>

          <div className="sim-grid">
            <div className="sim-control">
              <div className="sim-label-row">
                <label htmlFor="sim-uv">{dict.simulationControls.uvIndex}</label>
                <output htmlFor="sim-uv" className="reading">{formatUvValue(overrides.uvIndex)}</output>
              </div>
              <input
                id="sim-uv"
                type="range"
                min={0}
                max={12}
                step={1}
                value={overrides.uvIndex}
                onChange={(e) => update('uvIndex', Number(e.target.value))}
              />
            </div>

            <div className="sim-control">
              <div className="sim-label-row">
                <label htmlFor="sim-aqi">{dict.simulationControls.usAqi}</label>
                <output htmlFor="sim-aqi" className="reading">{overrides.usAqi}</output>
              </div>
              <input
                id="sim-aqi"
                type="range"
                min={10}
                max={350}
                step={5}
                value={overrides.usAqi}
                onChange={(e) => update('usAqi', Number(e.target.value))}
              />
            </div>

            <div className="sim-control">
              <div className="sim-label-row">
                <label htmlFor="sim-rain">{dict.simulationControls.rainProbability}</label>
                <output htmlFor="sim-rain" className="reading">{overrides.rainProbability}%</output>
              </div>
              <input
                id="sim-rain"
                type="range"
                min={0}
                max={100}
                step={5}
                value={overrides.rainProbability}
                onChange={(e) => update('rainProbability', Number(e.target.value))}
              />
            </div>

            <div className="sim-control">
              <div className="sim-label-row">
                <label htmlFor="sim-temp">{dict.simulationControls.apparentTemperature}</label>
                <output htmlFor="sim-temp" className="reading">{overrides.apparentTemperature}°C</output>
              </div>
              <input
                id="sim-temp"
                type="range"
                min={15}
                max={46}
                step={1}
                value={overrides.apparentTemperature}
                onChange={(e) => update('apparentTemperature', Number(e.target.value))}
              />
            </div>

            <div className="sim-control">
              <div className="sim-label-row">
                <label htmlFor="sim-humidity">{dict.simulationControls.humidity}</label>
                <output htmlFor="sim-humidity" className="reading">{overrides.humidity}%</output>
              </div>
              <input
                id="sim-humidity"
                type="range"
                min={10}
                max={100}
                step={5}
                value={overrides.humidity}
                onChange={(e) => update('humidity', Number(e.target.value))}
              />
            </div>

            <div className="sim-control">
              <div className="sim-label-row">
                <label htmlFor="sim-wind">{dict.simulationControls.windSpeed}</label>
                <output htmlFor="sim-wind" className="reading">{overrides.windSpeed} km/h</output>
              </div>
              <input
                id="sim-wind"
                type="range"
                min={0}
                max={60}
                step={5}
                value={overrides.windSpeed}
                onChange={(e) => update('windSpeed', Number(e.target.value))}
              />
            </div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <button
              type="button"
              className={`btn ${overrides.stormEnabled ? 'btn-cta-red' : 'btn-quiet'}`}
              aria-pressed={overrides.stormEnabled}
              onClick={() => update('stormEnabled', !overrides.stormEnabled)}
            >
              <span>
                {dict.simulationControls.stormToggle}:{' '}
                {overrides.stormEnabled ? dict.simulationControls.stormOn : dict.simulationControls.stormOff}
              </span>
            </button>
          </div>
        </div>

        <div className="sim-preview-col" aria-live="polite">
          <h3>{dict.simulationLiveResultLabel}</h3>
          <div className="sim-live-box">
            <p className="kicker" style={{ marginBottom: '0.3rem' }}>
              <span className="kicker-accent">{dict.simulationBadge}</span>
              <span className="kicker-sep" aria-hidden="true">·</span>
              <span className="reading">{intervalLabel}</span>
            </p>
            <p style={{ margin: '0 0 0.45rem', fontFamily: 'var(--display)', fontWeight: 900, fontSize: 'clamp(1.25rem, 2.2vw, 1.65rem)', lineHeight: 1.2 }}>
              {actDict.question}
            </p>
            <div className="verdict-row">
              <span className={`status-chip status-chip-${decision.severity}`}>
                {dict.verdicts[decision.verdictKey]}
              </span>
              <p className={`verdict ${decision.severity === 'avoid' ? 'verdict-avoid' : ''}`}>
                {verdictLine}
              </p>
            </div>
            <p className="lead-reason">{reasonLine}</p>

            {decision.overlayWarnings.length > 0 && (
              <div className="overlay-warning" role="note">
                <p className="overlay-warning-title">
                  <AlertTriangle size={14} aria-hidden="true" />
                  <span>{dict.overlayWarningHeading}</span>
                </p>
                {decision.overlayWarnings.map((w) => (
                  <p key={`${w.id}-${w.atTimestampMs ?? 'na'}`}>
                    {formatReasonText(w, dict, 'Asia/Kolkata', lang)}
                  </p>
                ))}
              </div>
            )}

            {decision.alternative && (
              <p className="reading" style={{ margin: '0.75rem 0 0', fontSize: '0.9375rem', fontWeight: 600 }}>
                <span style={{ color: 'var(--accent)' }}>{dict.betterTimeToday}:</span>{' '}
                {formatIntervalLabel(decision.alternative.startMs, decision.alternative.endMs, 'Asia/Kolkata', lang)}
              </p>
            )}

            <div style={{ marginTop: '0.85rem' }}>
              <button type="button" className="btn-share-inline" onClick={onOpenShare}>
                <Share2 size={15} aria-hidden="true" />
                <span>{dict.shareOpen}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
