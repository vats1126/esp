import { RotateCcw } from 'lucide-react';
import { getActivityConfig } from '../config/activities';
import { evaluateWindow } from '../engine/decisionEngine';
import {
  formatDayShort,
  formatHourLabel,
  formatTimeShort,
  getLocalDateKey,
  getRelativeDayKind,
  indexHourlyPoints,
} from '../engine/time';
import type { Dictionary } from '../i18n';
import type { ActivityId, HourlyPoint, LanguageCode } from '../types/forecast';

interface HourlyStripProps {
  dict: Dictionary;
  lang: LanguageCode;
  points: readonly HourlyPoint[];
  activityId: ActivityId;
  selectedStartMs: number;
  nowStartMs: number;
  timeZone: string;
  onSelectHour: (timestampMs: number) => void;
  onResetToNow: () => void;
}

export function HourlyStrip({
  dict,
  lang,
  points,
  activityId,
  selectedStartMs,
  nowStartMs,
  timeZone,
  onSelectHour,
  onResetToNow,
}: HourlyStripProps) {
  const pointMap = indexHourlyPoints(points);
  const activity = getActivityConfig(activityId);

  // Show up to 24 hourly starts from nowStartMs onwards.
  const visibleHours = points
    .filter((pt) => pt.timestampMs >= nowStartMs)
    .slice(0, 24);

  const isAtNow = selectedStartMs === nowStartMs;

  return (
    <section className="hourly-section" aria-label={dict.hourlyStripLabel}>
      <div className="hourly-header">
        <h3 style={{ margin: 0 }}>{dict.hourlyStripLabel}</h3>
        <button
          type="button"
          className="btn btn-quiet"
          onClick={onResetToNow}
          disabled={isAtNow}
        >
          <RotateCcw size={15} aria-hidden="true" />
          <span>{dict.resetToNow}</span>
        </button>
      </div>

      {visibleHours.length === 0 ? (
        <p className="secondary" style={{ margin: '0.5rem 0 0', fontSize: '0.9rem' }}>
          {dict.status.unavailable}
        </p>
      ) : (
        <div className="hourly-scroll" role="group" aria-label={dict.hourlyStripLabel}>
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
          const timeText =
            pt.timestampMs === nowStartMs
              ? formatTimeShort(pt.timestampMs, timeZone, lang)
              : formatHourLabel(pt.timestampMs, timeZone, lang);
          const statusWord = dict.verdicts[evalResult.verdictKey];
          const dayAria = dayKind === 'today' ? dict.today : dayKind === 'tomorrow' ? dict.tomorrow : formatDayShort(pt.timestampMs, timeZone, lang);

          return (
            <button
              key={pt.timestampMs}
              type="button"
              className="hour-btn reading"
              aria-pressed={isSelected}
              aria-label={`${dayAria} ${timeText}: ${statusWord}`}
              onClick={() => onSelectHour(pt.timestampMs)}
            >
              <span className="hour-day">{dayTag || '\u00A0'}</span>
              <span className="hour-time">{timeText}</span>
              <span className="hour-meta">
                <span
                  aria-hidden="true"
                  className={`hour-status-dot ${
                    evalResult.severity === 'avoid'
                      ? 'hour-status-avoid'
                      : evalResult.severity === 'caution'
                        ? 'hour-status-caution'
                        : ''
                  }`}
                />
                <span>
                  {evalResult.metrics.peakRainProbability !== null
                    ? `${Math.round(evalResult.metrics.peakRainProbability)}%`
                    : '—'}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      )}
    </section>
  );
}
