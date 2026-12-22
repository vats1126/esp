import { describe, expect, it } from 'vitest';
import { HOUR_MS } from '../config/cities';
import { evaluateActivityDecision } from '../engine/decisionEngine';
import {
  buildSimulationPoints,
  DEFAULT_SIMULATION_OVERRIDES,
  SIMULATION_START_MS,
} from '../fixtures/simulation';
import { buildShareSummary } from '../utils/share';
import { DEFAULT_CITY } from '../config/cities';
import { getDictionary } from '../i18n';

describe('60-second presentation sequence & share summary', () => {
  it('matches all 4 steps of the Prompt 3 demo sequence deterministically', () => {
    // Step 1: Default Mysuru 10 am fixture -> cricket recommends 4–6 pm IST (lower UV 9 -> 2)
    const defaultPts = buildSimulationPoints(DEFAULT_SIMULATION_OVERRIDES);
    const step1 = evaluateActivityDecision('cricket', defaultPts, SIMULATION_START_MS, 'Asia/Kolkata');
    expect(step1.verdictKey).toBe('postpone');
    expect(step1.alternative?.startMs).toBe(SIMULATION_START_MS + 6 * HOUR_MS);
    expect(step1.alternative?.endMs).toBe(SIMULATION_START_MS + 8 * HOUR_MS);
    expect(step1.alternative?.improvement.kind).toBe('lower_uv');

    // Step 2: Same forecast -> drying clothes succeeds while surfacing separate UV 9 warning
    const step2 = evaluateActivityDecision('laundry', defaultPts, SIMULATION_START_MS, 'Asia/Kolkata');
    expect(step2.verdictKey).toBe('go_ahead');
    expect(step2.overlayWarnings.some((w) => w.factor === 'uvIndex' && w.value === 9)).toBe(true);

    // Step 3: Raise rain chance to 80% over first 3 hours -> laundry waits, umbrella recommends carrying one
    const rainyPts = buildSimulationPoints({
      ...DEFAULT_SIMULATION_OVERRIDES,
      rainProbability: 80,
    });
    const step3Laundry = evaluateActivityDecision('laundry', rainyPts, SIMULATION_START_MS, 'Asia/Kolkata');
    const step3Umbrella = evaluateActivityDecision('umbrella', rainyPts, SIMULATION_START_MS, 'Asia/Kolkata');
    expect(step3Laundry.verdictKey).toBe('wait');
    expect(step3Umbrella.verdictKey).toBe('umbrella_take');

    // Step 4: Turn on thunderstorms -> storm overrides umbrella & everything else
    const stormPts = buildSimulationPoints({
      ...DEFAULT_SIMULATION_OVERRIDES,
      rainProbability: 80,
      stormEnabled: true,
    });
    const step4Umbrella = evaluateActivityDecision('umbrella', stormPts, SIMULATION_START_MS, 'Asia/Kolkata');
    expect(step4Umbrella.hasStormOverride).toBe(true);
    expect(step4Umbrella.verdictKey).toBe('umbrella_storm_override');

    // Reset clears contradictory weather codes
    const resetPts = buildSimulationPoints(DEFAULT_SIMULATION_OVERRIDES);
    expect(resetPts[0].weatherCode).toBe(0);
    expect(resetPts[1].weatherCode).toBe(0);
    expect(resetPts[2].weatherCode).toBe(0);
  });

  it('marks simulated share messages conspicuously and omits coordinates', () => {
    const pts = buildSimulationPoints(DEFAULT_SIMULATION_OVERRIDES);
    const dec = evaluateActivityDecision('cricket', pts, SIMULATION_START_MS, 'Asia/Kolkata');
    const text = buildShareSummary({
      dict: getDictionary('en'),
      lang: 'en',
      city: DEFAULT_CITY,
      decision: dec,
      mode: 'sample',
      timeZone: 'Asia/Kolkata',
    });
    expect(text).toContain('SIMULATION');
    expect(text).toContain('Mysuru');
    expect(text).not.toContain('12.2958');
    expect(text).not.toContain('76.6394');
    expect(text).toContain('IST');
  });
});
