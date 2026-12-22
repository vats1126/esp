import { afterEach, describe, expect, it, vi } from 'vitest';
import { coarsenCoordinate } from '../config/cities';
import {
  buildForecastCacheKey,
  clearForecastCache,
  readCache,
  writeCache,
} from '../services/cache';
import {
  buildAirQualityUrl,
  buildGeocodeUrl,
  buildWeatherUrl,
  fetchWeatherForecast,
  mergeProviderSeries,
  normalizeCityQuery,
  parseAirQualityResponse,
  parseGeocodeResponse,
  parseWeatherResponse,
  ProviderError,
} from '../services/openMeteo';

afterEach(() => {
  vi.restoreAllMocks();
  clearForecastCache();
});

describe('Open-Meteo adapters, joins, validation, and cache', () => {
  it('builds URLSearchParams URLs with exact documented parameters and aliases Mysore to Mysuru', () => {
    expect(normalizeCityQuery('Mysore')).toBe('Mysuru');
    expect(normalizeCityQuery('Bengaluru')).toBe('Bengaluru');

    const geoUrl = new URL(buildGeocodeUrl('Mysore'));
    expect(geoUrl.searchParams.get('name')).toBe('Mysuru');
    expect(geoUrl.searchParams.get('countryCode')).toBe('IN');
    expect(geoUrl.searchParams.get('count')).toBe('6');
    expect(geoUrl.searchParams.get('format')).toBe('json');

    const wUrl = new URL(buildWeatherUrl(12.2958, 76.6394));
    expect(wUrl.searchParams.get('wind_speed_unit')).toBe('kmh');
    expect(wUrl.searchParams.get('timeformat')).toBe('unixtime');
    expect(wUrl.searchParams.get('timezone')).toBe('Asia/Kolkata');
    expect(wUrl.searchParams.get('forecast_days')).toBe('3');

    const aUrl = new URL(buildAirQualityUrl(12.2958, 76.6394));
    expect(aUrl.searchParams.get('hourly')).toBe('us_aqi,pm2_5,pm10,uv_index');
    expect(aUrl.searchParams.get('timeformat')).toBe('unixtime');
  });

  it('includes default Mysuru when Open-Meteo returns only Mysore Airport for Mysore query', () => {
    const mockAirportPayload = {
      results: [
        {
          id: 7731318,
          name: 'Mysore Airport',
          latitude: 12.3072,
          longitude: 76.6497,
          country_code: 'IN',
          country: 'India',
          admin1: 'Karnataka',
          timezone: 'Asia/Kolkata',
        },
      ],
    };
    const parsed = parseGeocodeResponse(mockAirportPayload, 'Mysore');
    expect(parsed[0].name).toBe('Mysuru');
    expect(parsed[0].admin1).toBe('Karnataka');
    expect(parsed.some((c) => c.name === 'Mysore Airport')).toBe(true);
  });

  it('validates units (including Greek mu μg/m³) and joins providers strictly by timestamp', () => {
    const t1 = 1797964200; // 2026-12-23 00:00 IST
    const t2 = 1797967800; // 2026-12-23 01:00 IST
    const t3 = 1797971400; // 2026-12-23 02:00 IST

    const weather = parseWeatherResponse({
      timezone: 'Asia/Kolkata',
      hourly_units: { time: 'unixtime', apparent_temperature: '°C', wind_speed_10m: 'km/h' },
      hourly: {
        time: [t1, t2],
        temperature_2m: [22, 21],
        apparent_temperature: [23, 22],
        relative_humidity_2m: [60, 62],
        precipitation_probability: [10, 20],
        wind_speed_10m: [8, 9],
        weather_code: [0, null],
        is_day: [0, 0],
      },
    });

    // Intentionally shuffled / offset timestamps in air quality payload + Greek mu symbol
    const air = parseAirQualityResponse({
      timezone: 'Asia/Kolkata',
      hourly_units: { time: 'unixtime', us_aqi: 'USAQI', pm2_5: 'μg/m³', pm10: 'µg/m³', uv_index: '' },
      hourly: {
        time: [t3, t2],
        us_aqi: [90, 45],
        pm2_5: [25, 12],
        pm10: [50, 24],
        uv_index: [0, 0],
      },
    });

    const merged = mergeProviderSeries(weather.points, air.points);
    expect(merged).toHaveLength(3);
    // t1 has weather only -> air nulls preserved
    expect(merged[0].timestampMs).toBe(t1 * 1000);
    expect(merged[0].temperature).toBe(22);
    expect(merged[0].usAqi).toBeNull();
    // t2 joined cleanly despite mismatched array index
    expect(merged[1].timestampMs).toBe(t2 * 1000);
    expect(merged[1].temperature).toBe(21);
    expect(merged[1].weatherCode).toBeNull();
    expect(merged[1].usAqi).toBe(45);
    // t3 has air only -> weather nulls preserved
    expect(merged[2].timestampMs).toBe(t3 * 1000);
    expect(merged[2].temperature).toBeNull();
    expect(merged[2].usAqi).toBe(90);
  });

  it('rejects malformed payloads and classifies HTTP 429 as rate_limit', async () => {
    expect(() => parseWeatherResponse({ bad: true })).toThrow(ProviderError);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: true, reason: 'Daily API request limit exceeded.' }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    await expect(fetchWeatherForecast(12.3, 76.64)).rejects.toMatchObject({
      code: 'rate_limit',
    });
  });

  it('caches forecasts by coarse coordinates for 20 minutes and exposes stale state after expiry', () => {
    expect(coarsenCoordinate(12.295812)).toBe(12.3);
    const key = buildForecastCacheKey('weather', 12.2958, 76.6394, 'Asia/Kolkata');
    const t0 = 1_000_000;
    writeCache(key, [{ ok: true }], t0);

    // Fresh within 20 min
    const fresh = readCache(key, t0 + 19 * 60_000);
    expect(fresh?.isFresh).toBe(true);

    // Stale after 20 min
    const stale = readCache(key, t0 + 21 * 60_000);
    expect(stale?.isFresh).toBe(false);
    expect(stale?.entry.data).toEqual([{ ok: true }]);
  });
});
