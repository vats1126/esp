import { RotateCcw, X } from 'lucide-react';
import { formatDayShort, formatTimeShort } from '../engine/time';
import {
  DEFAULT_SIMULATION_OVERRIDES,
  SIMULATION_START_MS,
  type SimulationOverrides,
} from '../fixtures/simulation';
import type { Dictionary } from '../i18n';
import type { LanguageCode } from '../types/forecast';

interface SimulationPanelProps {
  dict: Dictionary;
  lang: LanguageCode;
  overrides: SimulationOverrides;
  onChange: (next: SimulationOverrides) => void;
  onExit: () => void;
}

export function SimulationPanel({
  dict,
  lang,
  overrides,
  onChange,
  onExit,
}: SimulationPanelProps) {
  const startLabel = `${formatDayShort(SIMULATION_START_MS, 'Asia/Kolkata', lang)}, ${formatTimeShort(SIMULATION_START_MS, 'Asia/Kolkata', lang)} IST`;

  const update = <K extends keyof SimulationOverrides>(key: K, value: SimulationOverrides[K]) => {
    onChange({ ...overrides, [key]: value });
  };

  return (
    <section
      id="simulation-panel"
      className="utility-panel full-width"
      aria-label={dict.simulationTitle}
    >
      <div className="panel-header">
        <div>
          <p className="kicker" style={{ marginBottom: '0.25rem' }}>
            <span>{dict.simulationBadge}</span>
            <span className="kicker-sep" aria-hidden="true">/</span>
            <span className="kicker-meta reading">
              {dict.simulationStartLabel}: {startLabel}
            </span>
          </p>
          <h2>{dict.simulationTitle}</h2>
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

      <p style={{ margin: '0 0 0.35rem', fontSize: '0.9375rem' }}>{dict.simulationIntro}</p>
      <p className="secondary" style={{ margin: '0 0 1rem', fontSize: '0.875rem' }}>
        {dict.simulationScopeNote}
      </p>

      <div className="sim-grid">
        <div className="sim-control">
          <div className="sim-label-row">
            <label htmlFor="sim-uv">{dict.simulationControls.uvIndex}</label>
            <output htmlFor="sim-uv" className="reading">{overrides.uvIndex}</output>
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

      <div style={{ marginTop: '0.9rem', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem 1.25rem' }}>
        <button
          type="button"
          className={`btn ${overrides.stormEnabled ? 'btn-accent' : 'btn-quiet'}`}
          aria-pressed={overrides.stormEnabled}
          onClick={() => update('stormEnabled', !overrides.stormEnabled)}
        >
          <span>
            {dict.simulationControls.stormToggle}:{' '}
            {overrides.stormEnabled ? dict.simulationControls.stormOn : dict.simulationControls.stormOff}
          </span>
        </button>
      </div>
    </section>
  );
}
