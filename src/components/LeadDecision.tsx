import type { RefObject } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Share2,
  XCircle,
} from 'lucide-react';
import { getActivityConfig } from '../config/activities';
import { formatIntervalLabel, getRelativeDayKind } from '../engine/time';
import { formatReasonText, type Dictionary } from '../i18n';
import type {
  AlternativeSlot,
  DataSourceMode,
  DecisionResult,
  ForecastPhase,
  LanguageCode,
  Severity,
} from '../types/forecast';

interface LeadDecisionProps {
  dict: Dictionary;
  lang: LanguageCode;
  decision: DecisionResult;
  phase: ForecastPhase;
  timeZone: string;
  referenceMs: number;
  mode: DataSourceMode;
  cityName: string;
  whyOpen: boolean;
  shareOpen: boolean;
  shareButtonRef: RefObject<HTMLButtonElement | null>;
  onToggleWhy: () => void;
  onToggleShare: () => void;
  onSelectAlternative: (startMs: number) => void;
}

function StatusIcon({ severity }: { severity: Severity }) {
  switch (severity) {
    case 'good':
      return <CheckCircle2 size={15} aria-hidden="true" />;
    case 'caution':
      return <AlertTriangle size={15} aria-hidden="true" />;
    case 'avoid':
      return <XCircle size={15} aria-hidden="true" />;
    default:
      return <HelpCircle size={15} aria-hidden="true" />;
  }
}

function formatAlternativeCopy(
  alt: AlternativeSlot,
  dict: Dictionary,
  timeZone: string,
  referenceMs: number,
  lang: LanguageCode,
): { heading: string; timeRange: string; improvement: string } {
  const dayKind = getRelativeDayKind(alt.startMs, referenceMs, timeZone);
  const heading =
    dayKind === 'today'
      ? dict.betterTimeToday
      : dayKind === 'tomorrow'
        ? dict.betterTimeTomorrow
        : dict.betterTimeGeneric;

  const timeRange = formatIntervalLabel(alt.startMs, alt.endMs, timeZone, lang);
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
  return { heading, timeRange, improvement };
}

