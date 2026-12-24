import { useState, type ReactNode } from 'react';
import {
  ChevronDown,
  ChevronUp,
  CloudRain,
  Droplets,
  Gauge,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import { getUsAqiCategory, getUvCategory, roundUsAqi, THRESHOLDS } from '../config/thresholds';
import { formatIntervalLabel } from '../engine/time';
import { describeWeatherCode, type Dictionary } from '../i18n';
import type { DecisionResult, FactorId, ForecastPhase, LanguageCode } from '../types/forecast';
import {
  formatAqiValue,
  formatHumidityValue,
  formatPmValue,
  formatRainValue,
  formatTempValue,
  formatUvValue,
  formatWindValue,
} from '../utils/formatters';

interface ConditionsRailProps {
  dict: Dictionary;
  lang: LanguageCode;
  decision: DecisionResult;
  phase: ForecastPhase;
  timeZone: string;
}

type BadgeTone = 'good' | 'caution' | 'avoid' | 'neutral';

interface ConditionRowItem {
  id: string;
  factor: FactorId;
  icon: ReactNode;
  label: string;
  valueText: string | null;
  categoryText?: string;
  tone?: BadgeTone;
}

function aqiTone(roundedAqi: number): BadgeTone {
  // Moderate US AQI MUST get amber/neutral treatment — NEVER green!
  if (roundedAqi <= THRESHOLDS.aqi.goodMax) return 'good';
  if (roundedAqi <= THRESHOLDS.aqi.sensitiveMax) return 'caution';
  return 'avoid';
}

function uvTone(uv: number): BadgeTone {
  if (uv < THRESHOLDS.uv.protectMin) return 'good';
  if (uv < THRESHOLDS.uv.avoidMiddayMin) return 'caution';
  return 'avoid';
}

function rainTone(rainPct: number, activityId: DecisionResult['activityId']): BadgeTone {
  const avoidAt = activityId === 'laundry' ? 40 : activityId === 'umbrella' ? 40 : 60;
  const cautionAt = activityId === 'laundry' || activityId === 'umbrella' ? 20 : 30;
  if (rainPct >= avoidAt) return activityId === 'umbrella' ? 'caution' : 'avoid';
  if (rainPct >= cautionAt) return 'caution';
  return 'good';
}

export function ConditionsRail({
  dict,
  lang,
  decision,
  phase,
  timeZone,
}: ConditionsRailProps) {
  const [allOpen, setAllOpen] = useState(false);

  if (phase === 'loading') {
    return (
      <aside className="conditions-rail" aria-label={dict.conditionsHeading} aria-busy="true">
        <div className="conditions-header">
          <h2>{dict.conditionsHeading}</h2>
        </div>
        <div className="skeleton-block skeleton-row" aria-hidden="true" />
        <div className="skeleton-block skeleton-row" aria-hidden="true" />
        <div className="skeleton-block skeleton-row" aria-hidden="true" />
        <div className="skeleton-block skeleton-row" aria-hidden="true" />
      </aside>
    );
  }

  const m = decision.metrics;
  const periodLabel = formatIntervalLabel(decision.startMs, decision.endMs, timeZone, lang);

  const uvItem: ConditionRowItem = {
    id: 'uv',
    factor: 'uvIndex',
    icon: <Sun size={17} aria-hidden="true" />,
    label: dict.metricsLabels.uvIndex,
    valueText: formatUvValue(m.uvIndex),
    categoryText: m.uvIndex !== null ? dict.uvCategories[getUvCategory(m.uvIndex)] : undefined,
    tone: m.uvIndex !== null ? uvTone(m.uvIndex) : undefined,
  };

  const aqiRounded = m.usAqi !== null ? roundUsAqi(m.usAqi) : null;
  const aqiItem: ConditionRowItem = {
    id: 'aqi',
    factor: 'usAqi',
    icon: <Gauge size={17} aria-hidden="true" />,
    label: dict.metricsLabels.usAqi,
    valueText: formatAqiValue(m.usAqi),
    categoryText: aqiRounded !== null ? dict.aqiCategories[getUsAqiCategory(aqiRounded)] : undefined,
    tone: aqiRounded !== null ? aqiTone(aqiRounded) : undefined,
  };

  const rainItem: ConditionRowItem = {
    id: 'rain',
    factor: 'precipitationProbability',
    icon: <CloudRain size={17} aria-hidden="true" />,
    label: dict.metricsLabels.peakRain,
    valueText: formatRainValue(m.peakRainProbability),
    tone: m.peakRainProbability !== null ? rainTone(m.peakRainProbability, decision.activityId) : undefined,
  };

  const tempItem: ConditionRowItem = {
    id: 'temp',
    factor: 'apparentTemperature',
    icon: <Thermometer size={17} aria-hidden="true" />,
    label: dict.metricsLabels.feelsLike,
    valueText: formatTempValue(m.apparentTemperature),
    tone:
      m.apparentTemperature === null
        ? undefined
        : m.apparentTemperature >= THRESHOLDS.planning.heatAvoidC
          ? 'avoid'
          : m.apparentTemperature >= THRESHOLDS.planning.heatCautionC
            ? 'caution'
            : 'neutral',
  };

  const humidityItem: ConditionRowItem = {
    id: 'humidity',
    factor: 'humidity',
    icon: <Droplets size={17} aria-hidden="true" />,
    label: dict.metricsLabels.humidity,
    valueText: formatHumidityValue(m.humidity),
    tone:
      m.humidity === null
        ? undefined
        : m.humidity >= THRESHOLDS.planning.laundryHighHumidityPct
          ? 'caution'
          : 'neutral',
  };

  const windItem: ConditionRowItem = {
    id: 'wind',
    factor: 'windSpeed',
    icon: <Wind size={17} aria-hidden="true" />,
    label: dict.metricsLabels.wind,
    valueText: formatWindValue(m.windSpeed),
    tone:
      m.windSpeed === null
        ? undefined
        : m.windSpeed >= THRESHOLDS.planning.windAvoidKmh
          ? 'avoid'
          : m.windSpeed >= THRESHOLDS.planning.windCautionKmh
            ? 'caution'
            : 'neutral',
  };

  // Activity-specific priority order, always moving the main cause to the VERY TOP.
  let ordered: ConditionRowItem[];
  if (decision.activityId === 'laundry') {
    ordered = [rainItem, humidityItem, windItem, uvItem, aqiItem, tempItem];
  } else if (decision.activityId === 'umbrella') {
    ordered = [rainItem, windItem, tempItem, humidityItem, uvItem, aqiItem];
  } else {
    ordered = [uvItem, aqiItem, rainItem, tempItem, windItem, humidityItem];
  }

  const primaryFactor = decision.primaryReason.factor;
  const primaryIdx = ordered.findIndex((item) => item.factor === primaryFactor);
  if (primaryIdx > 0) {
    const [top] = ordered.splice(primaryIdx, 1);
    ordered = [top, ...ordered];
  }

  // Show top 4 readings (3–5 spec); remaining measurements go inside "All readings".
  const topItems = ordered.slice(0, 4);
  const extraItems = [
    ...ordered.slice(4).map((item) => ({
      key: item.id,
      label: item.label,
      value: item.valueText ?? dict.whyNoData,
    })),
    {
      key: 'condition',
      label: dict.metricsLabels.weatherCode,
      value: describeWeatherCode(m.worstWeatherCode, dict),
    },
    {
      key: 'pm25',
      label: dict.metricsLabels.pm25,
      value: formatPmValue(m.pm25) ?? dict.whyNoData,
    },
    {
      key: 'pm10',
      label: dict.metricsLabels.pm10,
      value: formatPmValue(m.pm10) ?? dict.whyNoData,
    },
    {
      key: 'actualTemp',
      label: dict.metricsLabels.temperature,
      value: formatTempValue(m.temperature) ?? dict.whyNoData,
    },
    ...(decision.activityId === 'cricket'
      ? [
          {
            key: 'daylight',
            label: dict.metricsLabels.daylight,
            value:
              m.isFullDaylight === null
                ? dict.whyNoData
                : m.isFullDaylight
                  ? dict.metricsLabels.daylightYes
                  : dict.metricsLabels.daylightNo,
          },
        ]
      : []),
  ];

  return (
    <aside className="conditions-rail" aria-label={dict.conditionsHeading}>
      <div className="conditions-header">
        <h2>{dict.conditionsHeading}</h2>
        <p className="conditions-period reading">{periodLabel}</p>
      </div>

      <dl className="condition-list reading">
        {topItems.map((item) => (
          <div key={item.id} className="condition-item">
            <dt className="condition-left">
              {item.icon}
              <span>{item.label}</span>
            </dt>
            <dd className="condition-right" style={{ margin: 0 }}>
              <span className={item.valueText ? 'condition-value' : 'condition-value-missing'}>
                {item.valueText ?? dict.whyNoData}
              </span>
              {item.categoryText && item.tone && (
                <span className={`condition-cat condition-cat-${item.tone}`}>
                  {item.categoryText}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>

      <button
        type="button"
        className="btn-link all-readings-toggle"
        aria-expanded={allOpen}
        aria-controls="all-readings-panel"
        onClick={() => setAllOpen((prev) => !prev)}
      >
        {allOpen ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
        <span>{allOpen ? dict.allReadingsHide : dict.allReadingsShow}</span>
      </button>

      {allOpen && (
        <dl id="all-readings-panel" className="all-readings-list reading">
          {extraItems.map((row) => (
            <div key={row.key} className="all-reading-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </aside>
  );
}
