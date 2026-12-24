import { RefreshCw } from 'lucide-react';
import { formatDayShort, formatIntervalLabel, formatTimeShort } from '../engine/time';
import type { Dictionary } from '../i18n';
import type { DataSourceMode, ForecastPhase, LanguageCode, ProviderStatus } from '../types/forecast';

interface DataStatusBarProps {
  dict: Dictionary;
  lang: LanguageCode;
  mode: DataSourceMode;
  phase: ForecastPhase;
  timeZone: string;
  startMs: number;
  endMs: number;
  localNowMs: number;
  lastFetchedAtMs: number | null;
  weatherStatus: ProviderStatus;
  airStatus: ProviderStatus;
  isLoading: boolean;
  isOnline: boolean;
  onRetry: () => void;
  onOpenSimulator?: () => void;
  onExitSimulator?: () => void;
}

function errorLabel(status: ProviderStatus, dict: Dictionary): string {
  switch (status.errorCode) {
    case 'rate_limit':
      return dict.status.rateLimitError;
    case 'timeout':
      return dict.status.timeoutError;
    case 'invalid_response':
      return dict.status.invalidResponseError;
    case 'offline':
      return dict.status.offlineError;
    case 'http_error':
      return dict.status.httpError;
    default:
      return dict.status.networkError;
  }
}

export function DataStatusBar({
  dict,
  lang,
  mode,
  phase,
  timeZone,
  startMs,
  endMs,
  localNowMs,
  lastFetchedAtMs,
  weatherStatus,
  airStatus,
  isLoading,
  isOnline,
  onRetry,
  onOpenSimulator,
  onExitSimulator,
}: DataStatusBarProps) {
  const tzSuffix = timeZone === 'Asia/Kolkata' ? 'IST' : timeZone;
  const periodLabel = formatIntervalLabel(startMs, endMs, timeZone, lang);
  const localTimeLabel = `${formatDayShort(localNowMs, timeZone, lang)}, ${formatTimeShort(localNowMs, timeZone, lang)} ${tzSuffix}`;
  const fetchedLabel =
    lastFetchedAtMs !== null
      ? `${formatDayShort(lastFetchedAtMs, timeZone, lang)}, ${formatTimeShort(lastFetchedAtMs, timeZone, lang)} ${tzSuffix}`
      : dict.status.neverFetched;

  const isSettled = phase !== 'loading' && phase !== 'refreshing';
  const hasWeatherError = isSettled && (weatherStatus.state === 'error' || weatherStatus.state === 'stale');
  const hasAirError = isSettled && (airStatus.state === 'error' || airStatus.state === 'stale');
  const hasFailure = phase === 'failed' || phase === 'partial' || phase === 'stale';

  return (
    <div className="full-width">
      {!isOnline && mode !== 'sample' && (
        <div className="notice-bar" role="status">
          <span>
            <strong>{dict.status.offline}:</strong> {dict.status.offlineError}
          </span>
          {onOpenSimulator && (
            <button type="button" className="btn btn-quiet" onClick={onOpenSimulator}>
              {dict.status.loadSample}
            </button>
          )}
        </div>
      )}

      {mode === 'sample' && (
        <div className="notice-bar" role="status">
          <span>
            <strong>{dict.status.sample}:</strong> {dict.status.sampleDetail}
          </span>
          {onExitSimulator && (
            <button type="button" className="btn btn-quiet" onClick={onExitSimulator}>
              {dict.status.exitSample}
            </button>
          )}
        </div>
      )}

      {mode !== 'sample' && phase === 'stale' && (
        <div className="notice-bar" role="status">
          <span>
            <strong>{dict.status.stale}:</strong> {dict.status.staleWarning}
          </span>
          <button type="button" className="btn btn-quiet" onClick={onRetry} disabled={isLoading}>
            <RefreshCw size={14} aria-hidden="true" />
            <span>{dict.retry}</span>
          </button>
        </div>
      )}

      {mode !== 'sample' && (hasWeatherError || hasAirError) && (
        <div className="notice-bar" role="alert">
          <div style={{ display: 'grid', gap: '0.2rem' }}>
            {hasWeatherError && (
              <span>
                <strong>{dict.status.weatherUnavailable}:</strong> {errorLabel(weatherStatus, dict)}
              </span>
            )}
            {hasAirError && (
              <span>
                <strong>{dict.status.airUnavailable}:</strong> {errorLabel(airStatus, dict)}
              </span>
            )}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button type="button" className="btn btn-quiet" onClick={onRetry} disabled={isLoading}>
              <RefreshCw size={14} aria-hidden="true" />
              <span>{dict.retry}</span>
            </button>
            {onOpenSimulator && (
              <button type="button" className="btn btn-accent" onClick={onOpenSimulator}>
                {dict.status.loadSample}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="status-strip reading" aria-label={dict.status.detailsAria}>
        <div className="status-items">
          <span className="status-item">
            <strong>{dict.status.forecastPeriod}:</strong> {periodLabel}
          </span>
          <span className="status-item">
            <strong>{dict.status.localTime}:</strong> {localTimeLabel}
          </span>
          <span className="status-item">
            <strong>{dict.status.lastUpdated}:</strong>{' '}
            {phase === 'loading'
              ? dict.status.loading
              : phase === 'refreshing'
                ? `${fetchedLabel} (${dict.status.updating})`
                : fetchedLabel}
          </span>
        </div>

        {mode !== 'sample' && (
          <button type="button" className="btn btn-quiet" onClick={onRetry} disabled={isLoading}>
            <RefreshCw size={14} aria-hidden="true" />
            <span>{hasFailure ? dict.retry : dict.refresh}</span>
          </button>
        )}
      </div>
    </div>
  );
}
