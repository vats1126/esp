import {
  DEFAULT_CITY,
  DEFAULT_TIMEZONE,
  FORECAST_DAYS,
  REQUEST_TIMEOUT_MS,
} from '../config/cities';
import type {
  CityLocation,
  HourlyPoint,
  ProviderStatus,
} from '../types/forecast';

export const OPEN_METEO_GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
export const OPEN_METEO_WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';
export const OPEN_METEO_AIR_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

export interface WeatherSeriesPoint {
  timestampMs: number;
  temperature: number | null;
  apparentTemperature: number | null;
  humidity: number | null;
  precipitationProbability: number | null;
  windSpeed: number | null;
  weatherCode: number | null;
  isDay: number | null;
}

export interface AirSeriesPoint {
  timestampMs: number;
  usAqi: number | null;
  pm25: number | null;
  pm10: number | null;
  uvIndex: number | null;
}

export class ProviderError extends Error {
  code: NonNullable<ProviderStatus['errorCode']>;

  constructor(code: NonNullable<ProviderStatus['errorCode']>, message: string) {
    super(message);
    this.name = 'ProviderError';
    this.code = code;
  }
}

function asNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  return null;
}

function normalizeUnit(unit: unknown): string {
  if (typeof unit !== 'string') return '';
  // Normalize Greek mu (U+03BC) and micro sign (U+00B5) for PM unit checks.
  return unit.trim().replace(/\u03bc/g, '\u00b5').toLowerCase();
}

export function normalizeCityQuery(raw: string): string {
  const trimmed = raw.trim();
  const lower = trimmed.toLowerCase();
  // Open-Meteo GeoNames search for "Mysore" returns "Mysore Airport" rather than Mysuru city.
  if (lower === 'mysore' || lower === 'mysore city' || lower === 'mysuru city') {
    return 'Mysuru';
  }
  return trimmed;
}

export function buildGeocodeUrl(query: string): string {
  const normalized = normalizeCityQuery(query);
  const params = new URLSearchParams({
    name: normalized,
    countryCode: 'IN',
    count: '6',
    language: 'en',
    format: 'json',
  });
  return `${OPEN_METEO_GEOCODE_URL}?${params.toString()}`;
}

export function buildWeatherUrl(
  latitude: number,
  longitude: number,
  timezone = DEFAULT_TIMEZONE,
): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly:
      'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,wind_speed_10m,weather_code,is_day',
    wind_speed_unit: 'kmh',
    forecast_days: String(FORECAST_DAYS),
    timezone,
    timeformat: 'unixtime',
  });
  return `${OPEN_METEO_WEATHER_URL}?${params.toString()}`;
}

export function buildAirQualityUrl(
  latitude: number,
  longitude: number,
  timezone = DEFAULT_TIMEZONE,
): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: 'us_aqi,pm2_5,pm10,uv_index',
    forecast_days: String(FORECAST_DAYS),
    timezone,
    timeformat: 'unixtime',
  });
  return `${OPEN_METEO_AIR_URL}?${params.toString()}`;
}

interface CombinedSignal {
  signal: AbortSignal;
  didTimeout: () => boolean;
  cleanup: () => void;
}

function createTimeoutSignal(externalSignal?: AbortSignal, timeoutMs = REQUEST_TIMEOUT_MS): CombinedSignal {
  const controller = new AbortController();
  let timedOut = false;

  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  const onExternalAbort = () => {
    controller.abort();
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      globalThis.clearTimeout(timer);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
    },
  };
}

async function fetchJson(
  url: string,
  externalSignal?: AbortSignal,
  timeoutMs = REQUEST_TIMEOUT_MS,
): Promise<unknown> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new ProviderError('offline', 'Device is offline.');
  }

  const combined = createTimeoutSignal(externalSignal, timeoutMs);
  try {
    const response = await fetch(url, { signal: combined.signal });
    let body: unknown = null;
    try {
      body = await response.json();
    } catch {
      body = null;
    }

    if (response.status === 429) {
      const reason =
        body && typeof body === 'object' && 'reason' in body && typeof (body as { reason: unknown }).reason === 'string'
          ? (body as { reason: string }).reason
          : 'Rate limit exceeded (HTTP 429).';
      throw new ProviderError('rate_limit', reason);
    }

    if (!response.ok) {
      const reason =
        body && typeof body === 'object' && 'reason' in body && typeof (body as { reason: unknown }).reason === 'string'
          ? (body as { reason: string }).reason
          : `HTTP ${response.status}`;
      if (/limit/i.test(reason)) {
        throw new ProviderError('rate_limit', reason);
      }
      throw new ProviderError('http_error', reason);
    }

    if (!body || typeof body !== 'object') {
      throw new ProviderError('invalid_response', 'Empty or non-object JSON response.');
    }

    if ('error' in body && (body as { error?: unknown }).error === true) {
      const reason =
        'reason' in body && typeof (body as { reason?: unknown }).reason === 'string'
          ? (body as { reason: string }).reason
          : 'Provider reported an error.';
      if (/limit/i.test(reason)) {
        throw new ProviderError('rate_limit', reason);
      }
      throw new ProviderError('http_error', reason);
    }

    return body;
  } catch (err) {
    if (err instanceof ProviderError) throw err;
    if (combined.didTimeout()) {
      throw new ProviderError('timeout', 'Request timed out.');
    }
    if (externalSignal?.aborted) {
      throw err;
    }
    throw new ProviderError(
      'network',
      err instanceof Error ? err.message : 'Network error reaching forecast provider.',
    );
  } finally {
    combined.cleanup();
  }
}

