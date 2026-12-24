import { useEffect, useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { getActivityConfig } from '../config/activities';
import { evaluateWindow } from '../engine/decisionEngine';
import {
  formatDayShort,
  formatHourLabel,
  formatIntervalLabel,
  formatTimeShort,
  getLocalDateKey,
  getRelativeDayKind,
  indexHourlyPoints,
} from '../engine/time';
import type { Dictionary } from '../i18n';
import type { ActivityId, ForecastPhase, HourlyPoint, LanguageCode, Severity, VerdictKey } from '../types/forecast';
import { formatRainValue } from '../utils/formatters';

interface HourlyStripProps {
  dict: Dictionary;
  lang: LanguageCode;
  points: readonly HourlyPoint[];
  phase: ForecastPhase;
  activityId: ActivityId;
  selectedStartMs: number;
  recommendedStartMs: number | null;
  nowStartMs: number;
  timeZone: string;
  onSelectHour: (timestampMs: number) => void;
  onResetToNow: () => void;
}

function TileStatusIcon({ severity }: { severity: Severity }) {
  switch (severity) {
    case 'good':
      return <CheckCircle2 size={14} aria-hidden="true" />;
    case 'caution':
      return <AlertTriangle size={14} aria-hidden="true" />;
    case 'avoid':
      return <XCircle size={14} aria-hidden="true" />;
    default:
      return <HelpCircle size={14} aria-hidden="true" />;
  }
}

function shortTileLabel(
  activityId: ActivityId,
  verdictKey: VerdictKey,
  severity: Severity,
  dict: Dictionary,
): string {
  if (activityId === 'umbrella') {
    if (verdictKey === 'umbrella_storm_override') return dict.timelineStatus.umbrellaStorm;
    if (verdictKey === 'umbrella_take') return dict.timelineStatus.umbrellaTake;
    if (verdictKey === 'umbrella_consider') return dict.timelineStatus.umbrellaMaybe;
    if (verdictKey === 'umbrella_unlikely') return dict.timelineStatus.umbrellaDry;
    return dict.timelineStatus.unknown;
  }
  if (severity === 'good') return dict.timelineStatus.good;
  if (severity === 'caution') return dict.timelineStatus.caution;
  if (severity === 'avoid') return dict.timelineStatus.avoid;
  return dict.timelineStatus.unknown;
}

export function HourlyStrip({
  dict,
  lang,
  points,
  phase,
  activityId,
  selectedStartMs,
  recommendedStartMs,
  nowStartMs,
  timeZone,
  onSelectHour,
  onResetToNow,
}: HourlyStripProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<Map<number, HTMLButtonElement | null>>(new Map());

  const pointMap = indexHourlyPoints(points);
  const activity = getActivityConfig(activityId);
  const visibleHours = points.filter((pt) => pt.timestampMs >= nowStartMs).slice(0, 24);
  const isAtNow = selectedStartMs === nowStartMs;

  // Keep selected START tile revealed cleanly when changed via "Choose this time →".
  useEffect(() => {
    const node = tileRefs.current.get(selectedStartMs);
    if (!node || typeof node.scrollIntoView !== 'function') return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    node.scrollIntoView({
      inline: 'nearest',
      block: 'nearest',
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }, [selectedStartMs]);

  const pageBy = (direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollBy({
      left: direction * Math.max(260, el.clientWidth * 0.8),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  };

  if (phase === 'loading') {
    return (
      <section className="timeline-section full-width" aria-label={dict.planYourDay} aria-busy="true">
        <div className="timeline-header">
          <div className="timeline-title-group">
            <h2>{dict.planYourDay}</h2>
            <span className="timeline-duration">{dict.durationWindows(activity.durationHours)}</span>
          </div>
        </div>
        <div className="skeleton-block skeleton-card" aria-hidden="true" />
      </section>
    );
  }

  return (
    <section className="timeline-section full-width" aria-label={dict.planYourDay}>
      <div className="timeline-header">
        <div className="timeline-title-group">
          <h2>{dict.planYourDay}</h2>
          <span className="timeline-duration">{dict.durationWindows(activity.durationHours)}</span>
        </div>

        <div className="timeline-nav-group">
          {!isAtNow && (
            <button
              type="button"
              className="btn btn-quiet"
              onClick={onResetToNow}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>{dict.resetToNow}</span>
            </button>
          )}
          <button
            type="button"
            className="pager-btn"
            aria-label={dict.prevHours}
            onClick={() => pageBy(-1)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="pager-btn"
            aria-label={dict.nextHours}
            onClick={() => pageBy(1)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {visibleHours.length === 0 ? (
        <p className="secondary" style={{ margin: '0.25rem 0 0', fontSize: '0.9375rem' }}>
          {dict.status.unavailable}
        </p>
      ) : (
        <div
          ref={scrollRef}
          className="timeline-scroll"
          role="group"
          aria-label={dict.hourlyStripLabel}
        >
          {visibleHours.map((pt, index) => {
            const prev = index > 0 ? visibleHours[index - 1] : null;
            const dateChanged =
              prev !== null &&
              getLocalDateKey(pt.timestampMs, timeZone) !==
                getLocalDateKey(prev.timestampMs, timeZone);
            const dayKind = getRelativeDayKind(pt.timestampMs, nowStartMs, timeZone);

            let dayTag = '';
            if (pt.timestampMs === nowStartMs) {
              dayTag = dict.now;
            } else if (dateChanged) {
              dayTag =
                dayKind === 'tomorrow'
                  ? dict.tomorrow
                  : formatDayShort(pt.timestampMs, timeZone, lang);
            }

            const evalResult = evaluateWindow(activity.id, pointMap, pt.timestampMs, timeZone);
            const isSelected = pt.timestampMs === selectedStartMs;
            // ONLY mark the exact recommended START tile (never color subsequent overlap hours green!)
            const isRecommendedStart =
              recommendedStartMs !== null && pt.timestampMs === recommendedStartMs;

            const timeText =
              pt.timestampMs === nowStartMs
                ? formatTimeShort(pt.timestampMs, timeZone, lang)
                : formatHourLabel(pt.timestampMs, timeZone, lang);
            const statusText = shortTileLabel(
              activity.id,
              evalResult.verdictKey,
              evalResult.severity,
              dict,
            );
            const rainFormatted = formatRainValue(evalResult.metrics.peakRainProbability);

            const dayAria =
              dayKind === 'today'
                ? dict.today
                : dayKind === 'tomorrow'
                  ? dict.tomorrow
                  : formatDayShort(pt.timestampMs, timeZone, lang);
            const intervalAria = formatIntervalLabel(
              evalResult.startMs,
              evalResult.endMs,
              timeZone,
              lang,
            );
            const recAria = isRecommendedStart ? `, ${dict.recommendedBadge}` : '';

            return (
              <button
                key={pt.timestampMs}
                ref={(node) => {
                  tileRefs.current.set(pt.timestampMs, node);
                }}
                type="button"
                className={`hour-tile reading ${isRecommendedStart ? 'hour-tile-recommended' : ''}`}
                aria-pressed={isSelected}
                aria-label={`${dayAria} ${intervalAria}: ${dict.verdicts[evalResult.verdictKey]}${recAria}`}
                onClick={() => onSelectHour(pt.timestampMs)}
              >
                <span className="hour-tile-top">
                  <span className="hour-day-tag">{dayTag || '\u00A0'}</span>
                  {isRecommendedStart && (
                    <span className="hour-rec-pill">{dict.recommendedBadge}</span>
                  )}
                </span>

                <span className="hour-time-label">{timeText}</span>

                <span className={`hour-status-row hour-status-${evalResult.severity}`}>
                  <TileStatusIcon severity={evalResult.severity} />
                  <span>{statusText}</span>
                </span>

                <span className="hour-rain-label">
                  {rainFormatted ? dict.rainLabel(rainFormatted) : dict.whyNoData}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
