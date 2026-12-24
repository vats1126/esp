import { DEFAULT_CITY, HOUR_MS } from '../config/cities';
import type { ForecastBundle, HourlyPoint } from '../types/forecast';

/**
 * Fixed fictional Mysuru daytime scenario specified in Prompt 3.
 * Base start time: 2026-12-23 10:00 IST (04:30 UTC).
 * Daylight: 06:00–17:59 IST (`isDay = 1`), overnight: 18:00–05:59 IST (`isDay = 0`).
 *
 * First 3 hourly intervals from 10 am (10:00, 11:00, 12:00 IST; rain end-timestamps 11:00, 12:00, 13:00 IST):
 * - UV: 9
 * - US AQI: 45
 * - Rain probability: 5%
 * - Humidity: 50%
 * - Feels-like temperature: 28°C
 * - Wind: 10 km/h
 * - Weather: clear (code 0)
 *
 * 13:00–15:59 IST: UV 6
 * 16:00–17:59 IST: UV 2
 * Overnight: UV 0
 * Generates 48 hours of data from 10:00 IST through the following day.
 */
export const SIMULATION_START_MS = Date.UTC(2026, 11, 23, 4, 30, 0); // 10:00 AM IST

export interface SimulationOverrides {
  usAqi: number;
  uvIndex: number;
  rainProbability: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  stormEnabled: boolean;
}

export const DEFAULT_SIMULATION_OVERRIDES: SimulationOverrides = {
  usAqi: 45,
  uvIndex: 9,
  rainProbability: 5,
  apparentTemperature: 28,
  humidity: 50,
  windSpeed: 10,
  stormEnabled: false,
};

function istHourFromTimestamp(timestampMs: number): number {
  // IST is fixed UTC+05:30 with no DST.
  const istMs = timestampMs + 5.5 * HOUR_MS;
  return new Date(istMs).getUTCHours();
}

export function buildSimulationPoints(
  overrides: SimulationOverrides = DEFAULT_SIMULATION_OVERRIDES,
): HourlyPoint[] {
  const points: HourlyPoint[] = [];
  // Generate 49 points (0..48h) so a 3-hour window starting late next day still has end-of-interval rain probability.
  for (let i = 0; i <= 48; i += 1) {
    const timestampMs = SIMULATION_START_MS + i * HOUR_MS;
    const istHour = istHourFromTimestamp(timestampMs);
    const isDay = istHour >= 6 && istHour < 18 ? 1 : 0;

    let uvIndex: number;
    if (isDay === 0) {
      uvIndex = 0;
    } else if (istHour >= 10 && istHour <= 12) {
      uvIndex = i < 3 ? overrides.uvIndex : 9;
    } else if (istHour >= 13 && istHour <= 15) {
      uvIndex = 6;
    } else if (istHour >= 16 && istHour < 18) {
      uvIndex = 2;
    } else {
      uvIndex = 2;
    }

    // Point-in-time overrides apply to the first 3 hours starting 10 am: i = 0 (10:00), 1 (11:00), 2 (12:00).
    const inFirstThreeStarts = i >= 0 && i < 3;
    // End-of-interval precipitation probability covers preceding hour, so the first 3 intervals
    // (10–11, 11–12, 12–13) correspond to i = 1 (11:00), 2 (12:00), 3 (13:00).
    const inFirstThreeRainEnds = i >= 1 && i <= 3;

    const usAqi = inFirstThreeStarts ? overrides.usAqi : 45;
    const apparentTemperature = inFirstThreeStarts ? overrides.apparentTemperature : 27;
    const humidity = inFirstThreeStarts ? overrides.humidity : 50;
    const windSpeed = inFirstThreeStarts ? overrides.windSpeed : 10;
    const precipitationProbability = inFirstThreeRainEnds ? overrides.rainProbability : 5;

    let weatherCode = 0; // Clear sky
    if (inFirstThreeStarts) {
      if (overrides.stormEnabled) {
        weatherCode = 95; // Thunderstorm
      } else if (overrides.rainProbability >= 60) {
        weatherCode = 63; // Moderate rain
      } else if (overrides.rainProbability >= 40) {
        weatherCode = 61; // Light rain
      } else {
        weatherCode = 0; // Clear sky — ensures resetting clears contradictory codes
      }
    }

    points.push({
      timestampMs,
      temperature: apparentTemperature - 1,
      apparentTemperature,
      humidity,
      precipitationProbability,
      windSpeed,
      weatherCode,
      isDay,
      usAqi,
      pm25: Math.round(usAqi * 0.25),
      pm10: Math.round(usAqi * 0.55),
      uvIndex,
    });
  }

  return points;
}

export function buildSimulationBundle(
  overrides: SimulationOverrides = DEFAULT_SIMULATION_OVERRIDES,
): ForecastBundle {
  return {
    location: DEFAULT_CITY,
    timezone: DEFAULT_CITY.timezone,
    mode: 'sample',
    phase: 'ready',
    points: buildSimulationPoints(overrides),
    weatherStatus: { state: 'ready', fetchedAtMs: SIMULATION_START_MS },
    airStatus: { state: 'ready', fetchedAtMs: SIMULATION_START_MS },
    lastFetchedAtMs: SIMULATION_START_MS,
  };
}
