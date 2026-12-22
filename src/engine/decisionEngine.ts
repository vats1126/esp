import { getActivityConfig } from '../config/activities';
import { DEFAULT_TIMEZONE, HOUR_MS } from '../config/cities';
import {
  getUsAqiCategory,
  getUvCategory,
  isThunderstormCode,
  isWetWeatherCode,
  roundUsAqi,
  THRESHOLDS,
} from '../config/thresholds';
import type {
  ActivityConfig,
  ActivityId,
  DecisionResult,
  FactorId,
  HourlyPoint,
  ReasonDetail,
  Severity,
  VerdictKey,
  WindowMetrics,
} from '../types/forecast';
import {
  getPrecipitationProbabilityTimestamps,
  getTouchedHourStarts,
  indexHourlyPoints,
} from './time';
import { findBetterAlternative } from './alternatives';

export const SEVERITY_RANK: Record<Severity, number> = {
  good: 0,
  caution: 1,
  avoid: 2,
  unknown: 3,
};

function emptyMetrics(startMs: number, durationHours: number): WindowMetrics {
  return {
    startMs,
    endMs: startMs + durationHours * HOUR_MS,
    durationHours,
    usAqi: null,
    usAqiAtMs: null,
    pm25: null,
    pm10: null,
    uvIndex: null,
    uvAtMs: null,
    apparentTemperature: null,
    tempAtMs: null,
    temperature: null,
    humidity: null,
    humidityAtMs: null,
    peakRainProbability: null,
    peakRainAtMs: null,
    windSpeed: null,
    windAtMs: null,
    hasThunderstorm: false,
    stormAtMs: null,
    hasWetWeatherCode: false,
    wetCode: null,
    wetCodeAtMs: null,
    isFullDaylight: null,
    firstDarkAtMs: null,
    worstWeatherCode: null,
  };
}

/**
 * Aggregate the worst relevant reading across every hour touched by [startMs, endMs).
 * Uses end-of-interval timestamps for `precipitationProbability` because Open-Meteo
 * reports probability over the preceding hour.
 * Peak hourly probability is computed via max() — NEVER summed.
 */
