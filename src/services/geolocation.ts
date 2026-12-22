import { coarsenCoordinate, DEFAULT_TIMEZONE } from '../config/cities';
import type { CityLocation } from '../types/forecast';

export interface GeolocationResult {
  location: CityLocation;
  isLikelyOutsideIndia: boolean;
}

export type GeolocationErrorCode = 'unsupported' | 'denied' | 'timeout' | 'unavailable';

export class CoarseGeolocationError extends Error {
  code: GeolocationErrorCode;

  constructor(code: GeolocationErrorCode, message: string) {
    super(message);
    this.name = 'CoarseGeolocationError';
    this.code = code;
  }
}

/**
 * Rough bounding box check for India to decide whether to use Asia/Kolkata
 * or the browser's resolved local timezone.
 */
export function isLikelyInIndia(latitude: number, longitude: number): boolean {
  return latitude >= 6.0 && latitude <= 37.5 && longitude >= 68.0 && longitude <= 97.5;
}

/**
 * Requests browser coordinates ONLY after an explicit user tap.
 * Rounds immediately to 2 decimal places (~1.1 km) so exact GPS coordinates are never stored or shared.
 */
export function requestCoarseLocation(): Promise<GeolocationResult> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.reject(
      new CoarseGeolocationError('unsupported', 'Geolocation is not supported in this browser.'),
    );
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coarseLat = coarsenCoordinate(pos.coords.latitude);
        const coarseLon = coarsenCoordinate(pos.coords.longitude);
        const inIndia = isLikelyInIndia(coarseLat, coarseLon);
        const resolvedTz = inIndia
          ? DEFAULT_TIMEZONE
          : Intl.DateTimeFormat().resolvedOptions().timeZone || DEFAULT_TIMEZONE;

        resolve({
          isLikelyOutsideIndia: !inIndia,
          location: {
            id: `gps-${coarseLat.toFixed(2)},${coarseLon.toFixed(2)}`,
            name: 'Current location',
            country: inIndia ? 'India' : 'Outside India',
            countryCode: inIndia ? 'IN' : 'XX',
            latitude: coarseLat,
            longitude: coarseLon,
            timezone: resolvedTz,
            isCurrentLocation: true,
          },
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          reject(new CoarseGeolocationError('denied', 'Location permission denied.'));
        } else if (err.code === err.TIMEOUT) {
          reject(new CoarseGeolocationError('timeout', 'Location request timed out.'));
        } else {
          reject(new CoarseGeolocationError('unavailable', 'Location unavailable.'));
        }
      },
      {
        enableHighAccuracy: false,
        timeout: 10_000,
        maximumAge: 5 * 60_000,
      },
    );
  });
}
