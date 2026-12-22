import { DEFAULT_TIMEZONE, HOUR_MS } from '../config/cities';
import type { HourlyPoint, LanguageCode } from '../types/forecast';

function safeLocale(lang: LanguageCode): string {
  return lang === 'kn' ? 'kn-IN' : 'en-IN';
}

export interface LocalDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

/**
 * Extract date/time parts in an explicit IANA timezone regardless of the user's device timezone.
 */
export function getLocalParts(timestampMs: number, timeZone = DEFAULT_TIMEZONE): LocalDateParts {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(new Date(timestampMs));
  const lookup = (type: Intl.DateTimeFormatPartTypes): number => {
    const val = parts.find((p) => p.type === type)?.value ?? '0';
    return Number.parseInt(val, 10);
  };
  const rawHour = lookup('hour');
  return {
    year: lookup('year'),
    month: lookup('month'),
    day: lookup('day'),
    hour: rawHour === 24 ? 0 : rawHour,
    minute: lookup('minute'),
  };
}

export function getLocalDateKey(timestampMs: number, timeZone = DEFAULT_TIMEZONE): string {
  const p = getLocalParts(timestampMs, timeZone);
  return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
}

/**
 * Floor a Unix epoch timestamp (ms) to the start of its hour in the explicit location timezone.
 * Crucial for half-hour/quarter-hour offsets like IST (UTC+05:30), where top-of-hour falls at :30:00 UTC.
 */
export function floorToHourMs(timestampMs: number, timeZone = DEFAULT_TIMEZONE): number {
  const parts = getLocalParts(timestampMs, timeZone);
  const secondsAndMs = ((timestampMs % 60_000) + 60_000) % 60_000;
  return timestampMs - parts.minute * 60_000 - secondsAndMs;
}

export function formatTimeShort(
  timestampMs: number,
  timeZone = DEFAULT_TIMEZONE,
  lang: LanguageCode = 'en',
): string {
  return new Intl.DateTimeFormat(safeLocale(lang), {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(timestampMs));
}

export function formatHourLabel(
  timestampMs: number,
  timeZone = DEFAULT_TIMEZONE,
  lang: LanguageCode = 'en',
): string {
  return new Intl.DateTimeFormat(safeLocale(lang), {
    timeZone,
    hour: 'numeric',
    hour12: true,
  }).format(new Date(timestampMs));
}

export function formatDayShort(
  timestampMs: number,
  timeZone = DEFAULT_TIMEZONE,
  lang: LanguageCode = 'en',
): string {
  return new Intl.DateTimeFormat(safeLocale(lang), {
    timeZone,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(timestampMs));
}

export function formatIntervalLabel(
  startMs: number,
  endMs: number,
  timeZone = DEFAULT_TIMEZONE,
  lang: LanguageCode = 'en',
): string {
  const tzSuffix = timeZone === DEFAULT_TIMEZONE ? 'IST' : timeZone;
  const startDay = getLocalDateKey(startMs, timeZone);
  const endDay = getLocalDateKey(endMs - 1, timeZone);
  const startTime = formatTimeShort(startMs, timeZone, lang);
  const endTime = formatTimeShort(endMs, timeZone, lang);
  if (startDay === endDay) {
    return `${startTime}–${endTime} ${tzSuffix}`;
  }
  const endDayLabel = formatDayShort(endMs, timeZone, lang);
  return `${startTime}–${endDayLabel} ${endTime} ${tzSuffix}`;
}

export function isSameLocalDay(aMs: number, bMs: number, timeZone = DEFAULT_TIMEZONE): boolean {
  return getLocalDateKey(aMs, timeZone) === getLocalDateKey(bMs, timeZone);
}

/**
 * Returns a relative day label ('today' | 'tomorrow' | 'other') compared to a reference timestamp in the city timezone.
 */
export function getRelativeDayKind(
  timestampMs: number,
  referenceMs: number,
  timeZone = DEFAULT_TIMEZONE,
): 'today' | 'tomorrow' | 'other' {
  const refKey = getLocalDateKey(referenceMs, timeZone);
  const targetKey = getLocalDateKey(timestampMs, timeZone);
  if (refKey === targetKey) return 'today';
  const nextDayKey = getLocalDateKey(referenceMs + 24 * HOUR_MS, timeZone);
  if (targetKey === nextDayKey) return 'tomorrow';
  return 'other';
}

/**
 * Builds an indexed map from timestampMs -> HourlyPoint.
 */
export function indexHourlyPoints(points: readonly HourlyPoint[]): Map<number, HourlyPoint> {
  const map = new Map<number, HourlyPoint>();
  for (const pt of points) {
    map.set(pt.timestampMs, pt);
  }
  return map;
}

/**
 * Returns the hour timestamps touched by an interval [startMs, endMs).
 * For example:
 * - 10:00 to 12:00 IST (2h) touches point-in-time hours [10:00 IST, 11:00 IST].
 * - 10:30 to 12:30 IST (2h) touches point-in-time hours [10:00 IST, 11:00 IST, 12:00 IST] (including the last partial hour).
 * For precipitation_probability, Open-Meteo timestamps represent the preceding hour,
 * so the probability covering the hour starting at H:00 is timestamped at (H+1):00.
 */
export function getTouchedHourStarts(
  startMs: number,
  durationHours: number,
  timeZone = DEFAULT_TIMEZONE,
): number[] {
  const endMs = startMs + durationHours * HOUR_MS;
  const firstHour = floorToHourMs(startMs, timeZone);
  const hours: number[] = [];
  for (let t = firstHour; t < endMs; t += HOUR_MS) {
    hours.push(t);
  }
  return hours;
}

/**
 * Given a window starting at `startMs` with `durationHours`, compute the
 * end-of-interval timestamps used to look up Open-Meteo `precipitation_probability`.
 */
export function getPrecipitationProbabilityTimestamps(
  startMs: number,
  durationHours: number,
  timeZone = DEFAULT_TIMEZONE,
): number[] {
  return getTouchedHourStarts(startMs, durationHours, timeZone).map(
    (hourStartMs) => hourStartMs + HOUR_MS,
  );
}
