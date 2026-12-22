import { formatIntervalLabel } from '../engine/time';
import { formatReasonText, type Dictionary } from '../i18n';
import type {
  CityLocation,
  DataSourceMode,
  DecisionResult,
  LanguageCode,
} from '../types/forecast';

/**
 * Format a concise public advisory string suitable for copy/share.
 * Never includes latitude/longitude coordinates or personal identifiers.
 * Conspicuously marks simulation/sample messages.
 */
export function buildShareSummary(params: {
  dict: Dictionary;
  lang: LanguageCode;
  city: CityLocation;
  decision: DecisionResult;
  mode: DataSourceMode;
  timeZone: string;
}): string {
  const { dict, lang, city, decision, mode, timeZone } = params;
  const actDict = dict.activities[decision.activityId];
  const verdict = actDict.verdicts[decision.verdictKey] ?? dict.verdicts[decision.verdictKey];
  const reason = formatReasonText(decision.primaryReason, dict, timeZone, lang);
  const interval = formatIntervalLabel(decision.startMs, decision.endMs, timeZone, lang);
  const cityLabel = city.isCurrentLocation
    ? dict.currentLocationLabel
    : city.admin1
      ? `${city.name}, ${city.admin1}`
      : city.name;

  const statusText =
    mode === 'sample'
      ? dict.shareLabels.simulatedTag
      : mode === 'stale'
        ? dict.status.stale
        : mode === 'unavailable'
          ? dict.status.unavailable
          : dict.status.live;

  const lines: string[] = [];
  if (mode === 'sample') {
    lines.push(`[${dict.simulationBadge.toUpperCase()}] ${dict.shareLabels.simulatedTag}`);
  }
  lines.push(`${dict.shareLabels.city}: ${cityLabel}`);
  lines.push(`${dict.shareLabels.time}: ${interval}`);
  lines.push(`${dict.shareLabels.activity}: ${actDict.question}`);
  lines.push(`${dict.shareLabels.decision}: ${verdict} (${dict.verdicts[decision.verdictKey]})`);
  lines.push(`${dict.shareLabels.reason}: ${reason}`);
  lines.push(`${dict.shareLabels.status}: ${statusText}`);
  lines.push(`${dict.shareLabels.source}: ${dict.shareLabels.sourceValue}`);
  return lines.join('\n');
}
