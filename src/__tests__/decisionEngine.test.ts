import { describe, expect, it } from 'vitest';
import { HOUR_MS } from '../config/cities';
import { getUsAqiCategory, roundUsAqi } from '../config/thresholds';
import { evaluateActivityDecision } from '../engine/decisionEngine';
import type { ActivityId, HourlyPoint } from '../types/forecast';

const BASE_MS = Date.UTC(2026, 11, 23, 4, 30, 0); // 10:00 AM IST

function makeClearPoint(timestampMs: number, overrides: Partial<HourlyPoint> = {}): HourlyPoint {
  return {
    timestampMs,
    temperature: 26,
    apparentTemperature: 27,
    humidity: 50,
    precipitationProbability: 0,
    windSpeed: 10,
    weatherCode: 0,
    isDay: 1,
    usAqi: 40,
    pm25: 10,
    pm10: 20,
    uvIndex: 2,
    ...overrides,
  };
}

function makeSeries(hours = 28, mutate?: (pt: HourlyPoint, index: number) => HourlyPoint): HourlyPoint[] {
  const list: HourlyPoint[] = [];
  for (let i = 0; i <= hours; i += 1) {
    const base = makeClearPoint(BASE_MS + i * HOUR_MS);
    list.push(mutate ? mutate(base, i) : base);
  }
  return list;
}