export function extractWindowMetrics(
  pointMap: Map<number, HourlyPoint>,
  startMs: number,
  durationHours: number,
  timeZone = DEFAULT_TIMEZONE,
): { metrics: WindowMetrics; hasAllPointHours: boolean; hasAllRainHours: boolean } {
  const touchedStarts = getTouchedHourStarts(startMs, durationHours, timeZone);
  const rainEndTimestamps = getPrecipitationProbabilityTimestamps(startMs, durationHours, timeZone);
  const metrics = emptyMetrics(startMs, durationHours);

  let hasAllPointHours = touchedStarts.length > 0;
  let allDaySeen = true;
  let anyDayKnown = false;
  let anyDarkSeen = false;

  for (const hourMs of touchedStarts) {
    const pt = pointMap.get(hourMs);
    if (!pt) {
      hasAllPointHours = false;
      allDaySeen = false;
      continue;
    }

    if (pt.usAqi !== null && pt.usAqi !== undefined) {
      const rounded = roundUsAqi(pt.usAqi);
      if (metrics.usAqi === null || rounded > metrics.usAqi) {
        metrics.usAqi = rounded;
        metrics.usAqiAtMs = hourMs;
      }
    }
    if (pt.pm25 !== null && pt.pm25 !== undefined) {
      metrics.pm25 = metrics.pm25 === null ? pt.pm25 : Math.max(metrics.pm25, pt.pm25);
    }
    if (pt.pm10 !== null && pt.pm10 !== undefined) {
      metrics.pm10 = metrics.pm10 === null ? pt.pm10 : Math.max(metrics.pm10, pt.pm10);
    }
    if (pt.uvIndex !== null && pt.uvIndex !== undefined) {
      if (metrics.uvIndex === null || pt.uvIndex > metrics.uvIndex) {
        metrics.uvIndex = pt.uvIndex;
        metrics.uvAtMs = hourMs;
      }
    }
    if (pt.apparentTemperature !== null && pt.apparentTemperature !== undefined) {
      if (
        metrics.apparentTemperature === null ||
        pt.apparentTemperature > metrics.apparentTemperature
      ) {
        metrics.apparentTemperature = pt.apparentTemperature;
        metrics.tempAtMs = hourMs;
      }
    }
    if (pt.temperature !== null && pt.temperature !== undefined) {
      metrics.temperature =
        metrics.temperature === null ? pt.temperature : Math.max(metrics.temperature, pt.temperature);
    }
    if (pt.humidity !== null && pt.humidity !== undefined) {
      if (metrics.humidity === null || pt.humidity > metrics.humidity) {
        metrics.humidity = pt.humidity;
        metrics.humidityAtMs = hourMs;
      }
    }
    if (pt.windSpeed !== null && pt.windSpeed !== undefined) {
      if (metrics.windSpeed === null || pt.windSpeed > metrics.windSpeed) {
        metrics.windSpeed = pt.windSpeed;
        metrics.windAtMs = hourMs;
      }
    }
    if (pt.weatherCode !== null && pt.weatherCode !== undefined) {
      if (isThunderstormCode(pt.weatherCode)) {
        if (!metrics.hasThunderstorm) {
          metrics.hasThunderstorm = true;
          metrics.stormAtMs = hourMs;
        }
        metrics.worstWeatherCode = pt.weatherCode;
      }
      if (isWetWeatherCode(pt.weatherCode)) {
        if (!metrics.hasWetWeatherCode) {
          metrics.hasWetWeatherCode = true;
          metrics.wetCode = pt.weatherCode;
          metrics.wetCodeAtMs = hourMs;
        }
        if (metrics.worstWeatherCode === null || !isThunderstormCode(metrics.worstWeatherCode)) {
          metrics.worstWeatherCode = pt.weatherCode;
        }
      } else if (metrics.worstWeatherCode === null) {
        metrics.worstWeatherCode = pt.weatherCode;
      }
    }

    if (pt.isDay === null || pt.isDay === undefined) {
      allDaySeen = false;
    } else {
      anyDayKnown = true;
      if (pt.isDay === 0) {
        anyDarkSeen = true;
        if (metrics.firstDarkAtMs === null) {
          metrics.firstDarkAtMs = hourMs;
        }
      }
    }
  }

  if (anyDarkSeen) {
    metrics.isFullDaylight = false;
  } else if (anyDayKnown && allDaySeen) {
    metrics.isFullDaylight = true;
  } else {
    metrics.isFullDaylight = null;
  }

  // Evaluate precipitation_probability at the END of each touched hourly interval.
  // Also track the interval start (endMs - HOUR_MS) for user-friendly explanation times.
  let hasAllRainHours = rainEndTimestamps.length > 0;
  for (const rainEndMs of rainEndTimestamps) {
    const pt = pointMap.get(rainEndMs);
    if (!pt || pt.precipitationProbability === null || pt.precipitationProbability === undefined) {
      hasAllRainHours = false;
      continue;
    }
    if (
      metrics.peakRainProbability === null ||
      pt.precipitationProbability > metrics.peakRainProbability
    ) {
      metrics.peakRainProbability = pt.precipitationProbability;
      metrics.peakRainAtMs = rainEndMs - HOUR_MS;
    }
  }

  return { metrics, hasAllPointHours, hasAllRainHours };
}

function getMissingFactors(
  activity: ActivityConfig,
  pointMap: Map<number, HourlyPoint>,
  startMs: number,
  durationHours: number,
  timeZone = DEFAULT_TIMEZONE,
): FactorId[] {
  const touchedStarts = getTouchedHourStarts(startMs, durationHours, timeZone);
  const rainEndTimestamps = getPrecipitationProbabilityTimestamps(startMs, durationHours, timeZone);
  const missing = new Set<FactorId>();

  for (const factor of activity.requiredFactors) {
    if (factor === 'precipitationProbability') {
      for (const endMs of rainEndTimestamps) {
        const pt = pointMap.get(endMs);
        if (!pt || pt.precipitationProbability === null || pt.precipitationProbability === undefined) {
          missing.add('precipitationProbability');
          break;
        }
      }
      continue;
    }
    for (const hourMs of touchedStarts) {
      const pt = pointMap.get(hourMs);
      if (!pt) {
        missing.add(factor);
        break;
      }
      const value = pt[factor];
      if (value === null || value === undefined) {
        missing.add(factor);
        break;
      }
    }
  }

  return Array.from(missing);
}

