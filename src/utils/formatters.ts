import { roundUsAqi, THRESHOLDS } from '../config/thresholds';

/**
 * Shared display formatters used across Lead, Conditions, Why, Compare, Share, EN & KN.
 * Raw floating-point precision is preserved inside the decision engine; display values
 * are formatted consistently and guarded against rounding across category boundaries.
 */

export function formatUvValue(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  let rounded = Math.round(value * 10) / 10;
  // Never display a value below a WHO boundary as if it reached the boundary.
  if (value < THRESHOLDS.uv.protectMin && rounded >= THRESHOLDS.uv.protectMin) {
    rounded = THRESHOLDS.uv.protectMin - 0.1;
  } else if (value < THRESHOLDS.uv.highMin && rounded >= THRESHOLDS.uv.highMin) {
    rounded = THRESHOLDS.uv.highMin - 0.1;
  } else if (value < THRESHOLDS.uv.avoidMiddayMin && rounded >= THRESHOLDS.uv.avoidMiddayMin) {
    rounded = THRESHOLDS.uv.avoidMiddayMin - 0.1;
  } else if (value < THRESHOLDS.uv.extremeMin && rounded >= THRESHOLDS.uv.extremeMin) {
    rounded = THRESHOLDS.uv.extremeMin - 0.1;
  }
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function formatAqiValue(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  return String(roundUsAqi(value));
}

function roundWithUpperGuards(value: number, boundaries: readonly number[]): number {
  let rounded = Math.round(value);
  for (const boundary of boundaries) {
    if (value < boundary && rounded >= boundary) {
      rounded = boundary - 1;
    }
  }
  return rounded;
}

export function formatTempValue(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const rounded = roundWithUpperGuards(value, [
    THRESHOLDS.planning.heatCautionC,
    THRESHOLDS.planning.heatAvoidC,
  ]);
  return `${rounded}°C`;
}

export function formatTempNumber(value: number | null | undefined): number {
  if (value === null || value === undefined || !Number.isFinite(value)) return 0;
  return roundWithUpperGuards(value, [
    THRESHOLDS.planning.heatCautionC,
    THRESHOLDS.planning.heatAvoidC,
  ]);
}

export function formatWindValue(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const rounded = roundWithUpperGuards(value, [
    THRESHOLDS.planning.windCautionKmh,
    THRESHOLDS.planning.windAvoidKmh,
  ]);
  return `${rounded} km/h`;
}

export function formatWindNumber(value: number | null | undefined): number {
  if (value === null || value === undefined || !Number.isFinite(value)) return 0;
  return roundWithUpperGuards(value, [
    THRESHOLDS.planning.windCautionKmh,
    THRESHOLDS.planning.windAvoidKmh,
  ]);
}

export function formatRainValue(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const rounded = roundWithUpperGuards(value, [
    THRESHOLDS.planning.laundryRainCautionPct,
    THRESHOLDS.planning.outdoorRainCautionPct,
    THRESHOLDS.planning.laundryRainAvoidPct,
    THRESHOLDS.planning.outdoorRainAvoidPct,
  ]);
  return `${rounded}%`;
}

export function formatRainNumber(value: number | null | undefined): number {
  if (value === null || value === undefined || !Number.isFinite(value)) return 0;
  return roundWithUpperGuards(value, [
    THRESHOLDS.planning.laundryRainCautionPct,
    THRESHOLDS.planning.outdoorRainCautionPct,
    THRESHOLDS.planning.laundryRainAvoidPct,
    THRESHOLDS.planning.outdoorRainAvoidPct,
  ]);
}

export function formatHumidityValue(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const rounded = roundWithUpperGuards(value, [THRESHOLDS.planning.laundryHighHumidityPct]);
  return `${rounded}%`;
}

export function formatHumidityNumber(value: number | null | undefined): number {
  if (value === null || value === undefined || !Number.isFinite(value)) return 0;
  return roundWithUpperGuards(value, [THRESHOLDS.planning.laundryHighHumidityPct]);
}

export function formatPmValue(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  const rounded = Math.round(value * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} µg/m³`;
}
