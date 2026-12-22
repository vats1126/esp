import type { CityLocation } from '../types/forecast';

export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

export const DEFAULT_CITY: CityLocation = {
  id: 'in-mysuru-default',
  name: 'Mysuru',
  admin1: 'Karnataka',
  country: 'India',
  countryCode: 'IN',
  latitude: 12.2958,
  longitude: 76.6394,
  timezone: DEFAULT_TIMEZONE,
  isDefault: true,
};

export const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes
export const REQUEST_TIMEOUT_MS = 10_000;
export const GEOCODE_DEBOUNCE_MS = 350;
export const FORECAST_DAYS = 3;
export const HOUR_MS = 60 * 60 * 1000;

/**
 * Round coordinates to 2 decimal places (~1.1 km) for coarse privacy-respecting caching
 * and to avoid persisting exact GPS coordinates.
 */
export function coarsenCoordinate(value: number): number {
  return Math.round(value * 100) / 100;
}
