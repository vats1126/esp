import { AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { getActivityConfig } from '../config/activities';
import { formatIntervalLabel, formatTimeShort, getRelativeDayKind } from '../engine/time';
import { formatReasonText, type Dictionary } from '../i18n';
import type { AlternativeSlot, DecisionResult, DataSourceMode, LanguageCode } from '../types/forecast';

interface LeadDecisionProps {
  dict: Dictionary;
  lang: LanguageCode;
  decision: DecisionResult;
  timeZone: string;
  referenceMs: number;
  mode: DataSourceMode;
  cityName: string;
  whyOpen: boolean;
  onToggleWhy: () => void;
  onSelectAlternative: (startMs: number) => void;
}

function formatAlternativeText(
  alt: AlternativeSlot,
  dict: Dictionary,
  timeZone: string,
  referenceMs: number,
  lang: LanguageCode,
): { dayAndInterval: string; improvement: string } {
  const dayKind = getRelativeDayKind(alt.startMs, referenceMs, timeZone);
  const dayWord =
    dayKind === 'today' ? dict.today : dayKind === 'tomorrow' ? dict.tomorrow : '';
  const interval = formatIntervalLabel(alt.startMs, alt.endMs, timeZone, lang);
  const dayAndInterval = dayWord ? `${dayWord}, ${interval}` : interval;

  const imp = alt.improvement;
  let improvement = '';
  switch (imp.kind) {
    case 'no_storm':
      improvement = dict.alternativeImprovement.no_storm;
      break;
    case 'daylight':
      improvement = dict.alternativeImprovement.daylight;
      break;
    case 'lower_uv':
      improvement = dict.alternativeImprovement.lower_uv(imp.fromValue ?? 0, imp.toValue ?? 0);
      break;
    case 'lower_aqi':
      improvement = dict.alternativeImprovement.lower_aqi(imp.fromValue ?? 0, imp.toValue ?? 0);
      break;
    case 'lower_rain':
      improvement = dict.alternativeImprovement.lower_rain(imp.fromValue ?? 0, imp.toValue ?? 0);
      break;
    case 'cooler':
      improvement = dict.alternativeImprovement.cooler(imp.fromValue ?? 0, imp.toValue ?? 0);
      break;
    case 'calmer_wind':
      improvement = dict.alternativeImprovement.calmer_wind(imp.fromValue ?? 0, imp.toValue ?? 0);
      break;
    case 'lower_humidity':
      improvement = dict.alternativeImprovement.lower_humidity(imp.fromValue ?? 0, imp.toValue ?? 0);
      break;
  }

  return { dayAndInterval, improvement };
}

export function LeadDecision({
  dict,
  lang,
  decision,
  timeZone,
  referenceMs,
  mode,
  cityName,
  whyOpen,
  onToggleWhy,
  onSelectAlternative,
}: LeadDecisionProps) {
  const activity = getActivityConfig(decision.activityId);
  const actDict = dict.activities[decision.activityId];
  const intervalLabel = formatIntervalLabel(decision.startMs, decision.endMs, timeZone, lang);
  const dayKind = getRelativeDayKind(decision.startMs, referenceMs, timeZone);
  const dayLabel = dayKind === 'today' ? dict.today : dayKind === 'tomorrow' ? dict.tomorrow : '';

  const verdictLine =
    actDict.verdicts[decision.verdictKey] ?? dict.verdicts[decision.verdictKey];
  const actionLine = actDict.actions[decision.verdictKey] ?? '';
  const reasonLine = formatReasonText(decision.primaryReason, dict, timeZone, lang);
  const modeLabel =
    mode === 'sample'
      ? dict.status.sample
      : mode === 'stale'
        ? dict.status.stale
        : mode === 'unavailable'
          ? dict.status.unavailable
          : `${dict.status.live} · ${cityName}`;

  const severityTagClass =
    decision.severity === 'avoid'
      ? 'verdict-tag verdict-tag-avoid'
      : decision.severity === 'caution'
        ? 'verdict-tag verdict-tag-caution'
        : 'verdict-tag';

  const altInfo = decision.alternative
    ? formatAlternativeText(decision.alternative, dict, timeZone, referenceMs, lang)
    : null;

  const missingFactorNames = decision.missingFactors
    .map((f) => dict.factors[f])
    .join(', ');

  const liveAnnouncement = `${actDict.question} ${verdictLine} ${reasonLine}`;

  return (
    <div id="main-decision">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <p className="kicker">
        <span>{modeLabel}</span>
        <span className="kicker-sep" aria-hidden="true">/</span>
        <span className="kicker-meta reading">
          {dayLabel ? `${dayLabel} · ` : ''}
          {intervalLabel} ({dict.durationAssessed(decision.durationHours)})
        </span>
      </p>

      <h1>{actDict.question}</h1>

      <div className="verdict-block">
        <div className="verdict-header">
          <p
            className={`verdict ${decision.severity === 'avoid' ? 'verdict-avoid' : ''}`}
          >
            {verdictLine}
          </p>
          <span className={severityTagClass}>
            {decision.severity === 'avoid' && <AlertTriangle size={14} aria-hidden="true" />}
            {dict.verdicts[decision.verdictKey]}
          </span>
        </div>

        <p className="lead-reason">{reasonLine}</p>

        {actionLine && <p className="lead-action">{actionLine}</p>}

        {decision.isIncomplete && decision.missingFactors.length > 0 && (
          <p className="lead-action" role="status">
            <strong>{dict.missingDataNotice(missingFactorNames)}</strong>
          </p>
        )}

        {decision.overlayWarnings.length > 0 && (
          <div className="overlay-warning" role="note">
            <p className="overlay-warning-title">
              <AlertTriangle size={15} aria-hidden="true" />
              <span>{dict.overlayWarningHeading}</span>
            </p>
            {decision.overlayWarnings.map((warning) => (
              <p key={`${warning.id}-${warning.atTimestampMs ?? 'na'}`}>
                {formatReasonText(warning, dict, timeZone, lang)}
              </p>
            ))}
          </div>
        )}

        {activity.supportsAlternative && altInfo && decision.alternative && (
          <div className="alternative-box">
            <p className="alternative-copy">
              <span className="alternative-label">{dict.alternativePrefix}:</span>
              <span className="reading">
                <strong>{altInfo.dayAndInterval}</strong> — {altInfo.improvement}.
              </span>
            </p>
            <button
              type="button"
              className="btn btn-quiet"
              onClick={() => onSelectAlternative(decision.alternative!.startMs)}
            >
              {dict.alternativeApply} ({formatTimeShort(decision.alternative.startMs, timeZone, lang)})
            </button>
          </div>
        )}

        {activity.supportsAlternative &&
          !altInfo &&
          !decision.isIncomplete &&
          decision.severity !== 'good' && (
            <div className="alternative-box">
              <p className="alternative-copy secondary">{dict.alternativeNone}</p>
            </div>
          )}

        <div className="lead-controls-row">
          <button
            type="button"
            className="btn-link"
            aria-expanded={whyOpen}
            aria-controls="why-disclosure-panel"
            onClick={onToggleWhy}
          >
            {whyOpen ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
            <span>{whyOpen ? dict.whyToggleHide : dict.whyToggleShow}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