/**
 * Pure core evaluation for a single start time and activity, without searching alternatives.
 */
export function evaluateWindow(
  activityId: ActivityId,
  pointMap: Map<number, HourlyPoint>,
  startMs: number,
  timeZone = DEFAULT_TIMEZONE,
): Omit<DecisionResult, 'alternative'> {
  const activity = getActivityConfig(activityId);
  const endMs = startMs + activity.durationHours * HOUR_MS;
  const { metrics } = extractWindowMetrics(pointMap, startMs, activity.durationHours, timeZone);
  const missingFactors = getMissingFactors(
    activity,
    pointMap,
    startMs,
    activity.durationHours,
    timeZone,
  );

  const reasons: ReasonDetail[] = [];
  const overlayWarnings: ReasonDetail[] = [];

  // 1. Thunderstorm warning ALWAYS takes top priority across all six activities (including umbrella).
  if (metrics.hasThunderstorm) {
    reasons.push({
      id: 'storm_warning',
      factor: 'weatherCode',
      severity: 'avoid',
      source: 'wmo',
      value: metrics.worstWeatherCode,
      weatherCode: metrics.worstWeatherCode,
      thresholdLabel: 'WMO 95/96/97/99',
      atTimestampMs: metrics.stormAtMs,
    });
  }

  // Helper to evaluate serious outdoor overlay warnings when activity is NOT sustained outdoor (e.g. laundry).
  const checkOutdoorOverlays = () => {
    if (metrics.usAqi !== null && metrics.usAqi >= THRESHOLDS.aqi.unhealthyMin) {
      overlayWarnings.push({
        id:
          metrics.usAqi >= THRESHOLDS.aqi.hazardousMin
            ? 'aqi_hazardous'
            : metrics.usAqi >= THRESHOLDS.aqi.veryUnhealthyMin
              ? 'aqi_very_unhealthy'
              : 'aqi_unhealthy',
        factor: 'usAqi',
        severity: 'avoid',
        source: 'airnow',
        value: metrics.usAqi,
        unit: 'US AQI',
        aqiCategory: getUsAqiCategory(metrics.usAqi),
        thresholdLabel: `${THRESHOLDS.aqi.unhealthyMin}+`,
        atTimestampMs: metrics.usAqiAtMs,
        isAdvisoryOverlay: true,
      });
    }
    if (metrics.uvIndex !== null && metrics.uvIndex >= THRESHOLDS.uv.avoidMiddayMin) {
      overlayWarnings.push({
        id: 'uv_extreme_high',
        factor: 'uvIndex',
        severity: 'avoid',
        source: 'who',
        value: metrics.uvIndex,
        uvCategory: getUvCategory(metrics.uvIndex),
        thresholdLabel: `UV ${THRESHOLDS.uv.avoidMiddayMin}+`,
        atTimestampMs: metrics.uvAtMs,
        isAdvisoryOverlay: true,
      });
    }
    if (
      metrics.apparentTemperature !== null &&
      metrics.apparentTemperature >= THRESHOLDS.planning.heatAvoidC
    ) {
      overlayWarnings.push({
        id: 'heat_extreme',
        factor: 'apparentTemperature',
        severity: 'avoid',
        source: 'planning_rule',
        value: metrics.apparentTemperature,
        unit: '°C',
        thresholdLabel: `≥ ${THRESHOLDS.planning.heatAvoidC} °C`,
        atTimestampMs: metrics.tempAtMs,
        isAdvisoryOverlay: true,
      });
    }
  };

  if (activity.id === 'umbrella') {
    // Umbrella decision rules (storm already overrides above).
    if (!metrics.hasThunderstorm) {
      if (metrics.peakRainProbability !== null && metrics.peakRainProbability >= THRESHOLDS.planning.umbrellaTakePct) {
        reasons.push({
          id: 'umbrella_take',
          factor: 'precipitationProbability',
          severity: 'caution',
          source: 'planning_rule',
          value: metrics.peakRainProbability,
          unit: '%',
          thresholdLabel: `≥ ${THRESHOLDS.planning.umbrellaTakePct}%`,
          atTimestampMs: metrics.peakRainAtMs,
        });
      } else if (metrics.hasWetWeatherCode) {
        reasons.push({
          id: 'rain_code_active',
          factor: 'weatherCode',
          severity: 'caution',
          source: 'wmo',
          value: metrics.wetCode,
          weatherCode: metrics.wetCode,
          thresholdLabel: 'WMO rain/shower code',
          atTimestampMs: metrics.wetCodeAtMs,
        });
      } else if (
        metrics.peakRainProbability !== null &&
        metrics.peakRainProbability >= THRESHOLDS.planning.umbrellaConsiderPct
      ) {
        reasons.push({
          id: 'umbrella_consider',
          factor: 'precipitationProbability',
          severity: 'caution',
          source: 'planning_rule',
          value: metrics.peakRainProbability,
          unit: '%',
          thresholdLabel: `${THRESHOLDS.planning.umbrellaConsiderPct}–${THRESHOLDS.planning.umbrellaTakePct - 1}%`,
          atTimestampMs: metrics.peakRainAtMs,
        });
      } else if (metrics.peakRainProbability !== null && !missingFactors.includes('weatherCode')) {
        reasons.push({
          id: 'umbrella_unlikely',
          factor: 'precipitationProbability',
          severity: 'good',
          source: 'planning_rule',
          value: metrics.peakRainProbability,
          unit: '%',
          thresholdLabel: `< ${THRESHOLDS.planning.umbrellaConsiderPct}%`,
          atTimestampMs: metrics.peakRainAtMs,
        });
      }
    }

    if (metrics.windSpeed !== null && metrics.windSpeed >= THRESHOLDS.planning.windCautionKmh) {
      reasons.push({
        id: 'wind_umbrella_jacket',
        factor: 'windSpeed',
        severity: 'caution',
        source: 'planning_rule',
        value: metrics.windSpeed,
        unit: 'km/h',
        thresholdLabel: `≥ ${THRESHOLDS.planning.windCautionKmh} km/h`,
        atTimestampMs: metrics.windAtMs,
      });
    }

    checkOutdoorOverlays();
  } else if (activity.id === 'laundry') {
    // Clothes drying focuses ONLY on rain, weather code, humidity, and wind.
    if (metrics.peakRainProbability !== null) {
      if (metrics.peakRainProbability >= activity.rainAvoidPct) {
        reasons.push({
          id: 'rain_prob_high',
          factor: 'precipitationProbability',
          severity: 'avoid',
          source: 'planning_rule',
          value: metrics.peakRainProbability,
          unit: '%',
          thresholdLabel: `≥ ${activity.rainAvoidPct}%`,
          atTimestampMs: metrics.peakRainAtMs,
        });
      } else if (metrics.peakRainProbability >= activity.rainCautionPct) {
        reasons.push({
          id: 'rain_prob_caution',
          factor: 'precipitationProbability',
          severity: 'caution',
          source: 'planning_rule',
          value: metrics.peakRainProbability,
          unit: '%',
          thresholdLabel: `${activity.rainCautionPct}–${activity.rainAvoidPct - 1}%`,
          atTimestampMs: metrics.peakRainAtMs,
        });
      }
    }

    if (metrics.hasWetWeatherCode && !metrics.hasThunderstorm) {
      reasons.push({
        id: 'rain_code_active',
        factor: 'weatherCode',
        severity: 'avoid',
        source: 'wmo',
        value: metrics.wetCode,
        weatherCode: metrics.wetCode,
        thresholdLabel: 'WMO rain/shower code',
        atTimestampMs: metrics.wetCodeAtMs,
      });
    }

    if (
      metrics.humidity !== null &&
      metrics.humidity >= THRESHOLDS.planning.laundryHighHumidityPct
    ) {
      reasons.push({
        id: 'humidity_high_laundry',
        factor: 'humidity',
        severity: 'caution',
        source: 'planning_rule',
        value: metrics.humidity,
        unit: '%',
        thresholdLabel: `≥ ${THRESHOLDS.planning.laundryHighHumidityPct}%`,
        atTimestampMs: metrics.humidityAtMs,
      });
    }

    if (metrics.windSpeed !== null) {
      if (metrics.windSpeed >= THRESHOLDS.planning.windAvoidKmh) {
        reasons.push({
          id: 'wind_high',
          factor: 'windSpeed',
          severity: 'avoid',
          source: 'planning_rule',
          value: metrics.windSpeed,
          unit: 'km/h',
          thresholdLabel: `≥ ${THRESHOLDS.planning.windAvoidKmh} km/h`,
          atTimestampMs: metrics.windAtMs,
        });
      } else if (metrics.windSpeed >= THRESHOLDS.planning.windCautionKmh) {
        reasons.push({
          id: 'wind_caution',
          factor: 'windSpeed',
          severity: 'caution',
          source: 'planning_rule',
          value: metrics.windSpeed,
          unit: 'km/h',
          thresholdLabel: `≥ ${THRESHOLDS.planning.windCautionKmh} km/h`,
          atTimestampMs: metrics.windAtMs,
        });
      }
    }

    // Surface separate serious known outdoor warnings without affecting drying verdict.
    checkOutdoorOverlays();
  } else {
    // Sustained outdoor exposure activities: jogging, cricket, cycling, carwash.
    if (metrics.usAqi !== null) {
      const cat = getUsAqiCategory(metrics.usAqi);
      if (metrics.usAqi >= THRESHOLDS.aqi.hazardousMin) {
        reasons.push({
          id: 'aqi_hazardous',
          factor: 'usAqi',
          severity: 'avoid',
          source: 'airnow',
          value: metrics.usAqi,
          unit: 'US AQI',
          aqiCategory: cat,
          thresholdLabel: '301+',
          atTimestampMs: metrics.usAqiAtMs,
        });
      } else if (metrics.usAqi >= THRESHOLDS.aqi.veryUnhealthyMin) {
        reasons.push({
          id: 'aqi_very_unhealthy',
          factor: 'usAqi',
          severity: 'avoid',
          source: 'airnow',
          value: metrics.usAqi,
          unit: 'US AQI',
          aqiCategory: cat,
          thresholdLabel: '201–300',
          atTimestampMs: metrics.usAqiAtMs,
        });
      } else if (metrics.usAqi >= THRESHOLDS.aqi.unhealthyMin) {
        reasons.push({
          id: 'aqi_unhealthy',
          factor: 'usAqi',
          severity: 'avoid',
          source: 'airnow',
          value: metrics.usAqi,
          unit: 'US AQI',
          aqiCategory: cat,
          thresholdLabel: '151–200',
          atTimestampMs: metrics.usAqiAtMs,
        });
      } else if (metrics.usAqi >= THRESHOLDS.aqi.sensitiveMin) {
        reasons.push({
          id: 'aqi_sensitive',
          factor: 'usAqi',
          severity: 'caution',
          source: 'airnow',
          value: metrics.usAqi,
          unit: 'US AQI',
          aqiCategory: cat,
          thresholdLabel: '101–150',
          atTimestampMs: metrics.usAqiAtMs,
        });
      }
    }

    if (metrics.uvIndex !== null) {
      const uvCat = getUvCategory(metrics.uvIndex);
      if (metrics.uvIndex >= THRESHOLDS.uv.avoidMiddayMin) {
        reasons.push({
          id: 'uv_extreme_high',
          factor: 'uvIndex',
          severity: 'avoid',
          source: 'who',
          value: metrics.uvIndex,
          uvCategory: uvCat,
          thresholdLabel: `≥ ${THRESHOLDS.uv.avoidMiddayMin}`,
          atTimestampMs: metrics.uvAtMs,
        });
      } else if (metrics.uvIndex >= THRESHOLDS.uv.protectMin) {
        reasons.push({
          id: 'uv_moderate_high',
          factor: 'uvIndex',
          severity: 'caution',
          source: 'who',
          value: metrics.uvIndex,
          uvCategory: uvCat,
          thresholdLabel: `${THRESHOLDS.uv.protectMin}–${THRESHOLDS.uv.avoidMiddayMin - 1}`,
          atTimestampMs: metrics.uvAtMs,
        });
      }
    }

    if (activity.requiresDaylight && metrics.isFullDaylight === false) {
      reasons.push({
        id: 'daylight_missing',
        factor: 'isDay',
        severity: 'avoid',
        source: 'planning_rule',
        thresholdLabel: 'Full daylight (unlit ground)',
        atTimestampMs: metrics.firstDarkAtMs,
      });
    }

    if (metrics.apparentTemperature !== null) {
      if (metrics.apparentTemperature >= THRESHOLDS.planning.heatAvoidC) {
        reasons.push({
          id: 'heat_extreme',
          factor: 'apparentTemperature',
          severity: 'avoid',
          source: 'planning_rule',
          value: metrics.apparentTemperature,
          unit: '°C',
          thresholdLabel: `≥ ${THRESHOLDS.planning.heatAvoidC} °C`,
          atTimestampMs: metrics.tempAtMs,
        });
      } else if (metrics.apparentTemperature >= THRESHOLDS.planning.heatCautionC) {
        reasons.push({
          id: 'heat_caution',
          factor: 'apparentTemperature',
          severity: 'caution',
          source: 'planning_rule',
          value: metrics.apparentTemperature,
          unit: '°C',
          thresholdLabel: `≥ ${THRESHOLDS.planning.heatCautionC} °C`,
          atTimestampMs: metrics.tempAtMs,
        });
      }
    }

    if (metrics.windSpeed !== null) {
      if (metrics.windSpeed >= THRESHOLDS.planning.windAvoidKmh) {
        reasons.push({
          id: 'wind_high',
          factor: 'windSpeed',
          severity: 'avoid',
          source: 'planning_rule',
          value: metrics.windSpeed,
          unit: 'km/h',
          thresholdLabel: `≥ ${THRESHOLDS.planning.windAvoidKmh} km/h`,
          atTimestampMs: metrics.windAtMs,
        });
      } else if (metrics.windSpeed >= THRESHOLDS.planning.windCautionKmh) {
        reasons.push({
          id: 'wind_caution',
          factor: 'windSpeed',
          severity: 'caution',
          source: 'planning_rule',
          value: metrics.windSpeed,
          unit: 'km/h',
          thresholdLabel: `≥ ${THRESHOLDS.planning.windCautionKmh} km/h`,
          atTimestampMs: metrics.windAtMs,
        });
      }
    }

    if (metrics.peakRainProbability !== null) {
      if (metrics.peakRainProbability >= activity.rainAvoidPct) {
        reasons.push({
          id: 'rain_prob_high',
          factor: 'precipitationProbability',
          severity: 'avoid',
          source: 'planning_rule',
          value: metrics.peakRainProbability,
          unit: '%',
          thresholdLabel: `≥ ${activity.rainAvoidPct}%`,
          atTimestampMs: metrics.peakRainAtMs,
        });
      } else if (metrics.peakRainProbability >= activity.rainCautionPct) {
        reasons.push({
          id: 'rain_prob_caution',
          factor: 'precipitationProbability',
          severity: 'caution',
          source: 'planning_rule',
          value: metrics.peakRainProbability,
          unit: '%',
          thresholdLabel: `${activity.rainCautionPct}–${activity.rainAvoidPct - 1}%`,
          atTimestampMs: metrics.peakRainAtMs,
        });
      }
    }

    if (metrics.hasWetWeatherCode && !metrics.hasThunderstorm) {
      reasons.push({
        id: 'rain_code_active',
        factor: 'weatherCode',
        severity: 'caution',
        source: 'wmo',
        value: metrics.wetCode,
        weatherCode: metrics.wetCode,
        thresholdLabel: 'WMO rain/shower code',
        atTimestampMs: metrics.wetCodeAtMs,
      });
    }
  }

  // Sort reasons so avoid comes before caution before good, and storm is always first.
  const priorityOrder = (r: ReasonDetail): number => {
    if (r.id === 'storm_warning') return -10;
    if (r.severity === 'avoid') {
      if (r.factor === 'usAqi') return 1;
      if (r.factor === 'uvIndex') return 2;
      if (r.factor === 'precipitationProbability' || r.factor === 'weatherCode') return 3;
      if (r.factor === 'isDay') return 4;
      return 5;
    }
    if (r.severity === 'caution') {
      if (r.id === 'umbrella_take') return 10;
      if (r.factor === 'weatherCode') return 11;
      if (r.id === 'umbrella_consider') return 12;
      return 15;
    }
    return 30;
  };
  reasons.sort((a, b) => priorityOrder(a) - priorityOrder(b));

  const hasAvoid = reasons.some((r) => r.severity === 'avoid');
  const cautionCount = reasons.filter((r) => r.severity === 'caution').length;
  const isIncomplete = missingFactors.length > 0;

  let verdictKey: VerdictKey;
  let severity: Severity;

  if (activity.id === 'umbrella') {
    if (metrics.hasThunderstorm) {
      verdictKey = 'umbrella_storm_override';
      severity = 'avoid';
    } else if (
      (metrics.peakRainProbability !== null &&
        metrics.peakRainProbability >= THRESHOLDS.planning.umbrellaTakePct) ||
      metrics.hasWetWeatherCode
    ) {
      verdictKey = 'umbrella_take';
      severity = 'caution';
    } else if (
      metrics.peakRainProbability !== null &&
      metrics.peakRainProbability >= THRESHOLDS.planning.umbrellaConsiderPct
    ) {
      verdictKey = 'umbrella_consider';
      severity = 'caution';
    } else if (isIncomplete) {
      verdictKey = 'insufficient_data';
      severity = 'unknown';
    } else {
      verdictKey = 'umbrella_unlikely';
      severity = 'good';
    }
  } else {
    if (hasAvoid) {
      const onlyRainOrLaundryAvoid =
        activity.id === 'laundry' ||
        reasons
          .filter((r) => r.severity === 'avoid')
          .every((r) => r.id === 'rain_prob_high' || r.id === 'rain_code_active');
      verdictKey = onlyRainOrLaundryAvoid && !metrics.hasThunderstorm ? 'wait' : 'postpone';
      severity = 'avoid';
    } else if (isIncomplete) {
      // Suppress confident favourable answers when required factors are missing.
      verdictKey = 'insufficient_data';
      severity = 'unknown';
    } else if (cautionCount > 0) {
      verdictKey = 'go_with_caution';
      severity = 'caution';
    } else {
      verdictKey = 'go_ahead';
      severity = 'good';
    }
  }

  let primaryReason: ReasonDetail;
  if (reasons.length > 0) {
    primaryReason = reasons[0];
  } else if (isIncomplete) {
    primaryReason = {
      id: 'missing_data',
      factor: missingFactors[0] ?? 'window',
      severity: 'unknown',
      source: 'planning_rule',
      atTimestampMs: startMs,
    };
  } else {
    primaryReason = {
      id: 'all_clear',
      factor: 'window',
      severity: 'good',
      source: 'planning_rule',
      atTimestampMs: startMs,
    };
  }

  return {
    activityId: activity.id,
    startMs,
    endMs,
    durationHours: activity.durationHours,
    verdictKey,
    severity,
    primaryReason,
    reasons,
    overlayWarnings,
    missingFactors,
    metrics,
    cautionCount,
    hasStormOverride: metrics.hasThunderstorm,
    isIncomplete,
    hasAnyCompleteWindow: !isIncomplete,
  };
}

/**
 * Full decision evaluation including 24-hour alternative slot search when supported.
 */
export function evaluateActivityDecision(
  activityId: ActivityId,
  points: readonly HourlyPoint[],
  startMs: number,
  timeZone = DEFAULT_TIMEZONE,
): DecisionResult {
  const pointMap = indexHourlyPoints(points);
  const base = evaluateWindow(activityId, pointMap, startMs, timeZone);
  const activity = getActivityConfig(activityId);

  const alternative =
    activity.supportsAlternative && !base.isIncomplete
      ? findBetterAlternative(activityId, pointMap, startMs, base, timeZone)
      : activity.supportsAlternative && base.hasStormOverride
        ? findBetterAlternative(activityId, pointMap, startMs, base, timeZone)
        : null;

  return {
    ...base,
    alternative,
  };
}
