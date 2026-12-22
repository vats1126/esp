import { describe, expect, it } from 'vitest';
import { HOUR_MS } from '../config/cities';
import {
  floorToHourMs,
  formatIntervalLabel,
  getLocalDateKey,
  getPrecipitationProbabilityTimestamps,
  getRelativeDayKind,
  getTouchedHourStarts,
} from '../engine/time';

describe('timezone and interval helpers', () => {
  it('floors IST half-hour UTC timestamps accurately to the top of the IST hour', () => {
    // 2026-12-23 10:00:00 IST == 2026-12-23 04:30:00 UTC
    const ist10am = Date.UTC(2026, 11, 23, 4, 30, 0);
    expect(floorToHourMs(ist10am, 'Asia/Kolkata')).toBe(ist10am);

    // 10:42:15 IST should floor back to 10:00:00 IST (:30:00 UTC)
    const ist1042 = ist10am + 42 * 60_000 + 15_000;
    expect(floorToHourMs(ist1042, 'Asia/Kolkata')).toBe(ist10am);
  });

  it('handles UTC and America/Los_Angeles timezones independently of device timezone', () => {
    const utc1030 = Date.UTC(2026, 11, 23, 10, 30, 0);
    expect(floorToHourMs(utc1030, 'UTC')).toBe(Date.UTC(2026, 11, 23, 10, 0, 0));
    expect(floorToHourMs(utc1030, 'America/Los_Angeles')).toBe(
      Date.UTC(2026, 11, 23, 10, 0, 0),
    );
  });

  it('includes the final partial hour when start time is not aligned to the hour', () => {
    const ist10am = Date.UTC(2026, 11, 23, 4, 30, 0);
    const ist1030 = ist10am + 30 * 60_000;
    // 10:30 to 12:30 IST touches 10:00, 11:00, and 12:00 IST.
    const touched = getTouchedHourStarts(ist1030, 2, 'Asia/Kolkata');
    expect(touched).toEqual([ist10am, ist10am + HOUR_MS, ist10am + 2 * HOUR_MS]);

    // End-of-interval rain probability timestamps: 11:00, 12:00, 13:00 IST.
    const rainEnds = getPrecipitationProbabilityTimestamps(ist1030, 2, 'Asia/Kolkata');
    expect(rainEnds).toEqual([
      ist10am + HOUR_MS,
      ist10am + 2 * HOUR_MS,
      ist10am + 3 * HOUR_MS,
    ]);
  });

  it('crosses midnight cleanly in IST and formats the next day', () => {
    // 2026-12-23 23:00 IST == 2026-12-23 17:30 UTC
    const ist11pm = Date.UTC(2026, 11, 23, 17, 30, 0);
    const ist1am = ist11pm + 2 * HOUR_MS;
    expect(getLocalDateKey(ist11pm, 'Asia/Kolkata')).toBe('2026-12-23');
    expect(getLocalDateKey(ist1am, 'Asia/Kolkata')).toBe('2026-12-24');
    expect(getRelativeDayKind(ist1am, ist11pm, 'Asia/Kolkata')).toBe('tomorrow');

    const label = formatIntervalLabel(ist11pm, ist1am, 'Asia/Kolkata', 'en');
    expect(label).toContain('IST');
    expect(label).toMatch(/24 Dec|Thu/i);
  });
});
