import { getActivityConfig } from '../config/activities';
import { DEFAULT_TIMEZONE, HOUR_MS } from '../config/cities';
import { THRESHOLDS } from '../config/thresholds';
import type {
  ActivityId,
  AlternativeImprovement,
  AlternativeSlot,
  DecisionResult,
  HourlyPoint,
} from '../types/forecast';
import { evaluateWindow, SEVERITY_RANK } from './decisionEngine';
import { floorToHourMs } from './time';

function describeImprovement(
  current: Omit<DecisionResult, 'alternative'>,
  candidate: Omit<DecisionResult, 'alternative'>,
): AlternativeImprovement {
  if (current.metrics.hasThunderstorm && !candidate.metrics.hasThunderstorm) {
    return { kind: 'no_storm', fromValue: current.metrics.worstWeatherCode, toValue: candidate.metrics.worstWeatherCode };
  }
  if (current.metrics.isFullDaylight === false && candidate.metrics.isFullDaylight === true) {
    return { kind: 'daylight', fromValue: 0, toValue: 1 };
  }

  // Pick the most impactful measurable improvement matching the current primary reason first.
  const primary = current.primaryReason.factor;
  if (
    primary === 'uvIndex' &&
    current.metrics.uvIndex !== null &&
    candidate.metrics.uvIndex !== null &&
    candidate.metrics.uvIndex < current.metrics.uvIndex
  ) {
    return {
      kind: 'lower_uv',
      fromValue: current.metrics.uvIndex,
      toValue: candidate.metrics.uvIndex,
    };
  }
  if (
    primary === 'usAqi' &&
    current.metrics.usAqi !== null &&
    candidate.metrics.usAqi !== null &&
    candidate.metrics.usAqi < current.metrics.usAqi
  ) {
    return {
      kind: 'lower_aqi',
      fromValue: current.metrics.usAqi,
      toValue: candidate.metrics.usAqi,
      unit: 'US AQI',
    };
  }
  if (
    (primary === 'precipitationProbability' || primary === 'weatherCode') &&
    current.metrics.peakRainProbability !== null &&
    candidate.metrics.peakRainProbability !== null &&
    candidate.metrics.peakRainProbability < current.metrics.peakRainProbability
  ) {
    return {
      kind: 'lower_rain',
      fromValue: current.metrics.peakRainProbability,
      toValue: candidate.metrics.peakRainProbability,
      unit: '%',
    };
  }
  if (
    primary === 'apparentTemperature' &&
    current.metrics.apparentTemperature !== null &&
    candidate.metrics.apparentTemperature !== null &&
    candidate.metrics.apparentTemperature < current.metrics.apparentTemperature
  ) {
    return {
      kind: 'cooler',
      fromValue: Math.round(current.metrics.apparentTemperature),
      toValue: Math.round(candidate.metrics.apparentTemperature),
      unit: '°C',
    };
  }
  if (
    primary === 'windSpeed' &&
    current.metrics.windSpeed !== null &&
    candidate.metrics.windSpeed !== null &&
    candidate.metrics.windSpeed < current.metrics.windSpeed
  ) {
    return {
      kind: 'calmer_wind',
      fromValue: Math.round(current.metrics.windSpeed),
      toValue: Math.round(candidate.metrics.windSpeed),
      unit: 'km/h',
    };
  }
  if (
    primary === 'humidity' &&
    current.metrics.humidity !== null &&
    candidate.metrics.humidity !== null &&
    candidate.metrics.humidity < current.metrics.humidity
  ) {
    return {
      kind: 'lower_humidity',
      fromValue: Math.round(current.metrics.humidity),
      toValue: Math.round(candidate.metrics.humidity),
      unit: '%',
    };
  }

  // Fallback checks in priority order
  if (
    current.metrics.uvIndex !== null &&
    candidate.metrics.uvIndex !== null &&
    candidate.metrics.uvIndex < current.metrics.uvIndex
  ) {
    return { kind: 'lower_uv', fromValue: current.metrics.uvIndex, toValue: candidate.metrics.uvIndex };
  }
  if (
    current.metrics.peakRainProbability !== null &&
    candidate.metrics.peakRainProbability !== null &&
    candidate.metrics.peakRainProbability < current.metrics.peakRainProbability
  ) {
    return {
      kind: 'lower_rain',
      fromValue: current.metrics.peakRainProbability,
      toValue: candidate.metrics.peakRainProbability,
      unit: '%',
    };
  }
  if (
    current.metrics.usAqi !== null &&
    candidate.metrics.usAqi !== null &&
    candidate.metrics.usAqi < current.metrics.usAqi
  ) {
    return {
      kind: 'lower_aqi',
      fromValue: current.metrics.usAqi,
      toValue: candidate.metrics.usAqi,
      unit: 'US AQI',
    };
  }
  if (
    current.metrics.apparentTemperature !== null &&
    candidate.metrics.apparentTemperature !== null &&
    candidate.metrics.apparentTemperature < current.metrics.apparentTemperature
  ) {
    return {
      kind: 'cooler',
      fromValue: Math.round(current.metrics.apparentTemperature),
      toValue: Math.round(candidate.metrics.apparentTemperature),
      unit: '°C',
    };
  }
  if (
    current.metrics.windSpeed !== null &&
    candidate.metrics.windSpeed !== null &&
    candidate.metrics.windSpeed < current.metrics.windSpeed
  ) {
    return {
      kind: 'calmer_wind',
      fromValue: Math.round(current.metrics.windSpeed),
      toValue: Math.round(candidate.metrics.windSpeed),
      unit: 'km/h',
    };
  }
  return {
    kind: 'lower_humidity',
    fromValue: current.metrics.humidity,
    toValue: candidate.metrics.humidity,
    unit: '%',
  };
}

