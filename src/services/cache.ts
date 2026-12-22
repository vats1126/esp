import { CACHE_TTL_MS, coarsenCoordinate } from '../config/cities';

export type CacheEndpoint = 'weather' | 'air';

export interface CacheEntry<T> {
  data: T;
  fetchedAtMs: number;
  expiresAtMs: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const STORAGE_PREFIX = 'should-i:cache:v1:';

export function buildForecastCacheKey(
  endpoint: CacheEndpoint,
  latitude: number,
  longitude: number,
  timezone: string,
): string {
  const lat = coarsenCoordinate(latitude).toFixed(2);
  const lon = coarsenCoordinate(longitude).toFixed(2);
  return `${endpoint}:${lat},${lon}:${timezone}`;
}

export function readCache<T>(
  key: string,
  nowMs = Date.now(),
): { entry: CacheEntry<T>; isFresh: boolean } | null {
  let raw = memoryCache.get(key) as CacheEntry<T> | undefined;

  if (!raw) {
    try {
      const stored = window.localStorage.getItem(STORAGE_PREFIX + key);
      if (stored) {
        const parsed = JSON.parse(stored) as CacheEntry<T>;
        if (
          parsed &&
          typeof parsed.fetchedAtMs === 'number' &&
          typeof parsed.expiresAtMs === 'number' &&
          'data' in parsed
        ) {
          raw = parsed;
          memoryCache.set(key, parsed);
        }
      }
    } catch {
      // Ignore storage errors or corrupt JSON.
    }
  }

  if (!raw) return null;
  return {
    entry: raw,
    isFresh: nowMs < raw.expiresAtMs,
  };
}

export function writeCache<T>(
  key: string,
  data: T,
  nowMs = Date.now(),
  ttlMs = CACHE_TTL_MS,
): CacheEntry<T> {
  const entry: CacheEntry<T> = {
    data,
    fetchedAtMs: nowMs,
    expiresAtMs: nowMs + ttlMs,
  };
  memoryCache.set(key, entry);
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // Ignore quota or storage restriction errors; in-memory cache still works.
  }
  return entry;
}

export function clearForecastCache(): void {
  memoryCache.clear();
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      window.localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors.
  }
}