export function parseGeocodeResponse(json: unknown, originalQuery: string): CityLocation[] {
  if (!json || typeof json !== 'object') {
    throw new ProviderError('invalid_response', 'Invalid geocoding payload.');
  }
  const results = (json as { results?: unknown }).results;
  if (results === undefined) {
    return [];
  }
  if (!Array.isArray(results)) {
    throw new ProviderError('invalid_response', 'Expected results array from geocoding API.');
  }

  const mapped: CityLocation[] = [];
  for (const item of results) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const lat = asNullableNumber(rec.latitude);
    const lon = asNullableNumber(rec.longitude);
    const name = typeof rec.name === 'string' ? rec.name.trim() : '';
    const countryCode = typeof rec.country_code === 'string' ? rec.country_code : 'IN';
    if (!name || lat === null || lon === null) continue;
    mapped.push({
      id: `om-${String(rec.id ?? `${lat},${lon}`)}`,
      name,
      admin1: typeof rec.admin1 === 'string' ? rec.admin1 : undefined,
      country: typeof rec.country === 'string' ? rec.country : 'India',
      countryCode,
      latitude: lat,
      longitude: lon,
      timezone: typeof rec.timezone === 'string' ? rec.timezone : DEFAULT_TIMEZONE,
    });
  }

  // Ensure default Mysuru appears cleanly if user searches "Mysore" or "Mysuru".
  const lower = originalQuery.trim().toLowerCase();
  if (
    (lower === 'mysore' || lower === 'mysuru') &&
    !mapped.some((c) => c.name.toLowerCase() === 'mysuru' && c.admin1?.toLowerCase() === 'karnataka')
  ) {
    return [DEFAULT_CITY, ...mapped].slice(0, 6);
  }

  return mapped;
}

export function parseWeatherResponse(json: unknown): {
  points: WeatherSeriesPoint[];
  timezone: string;
} {
  if (!json || typeof json !== 'object') {
    throw new ProviderError('invalid_response', 'Invalid weather response.');
  }
  const data = json as Record<string, unknown>;
  const hourly = data.hourly as Record<string, unknown> | undefined;
  const units = data.hourly_units as Record<string, unknown> | undefined;

  if (!hourly || !Array.isArray(hourly.time)) {
    throw new ProviderError('invalid_response', 'Weather response missing hourly.time array.');
  }

  if (units) {
    const timeUnit = normalizeUnit(units.time);
    if (timeUnit && timeUnit !== 'unixtime') {
      throw new ProviderError('invalid_response', `Unexpected time unit: ${timeUnit}`);
    }
    const windUnit = normalizeUnit(units.wind_speed_10m);
    if (windUnit && windUnit !== 'km/h') {
      throw new ProviderError('invalid_response', `Unexpected wind speed unit: ${windUnit}`);
    }
    const tempUnit = normalizeUnit(units.apparent_temperature);
    if (tempUnit && !tempUnit.includes('c')) {
      throw new ProviderError('invalid_response', `Unexpected temperature unit: ${tempUnit}`);
    }
  }

  const times = hourly.time;
  const tempArr = Array.isArray(hourly.temperature_2m) ? hourly.temperature_2m : [];
  const appTempArr = Array.isArray(hourly.apparent_temperature) ? hourly.apparent_temperature : [];
  const humidityArr = Array.isArray(hourly.relative_humidity_2m) ? hourly.relative_humidity_2m : [];
  const rainProbArr = Array.isArray(hourly.precipitation_probability)
    ? hourly.precipitation_probability
    : [];
  const windArr = Array.isArray(hourly.wind_speed_10m) ? hourly.wind_speed_10m : [];
  const codeArr = Array.isArray(hourly.weather_code) ? hourly.weather_code : [];
  const isDayArr = Array.isArray(hourly.is_day) ? hourly.is_day : [];

  const points: WeatherSeriesPoint[] = [];
  for (let i = 0; i < times.length; i += 1) {
    const seconds = asNullableNumber(times[i]);
    if (seconds === null) continue;
    points.push({
      timestampMs: seconds * 1000,
      temperature: asNullableNumber(tempArr[i]),
      apparentTemperature: asNullableNumber(appTempArr[i]),
      humidity: asNullableNumber(humidityArr[i]),
      precipitationProbability: asNullableNumber(rainProbArr[i]),
      windSpeed: asNullableNumber(windArr[i]),
      weatherCode: asNullableNumber(codeArr[i]),
      isDay: asNullableNumber(isDayArr[i]),
    });
  }

  const timezone = typeof data.timezone === 'string' ? data.timezone : DEFAULT_TIMEZONE;
  return { points, timezone };
}

