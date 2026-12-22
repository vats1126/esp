import type { DecisionResult } from '../types/forecast';
import { SEVERITY_RANK } from './decisionEngine';

export type ComparisonOutcome = 'city_a' | 'city_b' | 'tie' | 'incomplete';

export interface CityComparisonResult {
  outcome: ComparisonOutcome;
  a: DecisionResult;
  b: DecisionResult;
}

/**
 * Compare two Indian cities using the exact same activity, start time, duration, and units.
 * Never invent a winner when conditions tie or either forecast is incomplete.
 */
export function compareCityDecisions(
  a: DecisionResult,
  b: DecisionResult,
): CityComparisonResult {
  if (a.isIncomplete || b.isIncomplete || a.severity === 'unknown' || b.severity === 'unknown') {
    return { outcome: 'incomplete', a, b };
  }

  const rankA = SEVERITY_RANK[a.severity];
  const rankB = SEVERITY_RANK[b.severity];

  if (rankA < rankB) return { outcome: 'city_a', a, b };
  if (rankB < rankA) return { outcome: 'city_b', a, b };

  if (a.cautionCount < b.cautionCount) return { outcome: 'city_a', a, b };
  if (b.cautionCount < a.cautionCount) return { outcome: 'city_b', a, b };

  return { outcome: 'tie', a, b };
}
