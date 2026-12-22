import type { AqiCategoryKey, UvCategoryKey } from '../types/forecast';

/**
 * Version-one planning preferences and public reference bands.
 * All planning rule numbers below are explicitly adjustable design assumptions,
 * NOT government mandates or medical advice.
 */
export const THRESHOLDS = {
  // Public reference: AirNow US AQI bands (rounded to nearest integer once)
  aqi: {
    goodMax: 50,
    moderateMax: 100,
    sensitiveMin: 101,
    sensitiveMax: 150,
    unhealthyMin: 151,
    unhealthyMax: 200,
    veryUnhealthyMin: 201,
    veryUnhealthyMax: 300,
    hazardousMin: 301,
  },
  // Public reference: WHO UV Index guidance
  uv: {
    protectMin: 3,
    highMin: 6,
    avoidMiddayMin: 8,
    extremeMin: 11,
  },
  // App planning assumptions (adjustable v1 design preferences)
  planning: {
    heatCautionC: 32,
    heatAvoidC: 38,
    windCautionKmh: 25,
    windAvoidKmh: 40,
    laundryHighHumidityPct: 80,
    outdoorRainCautionPct: 30,
    outdoorRainAvoidPct: 60,
    laundryRainCautionPct: 20,
    laundryRainAvoidPct: 40,
    umbrellaConsiderPct: 20,
    umbrellaTakePct: 40,
    alternativeLookaheadHours: 24,
  },
} as const;

/**
 * WMO Weather interpretation codes indicating a thunderstorm forecast.
 * Per brief: treat 95, 96, 97, and 99 as thunderstorm forecasts.
 */
export const THUNDERSTORM_CODES: ReadonlySet<number> = new Set([95, 96, 97, 99]);

/**
 * WMO Weather codes representing active rain, drizzle, showers, freezing rain, or snow/sleet.
 * Prevents contradictory dry-weather advice when precipitation probability is low.
 */
export const WET_WEATHER_CODES: ReadonlySet<number> = new Set([
  51, 53, 55, 56, 57, // Drizzle / freezing drizzle
  61, 63, 65, 66, 67, // Rain / freezing rain
  71, 73, 75, 77,     // Snow / grains
  80, 81, 82,         // Rain showers
  85, 86,             // Snow showers
  95, 96, 97, 99,     // Thunderstorms
]);

export function roundUsAqi(value: number): number {
  return Math.round(value);
}

export function getUsAqiCategory(roundedAqi: number): AqiCategoryKey {
  if (roundedAqi <= THRESHOLDS.aqi.goodMax) return 'good';
  if (roundedAqi <= THRESHOLDS.aqi.moderateMax) return 'moderate';
  if (roundedAqi <= THRESHOLDS.aqi.sensitiveMax) return 'sensitive';
  if (roundedAqi <= THRESHOLDS.aqi.unhealthyMax) return 'unhealthy';
  if (roundedAqi <= THRESHOLDS.aqi.veryUnhealthyMax) return 'very_unhealthy';
  return 'hazardous';
}

export function getUvCategory(uv: number): UvCategoryKey {
  if (uv < THRESHOLDS.uv.protectMin) return 'low';
  if (uv < THRESHOLDS.uv.highMin) return 'moderate';
  if (uv < THRESHOLDS.uv.avoidMiddayMin) return 'high';
  if (uv < THRESHOLDS.uv.extremeMin) return 'very_high';
  return 'extreme';
}

export function isThunderstormCode(code: number | null | undefined): boolean {
  return code !== null && code !== undefined && THUNDERSTORM_CODES.has(code);
}

export function isWetWeatherCode(code: number | null | undefined): boolean {
  return code !== null && code !== undefined && WET_WEATHER_CODES.has(code);
}
