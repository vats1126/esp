import { useCallback, useEffect, useRef, useState } from 'react';
import { coarsenCoordinate } from '../config/cities';
import {
  buildForecastCacheKey,
  readCache,
  writeCache,
} from '../services/cache';
import {
  fetchAirQualityForecast,
  fetchWeatherForecast,
  mergeProviderSeries,
  ProviderError,
  type AirSeriesPoint,
  type WeatherSeriesPoint,
} from '../services/openMeteo';
import type {
  CityLocation,
  DataSourceMode,
  ForecastBundle,
  ProviderStatus,
} from '../types/forecast';

function toProviderErrorStatus(err: unknown): Pick<ProviderStatus, 'errorCode' | 'message'> {
  if (err instanceof ProviderError) {
    return { errorCode: err.code, message: err.message };
  }
  return {
    errorCode: 'network',
    message: err instanceof Error ? err.message : 'Unable to load forecast data.',
  };
}

function makeEmptyBundle(city: CityLocation): ForecastBundle {
  return {
    location: city,
    timezone: city.timezone,
    mode: 'unavailable',
    points: [],
    weatherStatus: { state: 'idle', fetchedAtMs: null },
    airStatus: { state: 'idle', fetchedAtMs: null },
    lastFetchedAtMs: null,
  };
}

function deriveMode(
  weatherStatus: ProviderStatus,
  airStatus: ProviderStatus,
  pointCount: number,
): DataSourceMode {
  if (pointCount === 0) return 'unavailable';
  const anyStale = Boolean(weatherStatus.isStale || airStatus.isStale);
  const anyReady = weatherStatus.state === 'ready' || airStatus.state === 'ready';
  if (anyStale && !anyReady) return 'stale';
  if (anyReady) return 'live';
  if (anyStale) return 'stale';
  return 'unavailable';
}

export interface UseForecastResult {
  bundle: ForecastBundle;
  isLoading: boolean;
  retry: () => void;
}

/**
 * Fetch weather and air-quality forecasts independently for a given city.
 * - Uses 20-minute cache keyed by coarse coordinates & endpoint.
 * - Aborts superseded requests when the city changes or retry is triggered.
 * - Surfaces stale cached data explicitly as a timestamped reference only.
 * - Never silently substitutes sample fixtures.
 */
export function useForecast(city: CityLocation | null): UseForecastResult {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [bundle, setBundle] = useState<ForecastBundle>(() =>
    city ? makeEmptyBundle(city) : makeEmptyBundle({
      id: 'none',
      name: '',
      country: 'India',
      countryCode: 'IN',
      latitude: 0,
      longitude: 0,
      timezone: 'Asia/Kolkata',
    }),
  );
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const retry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!city) {
      setIsLoading(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const coarseLat = coarsenCoordinate(city.latitude);
    const coarseLon = coarsenCoordinate(city.longitude);
    const weatherKey = buildForecastCacheKey('weather', coarseLat, coarseLon, city.timezone);
    const airKey = buildForecastCacheKey('air', coarseLat, coarseLon, city.timezone);

    const forceNetwork = reloadNonce > 0;
    const cachedWeather = readCache<WeatherSeriesPoint[]>(weatherKey);
    const cachedAir = readCache<AirSeriesPoint[]>(airKey);

    let weatherPoints: WeatherSeriesPoint[] = [];
    let airPoints: AirSeriesPoint[] = [];
    let weatherStatus: ProviderStatus = { state: 'loading', fetchedAtMs: null };
    let airStatus: ProviderStatus = { state: 'loading', fetchedAtMs: null };

    const needWeatherFetch = forceNetwork || !cachedWeather?.isFresh;
    const needAirFetch = forceNetwork || !cachedAir?.isFresh;

    if (!needWeatherFetch && cachedWeather) {
      weatherPoints = cachedWeather.entry.data;
      weatherStatus = { state: 'ready', fetchedAtMs: cachedWeather.entry.fetchedAtMs };
    }
    if (!needAirFetch && cachedAir) {
      airPoints = cachedAir.entry.data;
      airStatus = { state: 'ready', fetchedAtMs: cachedAir.entry.fetchedAtMs };
    }

    const commit = (nextTz = city.timezone) => {
      if (controller.signal.aborted) return;
      const points = mergeProviderSeries(weatherPoints, airPoints);
      const timestamps = [weatherStatus.fetchedAtMs, airStatus.fetchedAtMs].filter(
        (t): t is number => t !== null,
      );
      const lastFetchedAtMs = timestamps.length > 0 ? Math.min(...timestamps) : null;
      setBundle({
        location: city,
        timezone: nextTz,
        mode: deriveMode(weatherStatus, airStatus, points.length),
        points,
        weatherStatus: { ...weatherStatus },
        airStatus: { ...airStatus },
        lastFetchedAtMs,
      });
    };

    if (!needWeatherFetch && !needAirFetch) {
      commit(city.timezone);
      setIsLoading(false);
      return () => controller.abort();
    }

    // Show fresh cached provider immediately while fetching the missing/stale one.
    setIsLoading(true);
    commit(city.timezone);

    const tasks: Promise<void>[] = [];
    let resolvedTz = city.timezone;

    if (needWeatherFetch) {
      tasks.push(
        fetchWeatherForecast(coarseLat, coarseLon, city.timezone, controller.signal)
          .then((res) => {
            if (controller.signal.aborted) return;
            const nowMs = Date.now();
            writeCache(weatherKey, res.points, nowMs);
            weatherPoints = res.points;
            resolvedTz = res.timezone || resolvedTz;
            weatherStatus = { state: 'ready', fetchedAtMs: nowMs };
          })
          .catch((err) => {
            if (controller.signal.aborted) return;
            const info = toProviderErrorStatus(err);
            if (cachedWeather) {
              weatherPoints = cachedWeather.entry.data;
              weatherStatus = {
                state: 'stale',
                fetchedAtMs: cachedWeather.entry.fetchedAtMs,
                isStale: true,
                ...info,
              };
            } else {
              weatherPoints = [];
              weatherStatus = {
                state: 'error',
                fetchedAtMs: null,
                ...info,
              };
            }
          }),
      );
    }

    if (needAirFetch) {
      tasks.push(
        fetchAirQualityForecast(coarseLat, coarseLon, city.timezone, controller.signal)
          .then((res) => {
            if (controller.signal.aborted) return;
            const nowMs = Date.now();
            writeCache(airKey, res.points, nowMs);
            airPoints = res.points;
            resolvedTz = res.timezone || resolvedTz;
            airStatus = { state: 'ready', fetchedAtMs: nowMs };
          })
          .catch((err) => {
            if (controller.signal.aborted) return;
            const info = toProviderErrorStatus(err);
            if (cachedAir) {
              airPoints = cachedAir.entry.data;
              airStatus = {
                state: 'stale',
                fetchedAtMs: cachedAir.entry.fetchedAtMs,
                isStale: true,
                ...info,
              };
            } else {
              airPoints = [];
              airStatus = {
                state: 'error',
                fetchedAtMs: null,
                ...info,
              };
            }
          }),
      );
    }

    void Promise.all(tasks).finally(() => {
      if (controller.signal.aborted) return;
      commit(resolvedTz);
      setIsLoading(false);
    });

    return () => {
      controller.abort();
    };
  }, [city, reloadNonce]);

  return { bundle, isLoading, retry };
}
