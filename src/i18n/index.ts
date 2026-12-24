import { en, type Dictionary } from './en';
import { kn } from './kn';
import type { LanguageCode, ReasonDetail } from '../types/forecast';
import { formatTimeShort } from '../engine/time';
import {
  formatAqiValue,
  formatHumidityValue,
  formatRainValue,
  formatTempValue,
  formatUvValue,
  formatWindValue,
} from '../utils/formatters';

export type { Dictionary };

const DICTIONARIES: Record<LanguageCode, Dictionary> = {
  en,
  kn,
};

export function getDictionary(lang: LanguageCode): Dictionary {
  return DICTIONARIES[lang] ?? en;
}

export function describeWeatherCode(code: number | null | undefined, dict: Dictionary): string {
  if (code === null || code === undefined) return dict.weatherCodes.unknown;
  if (code === 0) return dict.weatherCodes.clear;
  if (code >= 1 && code <= 3) return dict.weatherCodes.partlyCloudy;
  if (code === 45 || code === 48) return dict.weatherCodes.fog;
  if (code >= 51 && code <= 57) return dict.weatherCodes.drizzle;
  if (code >= 61 && code <= 67) return dict.weatherCodes.rain;
  if (code >= 71 && code <= 77) return dict.weatherCodes.snow;
  if (code >= 80 && code <= 82) return dict.weatherCodes.showers;
  if (code >= 85 && code <= 86) return dict.weatherCodes.snow;
  if (code === 95 || code === 96 || code === 97 || code === 99) return dict.weatherCodes.thunderstorm;
  return `WMO ${code}`;
}

export function formatReasonText(
  reason: ReasonDetail,
  dict: Dictionary,
  timeZone: string,
  lang: LanguageCode,
): string {
  const timeLabel =
    reason.atTimestampMs !== null && reason.atTimestampMs !== undefined
      ? formatTimeShort(reason.atTimestampMs, timeZone, lang)
      : '';

  switch (reason.id) {
    case 'storm_warning':
      return dict.reasons.stormWarning(timeLabel, reason.weatherCode ?? reason.value ?? null);
    case 'aqi_hazardous':
    case 'aqi_very_unhealthy':
    case 'aqi_unhealthy':
      return dict.reasons.aqi(
        reason.value ?? 0,
        reason.aqiCategory ? dict.aqiCategories[reason.aqiCategory] : '',
        timeLabel,
      );
    case 'aqi_sensitive':
      return `${dict.reasons.aqi(
        reason.value ?? 0,
        reason.aqiCategory ? dict.aqiCategories[reason.aqiCategory] : '',
        timeLabel,
      )} ${dict.reasons.aqiSensitiveNote}`;
    case 'uv_extreme_high':
      return dict.reasons.uvAvoid(
        reason.value ?? 0,
        reason.uvCategory ? dict.uvCategories[reason.uvCategory] : '',
        timeLabel,
      );
    case 'uv_moderate_high':
      return dict.reasons.uvProtect(
        reason.value ?? 0,
        reason.uvCategory ? dict.uvCategories[reason.uvCategory] : '',
        timeLabel,
      );
    case 'uv_low':
      return dict.reasons.uvLowNote(reason.value ?? 0);
    case 'heat_extreme':
      return dict.reasons.heatAvoid(reason.value ?? 0, timeLabel);
    case 'heat_caution':
      return dict.reasons.heatCaution(reason.value ?? 0, timeLabel);
    case 'wind_high':
      return dict.reasons.windAvoid(reason.value ?? 0, timeLabel);
    case 'wind_caution':
      return dict.reasons.windCaution(reason.value ?? 0, timeLabel);
    case 'wind_umbrella_jacket':
      return dict.reasons.windUmbrellaJacket(reason.value ?? 0, timeLabel);
    case 'rain_prob_high':
      return dict.reasons.rainHigh(reason.value ?? 0, timeLabel);
    case 'rain_prob_caution':
      return dict.reasons.rainCaution(reason.value ?? 0, timeLabel);
    case 'rain_prob_low':
      return dict.reasons.rainLow(reason.value ?? 0);
    case 'rain_code_active':
      return dict.reasons.rainCodeActive(reason.weatherCode ?? reason.value ?? null, timeLabel);
    case 'humidity_high_laundry':
      return dict.reasons.humidityHigh(reason.value ?? 0, timeLabel);
    case 'daylight_missing':
      return dict.reasons.daylightMissing(timeLabel);
    case 'umbrella_take':
      return dict.reasons.umbrellaTake(reason.value ?? 0, timeLabel);
    case 'umbrella_consider':
      return dict.reasons.umbrellaConsider(reason.value ?? 0, timeLabel);
    case 'umbrella_unlikely':
      return dict.reasons.umbrellaUnlikely(reason.value ?? 0);
    case 'missing_data':
      return dict.reasons.missingData;
    case 'all_clear':
    case 'aqi_good_moderate':
    default:
      return dict.reasons.allClear;
  }
}

export function formatMeasuredValue(reason: ReasonDetail, dict: Dictionary): string {
  if (reason.id === 'daylight_missing') return dict.metricsLabels.daylightNo;
  if (reason.id === 'storm_warning' || reason.id === 'rain_code_active') {
    return `${describeWeatherCode(reason.weatherCode ?? reason.value ?? null, dict)} (${reason.weatherCode ?? reason.value ?? '?'})`;
  }
  if (reason.value === null || reason.value === undefined) return dict.whyNoData;
  if (reason.factor === 'uvIndex') return formatUvValue(reason.value) ?? dict.whyNoData;
  if (reason.factor === 'usAqi' || reason.unit === 'US AQI') {
    const aqi = formatAqiValue(reason.value);
    return aqi ? `${aqi} US AQI` : dict.whyNoData;
  }
  if (reason.factor === 'precipitationProbability') return formatRainValue(reason.value) ?? dict.whyNoData;
  if (reason.factor === 'humidity') return formatHumidityValue(reason.value) ?? dict.whyNoData;
  if (reason.unit === '%') return formatRainValue(reason.value) ?? dict.whyNoData;
  if (reason.unit === '°C') return formatTempValue(reason.value) ?? dict.whyNoData;
  if (reason.unit === 'km/h') return formatWindValue(reason.value) ?? dict.whyNoData;
  return formatUvValue(reason.value) ?? dict.whyNoData;
}
