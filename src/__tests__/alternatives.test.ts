import { describe, expect, it } from 'vitest';
import { HOUR_MS } from '../config/cities';
import { compareCityDecisions } from '../engine/compare';
import { evaluateActivityDecision } from '../engine/decisionEngine';
import { buildSimulationPoints, SIMULATION_START_MS } from '../fixtures/simulation';
import type { HourlyPoint } from '../types/forecast';

function makePoint(timestampMs: number, overrides: Partial<HourlyPoint> = {}): HourlyPoint {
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

describe('alternatives and two-city comparison', () => {
  it('recommends 4–6 pm IST for cricket at 10 am in the Mysuru simulation (UV 9 -> UV 2)', () => {
    const pts = buildSimulationPoints();
    const res = evaluateActivityDecision('cricket', pts, SIMULATION_START_MS, 'Asia/Kolkata');
    expect(res.verdictKey).toBe('postpone');
    expect(res.alternative).not.toBeNull();
    // 10 am + 6 hours = 4 pm IST
    expect(res.alternative?.startMs).toBe(SIMULATION_START_MS + 6 * HOUR_MS);
    expect(res.alternative?.endMs).toBe(SIMULATION_START_MS + 8 * HOUR_MS);
    expect(res.alternative?.improvement.kind).toBe('lower_uv');
    expect(res.alternative?.improvement.fromValue).toBe(9);
    expect(res.alternative?.improvement.toValue).toBe(2);
  });

  it('returns null when no strictly better complete window exists in the next 24 hours', () => {
    const pts: HourlyPoint[] = [];
    for (let i = 0; i <= 28; i += 1) {
      pts.push(makePoint(SIMULATION_START_MS + i * HOUR_MS, { uvIndex: 9 }));
    }
    const res = evaluateActivityDecision('jogging', pts, SIMULATION_START_MS, 'Asia/Kolkata');
    expect(res.verdictKey).toBe('postpone');
    expect(res.alternative).toBeNull();
  });

  it('ranks by severity, then cautionCount, then earliest start', () => {
    const pts: HourlyPoint[] = [];
    for (let i = 0; i <= 28; i += 1) {
      const hour = i;
      let uvIndex = 9; // avoid (now = 0)
      let apparentTemperature = 27;
      if (hour === 1) {
        uvIndex = 4; // caution (1 caution)
      } else if (hour === 2) {
        uvIndex = 2; // good (0 cautions)
      } else if (hour === 3) {
        uvIndex = 2; // good (0 cautions, later than hour 2)
      } else {
        apparentTemperature = 27;
      }
      pts.push(makePoint(SIMULATION_START_MS + i * HOUR_MS, { uvIndex, apparentTemperature }));
    }
    const res = evaluateActivityDecision('jogging', pts, SIMULATION_START_MS, 'Asia/Kolkata');
    expect(res.alternative?.startMs).toBe(SIMULATION_START_MS + 2 * HOUR_MS);
  });

  it('never suggests delaying a trip to avoid carrying an umbrella', () => {
    const pts = buildSimulationPoints({
      usAqi: 45,
      uvIndex: 2,
      rainProbability: 80,
      apparentTemperature: 28,
      humidity: 50,
      windSpeed: 10,
      stormEnabled: false,
    });
    const res = evaluateActivityDecision('umbrella', pts, SIMULATION_START_MS, 'Asia/Kolkata');
    expect(res.verdictKey).toBe('umbrella_take');
    expect(res.alternative).toBeNull();
  });

  it('compares two cities fairly without inventing a winner on ties or missing data', () => {
    const goodPts = Array.from({ length: 10 }, (_, i) =>
      makePoint(SIMULATION_START_MS + i * HOUR_MS, { uvIndex: 2 }),
    );
    const cautionPts = Array.from({ length: 10 }, (_, i) =>
      makePoint(SIMULATION_START_MS + i * HOUR_MS, { uvIndex: 5 }),
    );
    const missingPts = Array.from({ length: 10 }, (_, i) =>
      makePoint(SIMULATION_START_MS + i * HOUR_MS, { uvIndex: null }),
    );

    const decGood = evaluateActivityDecision('jogging', goodPts, SIMULATION_START_MS, 'Asia/Kolkata');
    const decGood2 = evaluateActivityDecision('jogging', goodPts, SIMULATION_START_MS, 'Asia/Kolkata');
    const decCaution = evaluateActivityDecision('jogging', cautionPts, SIMULATION_START_MS, 'Asia/Kolkata');
    const decMissing = evaluateActivityDecision('jogging', missingPts, SIMULATION_START_MS, 'Asia/Kolkata');

    expect(compareCityDecisions(decGood, decCaution).outcome).toBe('city_a');
    expect(compareCityDecisions(decCaution, decGood).outcome).toBe('city_b');
    expect(compareCityDecisions(decGood, decGood2).outcome).toBe('tie');
    expect(compareCityDecisions(decGood, decMissing).outcome).toBe('incomplete');
  });
});