/**
 * Search later hourly starts within the next 24 hours for a strictly better window.
 * Excludes any postponement/wait window (`avoid`) or incomplete window (`unknown`).
 * Ranks by: (1) severity rank, (2) caution count, (3) earliest start time.
 */
export function findBetterAlternative(
  activityId: ActivityId,
  pointMap: Map<number, HourlyPoint>,
  currentStartMs: number,
  current: Omit<DecisionResult, 'alternative'>,
  timeZone = DEFAULT_TIMEZONE,
): AlternativeSlot | null {
  const activity = getActivityConfig(activityId);
  if (!activity.supportsAlternative) return null;
  if (current.severity === 'good' && current.cautionCount === 0) return null;

  const baseHour = floorToHourMs(currentStartMs, timeZone);
  let best: Omit<DecisionResult, 'alternative'> | null = null;

  for (let offset = 1; offset <= THRESHOLDS.planning.alternativeLookaheadHours; offset += 1) {
    const candidateStartMs = baseHour + offset * HOUR_MS;
    const candidate = evaluateWindow(activityId, pointMap, candidateStartMs, timeZone);

    // Exclude avoid / postponement / storm / incomplete windows.
    if (candidate.severity === 'avoid' || candidate.severity === 'unknown' || candidate.isIncomplete) {
      continue;
    }

    // Must be strictly better than the current window.
    const currentRank = SEVERITY_RANK[current.severity];
    const candRank = SEVERITY_RANK[candidate.severity];
    const isStrictlyBetter =
      candRank < currentRank ||
      (candRank === currentRank && candidate.cautionCount < current.cautionCount);

    if (!isStrictlyBetter) continue;

    if (!best) {
      best = candidate;
      continue;
    }

    const bestRank = SEVERITY_RANK[best.severity];
    if (
      candRank < bestRank ||
      (candRank === bestRank && candidate.cautionCount < best.cautionCount)
    ) {
      best = candidate;
    }
  }

  if (!best) return null;

  return {
    startMs: best.startMs,
    endMs: best.endMs,
    verdictKey: best.verdictKey,
    severity: best.severity,
    cautionCount: best.cautionCount,
    improvement: describeImprovement(current, best),
  };
}
