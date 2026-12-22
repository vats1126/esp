import { formatDayShort, formatIntervalLabel, formatTimeShort } from '../engine/time';
import type { Dictionary } from '../i18n';
import type { DataSourceMode, LanguageCode } from '../types/forecast';

interface DataStatusBarProps {
  dict: Dictionary;
  lang: LanguageCode;
  mode: DataSourceMode;
  timeZone: string;
  startMs: number;
  endMs: number;
  localNowMs: number;
  lastFetchedAtMs: number | null;
}

export function DataStatusBar({
  dict,
  lang,
  mode,
  timeZone,
  startMs,
  endMs,
  localNowMs,
  lastFetchedAtMs,
}: DataStatusBarProps) {
  const periodLabel = formatIntervalLabel(startMs, endMs, timeZone, lang);
  const localTimeLabel = `${formatDayShort(localNowMs, timeZone, lang)}, ${formatTimeShort(localNowMs, timeZone, lang)} ${timeZone === 'Asia/Kolkata' ? 'IST' : timeZone}`;
  const fetchedLabel =
    lastFetchedAtMs !== null
      ? `${formatDayShort(lastFetchedAtMs, timeZone, lang)}, ${formatTimeShort(lastFetchedAtMs, timeZone, lang)} ${timeZone === 'Asia/Kolkata' ? 'IST' : timeZone}`
      : dict.status.neverFetched;

  return (
    <div className="full-width">
      {mode === 'sample' && (
        <div className="notice-bar" role="status">
          <span>
            <strong>{dict.status.sample}:</strong> {dict.status.sampleDetail}
          </span>
        </div>
      )}

      <div className="status-strip reading" aria-label="Forecast status details">
        <div className="status-items">
          <span className="status-item">
            <strong>{dict.status.forecastPeriod}:</strong> {periodLabel}
          </span>
          <span className="status-item">
            <strong>{dict.status.localTime}:</strong> {localTimeLabel}
          </span>
          <span className="status-item">
            <strong>{dict.status.lastUpdated}:</strong> {fetchedLabel}
          </span>
        </div>
      </div>
    </div>
  );
}