describe('decisionEngine — public reference thresholds & rules', () => {
  it('rounds US AQI once to integer and maps AirNow bands strictly', () => {
    expect(roundUsAqi(50.4)).toBe(50);
    expect(getUsAqiCategory(roundUsAqi(50.4))).toBe('good');
    expect(getUsAqiCategory(roundUsAqi(50.6))).toBe('moderate');
    expect(getUsAqiCategory(100)).toBe('moderate');
    expect(getUsAqiCategory(101)).toBe('sensitive');
    expect(getUsAqiCategory(150)).toBe('sensitive');
    expect(getUsAqiCategory(151)).toBe('unhealthy');
    expect(getUsAqiCategory(200)).toBe('unhealthy');
    expect(getUsAqiCategory(201)).toBe('very_unhealthy');
    expect(getUsAqiCategory(300)).toBe('very_unhealthy');
    expect(getUsAqiCategory(301)).toBe('hazardous');

    const ptsSensitive = makeSeries(6, (p) => ({ ...p, usAqi: 150.4 }));
    expect(evaluateActivityDecision('jogging', ptsSensitive, BASE_MS).verdictKey).toBe('go_with_caution');

    const ptsUnhealthy = makeSeries(6, (p) => ({ ...p, usAqi: 150.6 }));
    expect(evaluateActivityDecision('jogging', ptsUnhealthy, BASE_MS).verdictKey).toBe('postpone');
  });

  it('applies WHO UV boundaries for sustained outdoor activities', () => {
    expect(evaluateActivityDecision('cycling', makeSeries(6, (p) => ({ ...p, uvIndex: 2.9 })), BASE_MS).verdictKey).toBe('go_ahead');
    expect(evaluateActivityDecision('cycling', makeSeries(6, (p) => ({ ...p, uvIndex: 3 })), BASE_MS).verdictKey).toBe('go_with_caution');
    expect(evaluateActivityDecision('cycling', makeSeries(6, (p) => ({ ...p, uvIndex: 7.9 })), BASE_MS).verdictKey).toBe('go_with_caution');
    expect(evaluateActivityDecision('cycling', makeSeries(6, (p) => ({ ...p, uvIndex: 8 })), BASE_MS).verdictKey).toBe('postpone');
  });

  it('applies feels-like temperature and wind thresholds', () => {
    expect(evaluateActivityDecision('jogging', makeSeries(6, (p) => ({ ...p, apparentTemperature: 31.9 })), BASE_MS).verdictKey).toBe('go_ahead');
    expect(evaluateActivityDecision('jogging', makeSeries(6, (p) => ({ ...p, apparentTemperature: 32 })), BASE_MS).verdictKey).toBe('go_with_caution');
    expect(evaluateActivityDecision('jogging', makeSeries(6, (p) => ({ ...p, apparentTemperature: 38 })), BASE_MS).verdictKey).toBe('postpone');

    expect(evaluateActivityDecision('carwash', makeSeries(6, (p) => ({ ...p, windSpeed: 24.9 })), BASE_MS).verdictKey).toBe('go_ahead');
    expect(evaluateActivityDecision('carwash', makeSeries(6, (p) => ({ ...p, windSpeed: 25 })), BASE_MS).verdictKey).toBe('go_with_caution');
    expect(evaluateActivityDecision('carwash', makeSeries(6, (p) => ({ ...p, windSpeed: 40 })), BASE_MS).verdictKey).toBe('postpone');
  });

  it('uses peak hourly rain probability, NEVER summed probability', () => {
    // Three hours each with 20% probability: peak is 20% (NOT 60%!)
    const pts = makeSeries(6, (p) => ({ ...p, precipitationProbability: 20 }));
    const jog = evaluateActivityDecision('jogging', pts, BASE_MS);
    expect(jog.metrics.peakRainProbability).toBe(20);
    expect(jog.verdictKey).toBe('go_ahead');

    // For laundry (3h), 20% is caution (NOT wait/40%!)
    const laundry = evaluateActivityDecision('laundry', pts, BASE_MS);
    expect(laundry.metrics.peakRainProbability).toBe(20);
    expect(laundry.verdictKey).toBe('go_with_caution');
  });

  it('evaluates precipitation thresholds accurately for outdoor, laundry, and umbrella', () => {
    // Zero rain
    expect(evaluateActivityDecision('umbrella', makeSeries(6, (p) => ({ ...p, precipitationProbability: 0 })), BASE_MS).verdictKey).toBe('umbrella_unlikely');

    // Outdoor rain thresholds: 30% caution, 60% wait
    expect(evaluateActivityDecision('jogging', makeSeries(6, (p) => ({ ...p, precipitationProbability: 29 })), BASE_MS).verdictKey).toBe('go_ahead');
    expect(evaluateActivityDecision('jogging', makeSeries(6, (p) => ({ ...p, precipitationProbability: 30 })), BASE_MS).verdictKey).toBe('go_with_caution');
    expect(evaluateActivityDecision('jogging', makeSeries(6, (p) => ({ ...p, precipitationProbability: 59 })), BASE_MS).verdictKey).toBe('go_with_caution');
    expect(evaluateActivityDecision('jogging', makeSeries(6, (p) => ({ ...p, precipitationProbability: 60 })), BASE_MS).verdictKey).toBe('wait');

    // Laundry rain thresholds: 20% caution, 40% wait
    expect(evaluateActivityDecision('laundry', makeSeries(6, (p) => ({ ...p, precipitationProbability: 19 })), BASE_MS).verdictKey).toBe('go_ahead');
    expect(evaluateActivityDecision('laundry', makeSeries(6, (p) => ({ ...p, precipitationProbability: 20 })), BASE_MS).verdictKey).toBe('go_with_caution');
    expect(evaluateActivityDecision('laundry', makeSeries(6, (p) => ({ ...p, precipitationProbability: 39 })), BASE_MS).verdictKey).toBe('go_with_caution');
    expect(evaluateActivityDecision('laundry', makeSeries(6, (p) => ({ ...p, precipitationProbability: 40 })), BASE_MS).verdictKey).toBe('wait');

    // Umbrella thresholds: 20% consider, 40% take one
    expect(evaluateActivityDecision('umbrella', makeSeries(6, (p) => ({ ...p, precipitationProbability: 19 })), BASE_MS).verdictKey).toBe('umbrella_unlikely');
    expect(evaluateActivityDecision('umbrella', makeSeries(6, (p) => ({ ...p, precipitationProbability: 20 })), BASE_MS).verdictKey).toBe('umbrella_consider');
    expect(evaluateActivityDecision('umbrella', makeSeries(6, (p) => ({ ...p, precipitationProbability: 39 })), BASE_MS).verdictKey).toBe('umbrella_consider');
    expect(evaluateActivityDecision('umbrella', makeSeries(6, (p) => ({ ...p, precipitationProbability: 40 })), BASE_MS).verdictKey).toBe('umbrella_take');
  });

  it('prevents contradictory dry advice when wet weather codes exist with low rain probability', () => {
    const pts = makeSeries(6, (p, i) => (i === 0 ? { ...p, weatherCode: 61, precipitationProbability: 5 } : p));
    expect(evaluateActivityDecision('umbrella', pts, BASE_MS).verdictKey).toBe('umbrella_take');
    expect(evaluateActivityDecision('laundry', pts, BASE_MS).verdictKey).toBe('wait');
    expect(evaluateActivityDecision('jogging', pts, BASE_MS).verdictKey).toBe('go_with_caution');
  });

  it('checks laundry humidity (80%+) and surfaces serious UV/AQI warnings as overlays without failing drying', () => {
    const humidPts = makeSeries(6, (p) => ({ ...p, humidity: 80 }));
    expect(evaluateActivityDecision('laundry', humidPts, BASE_MS).verdictKey).toBe('go_with_caution');

    const uvOverlayPts = makeSeries(6, (p) => ({ ...p, uvIndex: 9, usAqi: 180, humidity: 50 }));
    const res = evaluateActivityDecision('laundry', uvOverlayPts, BASE_MS);
    expect(res.verdictKey).toBe('go_ahead');
    expect(res.severity).toBe('good');
    expect(res.overlayWarnings.some((w) => w.factor === 'uvIndex')).toBe(true);
    expect(res.overlayWarnings.some((w) => w.factor === 'usAqi')).toBe(true);
  });

  it('catches a 3-hour laundry downpour ONLY in hour 3 via end-of-interval timestamp (index 3)', () => {
    // Hours touched: 10:00 (i=0), 11:00 (i=1), 12:00 (i=2)
    // End-of-interval rain timestamps: 11:00 (i=1), 12:00 (i=2), 13:00 (i=3)
    const pts = makeSeries(6, (p, i) => (i === 3 ? { ...p, precipitationProbability: 85 } : p));
    const laundry = evaluateActivityDecision('laundry', pts, BASE_MS);
    expect(laundry.metrics.peakRainProbability).toBe(85);
    expect(laundry.verdictKey).toBe('wait');
    expect(laundry.primaryReason.atTimestampMs).toBe(BASE_MS + 2 * HOUR_MS); // hour of 12:00 PM
  });

  it('catches a 2-hour cricket thunderstorm ONLY in hour 2 (index 1) and overrides all 6 activities including umbrella', () => {
    const stormCodes = [95, 96, 97, 99];
    for (const code of stormCodes) {
      const pts = makeSeries(6, (p, i) => (i === 1 ? { ...p, weatherCode: code } : p));
      // Multi-hour activities starting at hour 0 touch hour 2 (index 1)
      const multiHourActivities: ActivityId[] = ['cricket', 'laundry', 'carwash', 'umbrella'];
      for (const act of multiHourActivities) {
        const res = evaluateActivityDecision(act, pts, BASE_MS);
        expect(res.hasStormOverride).toBe(true);
        expect(res.severity).toBe('avoid');
        expect(res.primaryReason.id).toBe('storm_warning');
        if (act === 'umbrella') {
          expect(res.verdictKey).toBe('umbrella_storm_override');
        } else {
          expect(res.verdictKey).toBe('postpone');
        }
      }
      // 1-hour activities are unaffected during clear hour 0, and overridden during storm hour 1
      const oneHourActivities: ActivityId[] = ['jogging', 'cycling'];
      for (const act of oneHourActivities) {
        expect(evaluateActivityDecision(act, pts, BASE_MS).hasStormOverride).toBe(false);
        const atStormHour = evaluateActivityDecision(act, pts, BASE_MS + HOUR_MS);
        expect(atStormHour.hasStormOverride).toBe(true);
        expect(atStormHour.verdictKey).toBe('postpone');
      }
    }
  });

  it('requires full daylight throughout the 2-hour cricket match (unlit ground assumption)', () => {
    const pts = makeSeries(6, (p, i) => (i === 1 ? { ...p, isDay: 0 } : p));
    const cricket = evaluateActivityDecision('cricket', pts, BASE_MS);
    expect(cricket.verdictKey).toBe('postpone');
    expect(cricket.primaryReason.id).toBe('daylight_missing');
  });

  it('adds rain jacket guidance for windy umbrella conditions', () => {
    const pts = makeSeries(6, (p) => ({ ...p, precipitationProbability: 55, windSpeed: 30 }));
    const res = evaluateActivityDecision('umbrella', pts, BASE_MS);
    expect(res.verdictKey).toBe('umbrella_take');
    expect(res.reasons.some((r) => r.id === 'wind_umbrella_jacket')).toBe(true);
  });

  it('handles missing air-quality data independently: keeps laundry usable, pauses confident outdoor calls, retains storm warnings', () => {
    const noAirPts = makeSeries(6, (p) => ({ ...p, usAqi: null, pm25: null, pm10: null, uvIndex: null }));
    expect(evaluateActivityDecision('laundry', noAirPts, BASE_MS).verdictKey).toBe('go_ahead');
    expect(evaluateActivityDecision('umbrella', noAirPts, BASE_MS).verdictKey).toBe('umbrella_unlikely');

    const jog = evaluateActivityDecision('jogging', noAirPts, BASE_MS);
    expect(jog.verdictKey).toBe('insufficient_data');
    expect(jog.alternative).toBeNull();
    expect(jog.missingFactors).toContain('usAqi');
    expect(jog.missingFactors).toContain('uvIndex');

    // Storm warning must still surface even when air API is completely missing
    const stormNoAir = makeSeries(6, (p, i) => ({
      ...p,
      usAqi: null,
      uvIndex: null,
      weatherCode: i === 0 ? 95 : 0,
    }));
    const jogStorm = evaluateActivityDecision('jogging', stormNoAir, BASE_MS);
    expect(jogStorm.hasStormOverride).toBe(true);
    expect(jogStorm.verdictKey).toBe('postpone');
  });
});