export function parseAirQualityResponse(json: unknown): {
  points: AirSeriesPoint[];
  timezone: string;
} {
  if (!json || typeof json !== 'object') {
    throw new ProviderError('invalid_response', 'Invalid air-quality response.');
  }
  const data = json as Record<string, unknown>;
  const hourly = data.hourly as Record<string, unknown> | undefined;
  const units = data.hourly_units as Record<string, unknown> | undefined;

  if (!hourly || !Array.isArray(hourly.time)) {
    throw new ProviderError('invalid_response', 'Air quality response missing hourly.time array.');
  }

  if (units) {
    const timeUnit = normalizeUnit(units.time);
    if (timeUnit && timeUnit !== 'unixtime') {
      throw new ProviderError('invalid_response', `Unexpected air time unit: ${timeUnit}`);
    }
    const pmUnit = normalizeUnit(units.pm2_5);
    if (pmUnit && !pmUnit.includes('µg/m³')) {
      throw new ProviderError('invalid_response', `Unexpected PM2.5 unit: ${pmUnit}`);
    }
  }

  const times = hourly.time;
  const aqiArr = Array.isArray(hourly.us_aqi) ? hourly.us_aqi : [];
  const pm25Arr = Array.isArray(hourly.pm2_5) ? hourly.pm2_5 : [];
  const pm10Arr = Array.isArray(hourly.pm10) ? hourly.pm10 : [];
  const uvArr = Array.isArray(hourly.uv_index) ? hourly.uv_index : [];

  const points: AirSeriesPoint[] = [];
  for (let i = 0; i < times.length; i += 1) {
    const seconds = asNullableNumber(times[i]);
    if (seconds === null) continue;
    points.push({
      timestampMs: seconds * 1000,
      usAqi: asNullableNumber(aqiArr[i]),
      pm25: asNullableNumber(pm25Arr[i]),
      pm10: asNullableNumber(pm10Arr[i]),
      uvIndex: asNullableNumber(uvArr[i]),
    });
  }

  const timezone = typeof data.timezone === 'string' ? data.timezone : DEFAULT_TIMEZONE;
  return { points, timezone };
}

/**
 * Join weather and air-quality series strictly by Unix epoch timestamp (ms).
 * Never assumes both providers share matching array indices.
 * Missing provider fields are preserved explicitly as null.
 */
export function mergeProviderSeries(
  weatherPoints: readonly WeatherSeriesPoint[],
  airPoints: readonly AirSeriesPoint[],
): HourlyPoint[] {
  const byTs = new Map<number, HourlyPoint>();

  const ensure = (timestampMs: number): HourlyPoint => {
    let existing = byTs.get(timestampMs);
    if (!existing) {
      existing = {
        timestampMs,
        temperature: null,
        apparentTemperature: null,
        humidity: null,
        precipitationProbability: null,
        windSpeed: null,
        weatherCode: null,
        isDay: null,
        usAqi: null,
        pm25: null,
        pm10: null,
        uvIndex: null,
      };
      byTs.set(timestampMs, existing);
    }
    return existing;
  };

  for (const wp of weatherPoints) {
    const row = ensure(wp.timestampMs);
    row.temperature = wp.temperature;
    row.apparentTemperature = wp.apparentTemperature;
    row.humidity = wp.humidity;
    row.precipitationProbability = wp.precipitationProbability;
    row.windSpeed = wp.windSpeed;
    row.weatherCode = wp.weatherCode;
    row.isDay = wp.isDay;
  }

  for (const ap of airPoints) {
    const row = ensure(ap.timestampMs);
    row.usAqi = ap.usAqi;
    row.pm25 = ap.pm25;
    row.pm10 = ap.pm10;
    row.uvIndex = ap.uvIndex;
  }

  return Array.from(byTs.values()).sort((a, b) => a.timestampMs - b.timestampMs);
}

export async function searchIndianCities(
  query: string,
  signal?: AbortSignal,
): Promise<CityLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const url = buildGeocodeUrl(trimmed);
  const json = await fetchJson(url, signal);
  return parseGeocodeResponse(json, trimmed);
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number,
  timezone = DEFAULT_TIMEZONE,
  signal?: AbortSignal,
): Promise<{ points: WeatherSeriesPoint[]; timezone: string }> {
  const url = buildWeatherUrl(latitude, longitude, timezone);
  const json = await fetchJson(url, signal);
  return parseWeatherResponse(json);
}

export async function fetchAirQualityForecast(
  latitude: number,
  longitude: number,
  timezone = DEFAULT_TIMEZONE,
  signal?: AbortSignal,
): Promise<{ points: AirSeriesPoint[]; timezone: string }> {
  const url = buildAirQualityUrl(latitude, longitude, timezone);
  const json = await fetchJson(url, signal);
  return parseAirQualityResponse(json);
}