export function LeadDecision({
  dict,
  lang,
  decision,
  phase,
  timeZone,
  referenceMs,
  mode,
  cityName,
  whyOpen,
  shareOpen,
  shareButtonRef,
  onToggleWhy,
  onToggleShare,
  onSelectAlternative,
}: LeadDecisionProps) {
  const activity = getActivityConfig(decision.activityId);
  const actDict = dict.activities[decision.activityId];

  // Stable loading skeleton on cold start / city change — never flash "missing data" prematurely!
  if (phase === 'loading') {
    return (
      <div id="main-decision" aria-busy="true" aria-live="polite">
        <p className="kicker">
          <span className="kicker-accent">{dict.status.checkingCity(cityName)}</span>
        </p>
        <div className="skeleton-block skeleton-kicker" aria-hidden="true" />
        <div className="skeleton-block skeleton-h1" aria-hidden="true" />
        <div className="skeleton-block skeleton-line" aria-hidden="true" />
        <div className="skeleton-block skeleton-line-short" aria-hidden="true" />
        <div className="skeleton-block skeleton-card" aria-hidden="true" />
      </div>
    );
  }

  const intervalLabel = formatIntervalLabel(decision.startMs, decision.endMs, timeZone, lang);
  const dayKind = getRelativeDayKind(decision.startMs, referenceMs, timeZone);
  const dayLabel = dayKind === 'today' ? dict.today : dayKind === 'tomorrow' ? dict.tomorrow : '';

  const verdictLine =
    actDict.verdicts[decision.verdictKey] ?? dict.verdicts[decision.verdictKey];
  const actionLine = actDict.actions[decision.verdictKey] ?? '';
  const reasonLine = formatReasonText(decision.primaryReason, dict, timeZone, lang);

  const modeBadge =
    mode === 'sample'
      ? dict.status.sample
      : phase === 'refreshing'
        ? dict.status.updating
        : phase === 'stale'
          ? dict.status.stale
          : phase === 'partial'
            ? dict.status.partial
            : mode === 'unavailable'
              ? dict.status.unavailable
              : dict.status.live;

  const chipClass =
    decision.severity === 'good'
      ? 'status-chip status-chip-good'
      : decision.severity === 'caution'
        ? 'status-chip status-chip-caution'
        : decision.severity === 'avoid'
          ? 'status-chip status-chip-avoid'
          : 'status-chip status-chip-unknown';

  const altInfo = decision.alternative
    ? formatAlternativeCopy(decision.alternative, dict, timeZone, referenceMs, lang)
    : null;

  const missingFactorNames = decision.missingFactors
    .map((f) => dict.factors[f])
    .join(', ');

  // Only show missing-data line if requests actually settled (never during loading).
  const showMissingLine =
    decision.isIncomplete &&
    decision.missingFactors.length > 0 &&
    (phase === 'partial' || phase === 'failed' || phase === 'ready' || phase === 'stale');

  // Avoid duplicating the exact same phrase in both chip and verdict line.
  const liveAnnouncement = `${actDict.question} ${verdictLine} ${reasonLine}`;

  return (
    <div id="main-decision" aria-busy={phase === 'refreshing'}>
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <p className="kicker">
        <span className="kicker-accent">{modeBadge}</span>
        <span className="kicker-sep" aria-hidden="true">·</span>
        <span>{cityName}</span>
        <span className="kicker-sep" aria-hidden="true">·</span>
        <span className="reading">
          {dayLabel ? `${dayLabel}, ` : ''}
          {intervalLabel}
        </span>
      </p>

      <h1>{actDict.question}</h1>

      <div className="verdict-row">
        <span className={chipClass}>
          <StatusIcon severity={decision.severity} />
          <span>{dict.verdicts[decision.verdictKey]}</span>
        </span>
        <p className={`verdict ${decision.severity === 'avoid' ? 'verdict-avoid' : ''}`}>
          {verdictLine}
        </p>
      </div>

      <p className="lead-reason">{reasonLine}</p>
      {actionLine && <p className="lead-action">{actionLine}</p>}

      {showMissingLine && (
        <p className="lead-action" role="status" style={{ fontWeight: 600 }}>
          {dict.missingDataNotice(missingFactorNames)}
        </p>
      )}

      {decision.overlayWarnings.length > 0 && (
        <div className="overlay-warning" role="note">
          <p className="overlay-warning-title">
            <AlertTriangle size={14} aria-hidden="true" />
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
        <div className="rec-panel">
          <div className="rec-copy">
            <p className="rec-label">{altInfo.heading}</p>
            <p className="rec-time reading">{altInfo.timeRange}</p>
            <p className="rec-detail reading">{altInfo.improvement}.</p>
          </div>
          <button
            type="button"
            className="btn-cta-red"
            onClick={() => onSelectAlternative(decision.alternative!.startMs)}
          >
            <span>{dict.chooseThisTime}</span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      )}

      {activity.supportsAlternative &&
        !altInfo &&
        !decision.isIncomplete &&
        decision.severity !== 'good' && (
          <p className="no-alt-note">{dict.alternativeNone}</p>
        )}

      <div className="lead-actions-row">
        <button
          ref={shareButtonRef}
          type="button"
          className="btn-share-inline"
          aria-expanded={shareOpen}
          aria-controls="share-panel"
          onClick={onToggleShare}
        >
          <Share2 size={15} aria-hidden="true" />
          <span>{dict.shareOpen}</span>
        </button>

        <button
          type="button"
          className="btn-link"
          aria-expanded={whyOpen}
          aria-controls="why-disclosure-panel"
          onClick={onToggleWhy}
        >
          {whyOpen ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}
          <span>{whyOpen ? dict.whyToggleHide : dict.whyToggleShow}</span>
        </button>
      </div>
    </div>
  );
}
