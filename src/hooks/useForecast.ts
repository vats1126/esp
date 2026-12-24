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
  ForecastPhase,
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

const NULL_CITY: CityLocation = {
  id: 'none',
  name: '',
  country: 'India',
  countryCode: 'IN',
  latitude: 0,
  longitude: 0,
  timezone: 'Asia/Kolkata',
};

function makeLoadingBundle(city: CityLocation): ForecastBundle {
  return {
    location: city,
    timezone: city.timezone,
    mode: 'unavailable',
    phase: 'loading',
    points: [],
    weatherStatus: { state: 'loading', fetchedAtMs: null },
    airStatus: { state: 'loading', fetchedAtMs: null },
    lastFetchedAtMs: null,
  };
}

function deriveModeAndPhase(
  weatherStatus: ProviderStatus,
  airStatus: ProviderStatus,
  pointCount: number,
  stillFetching: boolean,
): { mode: DataSourceMode; phase: ForecastPhase } {
  const weatherReady = weatherStatus.state === 'ready';
  const airReady = airStatus.state === 'ready';
  const weatherStale = weatherStatus.state === 'stale';
  const airStale = airStatus.state === 'stale';
  const weatherErr = weatherStatus.state === 'error';
  const airErr = airStatus.state === 'error';

  if (stillFetching) {
    if (pointCount === 0) {
      return { mode: 'unavailable', phase: 'loading' };
    }
    const mode: DataSourceMode = weatherReady || airReady ? 'live' : 'stale';
    return { mode, phase: 'refreshing' };
  }

  if (pointCount === 0) {
    return { mode: 'unavailable', phase: 'failed' };
  }

  if (weatherReady && airReady) {
    return { mode: 'live', phase: 'ready' };
  }

  if ((weatherStale && airStale) || ((weatherStale || airStale) && !weatherReady && !airReady)) {
    return { mode: 'stale', phase: 'stale' };
  }

  if ((weatherReady && (airErr || airStale)) || (airReady && (weatherErr || weatherStale))) {
    return { mode: 'live', phase: 'partial' };
  }

  return { mode: 'unavailable', phase: 'failed' };
}

export interface UseForecastResult {
  bundle: ForecastBundle;
  isLoading: boolean;
  retry: () => void;
  refresh: () => void;
}

/**
 * Fetch weather and air-quality forecasts independently for a given city.
 * - Distinct lifecycle phases: loading, refreshing, ready, partial, stale, failed.
 * - Never flashes "missing data" while initial requests are pending.
 * - Never displays one city's values under another city's name.
 * - Uses 20-minute cache keyed by coarse coordinates & endpoint.
 * - Aborts superseded requests when the city changes or refresh is triggered.
 */
export function useForecast(city: CityLocation | null): UseForecastResult {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [stateBundle, setStateBundle] = useState<ForecastBundle>(() =>
    makeLoadingBundle(city ?? NULL_CITY),
  );
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(city));
  const abortRef = useRef<AbortController | null>(null);
  const lastCityIdRef = useRef<string | null>(null);

  const retry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const refresh = useCallback(() => {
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

    const isSameCity = lastCityIdRef.current === city.id;
    lastCityIdRef.current = city.id;

    const coarseLat = coarsenCoordinate(city.latitude);
    const coarseLon = coarsenCoordinate(city.longitude);
    const weatherKey = buildForecastCacheKey('weather', coarseLat, coarseLon, city.timezone);
    const airKey = buildForecastCacheKey('air', coarseLat, coarseLon, city.timezone);

    const forceNetwork = reloadNonce > 0 && isSameCity;
    const cachedWeather = readCache<WeatherSeriesPoint[]>(weatherKey);
    const cachedAir = readCache<AirSeriesPoint[]>(airKey);

    let weatherPoints: WeatherSeriesPoint[] = [];
    let airPoints: AirSeriesPoint[] = [];
    let weatherStatus: ProviderStatus = { state: 'loading', fetchedAtMs: null };
    let airStatus: ProviderStatus = { state: 'loading', fetchedAtMs: null };

    const needWeatherFetch = forceNetwork || !cachedWeather?.isFresh;
    const needAirFetch = forceNetwork || !cachedAir?.isFresh;

    if (cachedWeather && (forceNetwork || cachedWeather.isFresh)) {
      weatherPoints = cachedWeather.entry.data;
      weatherStatus = {
        state: cachedWeather.isFresh ? 'ready' : 'stale',
        fetchedAtMs: cachedWeather.entry.fetchedAtMs,
        isStale: !cachedWeather.isFresh,
      };
    }
    if (cachedAir && (forceNetwork || cachedAir.isFresh)) {
      airPoints = cachedAir.entry.data;
      airStatus = {
        state: cachedAir.isFresh ? 'ready' : 'stale',
        fetchedAtMs: cachedAir.entry.fetchedAtMs,
        isStale: !cachedAir.isFresh,
      };
    }

    const commit = (stillFetching: boolean, nextTz = city.timezone) => {
      if (controller.signal.aborted) return;
      const points = mergeProviderSeries(weatherPoints, airPoints);
      const timestamps = [weatherStatus.fetchedAtMs, airStatus.fetchedAtMs].filter(
        (t): t is number => t !== null,
      );
      const lastFetchedAtMs = timestamps.length > 0 ? Math.min(...timestamps) : null;
      const { mode, phase } = deriveModeAndPhase(
        weatherStatus,
        airStatus,
        points.length,
        stillFetching,
      );

      setStateBundle({
        location: city,
        timezone: nextTz,
        mode,
        phase,
        points,
        weatherStatus: { ...weatherStatus },
        airStatus: { ...airStatus },
        lastFetchedAtMs,
      });
    };

    if (!needWeatherFetch && !needAirFetch) {
      commit(false, city.timezone);
      setIsLoading(false);
      return () => controller.abort();
    }

    // Never keep another city's forecast on screen under the new city name.
    if (!isSameCity && weatherPoints.length === 0 && airPoints.length === 0) {
      setStateBundle(makeLoadingBundle(city));
    } else if (weatherPoints.length > 0 || airPoints.length > 0) {
      commit(true, city.timezone);
    } else {
      setStateBundle(makeLoadingBundle(city));
    }
    setIsLoading(true);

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
      commit(false, resolvedTz);
      setIsLoading(false);
    });

    return () => {
      controller.abort();
    };
  }, [city, reloadNonce]);

  // Hard guard against cross-city leakage during synchronous render immediately after city switch.
  const bundle =
    city && stateBundle.location.id !== city.id ? makeLoadingBundle(city) : stateBundle;
  const effectiveLoading = isLoading || (Boolean(city) && stateBundle.location.id !== city?.id);

  return { bundle, isLoading: effectiveLoading, retry, refresh };
}
