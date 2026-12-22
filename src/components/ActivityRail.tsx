import {
  Bike,
  Droplets,
  Footprints,
  Shirt,
  Trophy,
  Umbrella,
} from 'lucide-react';
import { ACTIVITIES } from '../config/activities';
import { describeWeatherCode, type Dictionary } from '../i18n';
import type { ActivityConfig, ActivityId, WindowMetrics } from '../types/forecast';

interface ActivityRailProps {
  dict: Dictionary;
  selectedActivityId: ActivityId;
  metrics: WindowMetrics;
  onSelectActivity: (id: ActivityId) => void;
}

function ActivityIcon({ icon }: { icon: ActivityConfig['icon'] }) {
  switch (icon) {
    case 'footprints':
      return <Footprints size={17} aria-hidden="true" />;
    case 'trophy':
      return <Trophy size={17} aria-hidden="true" />;
    case 'bike':
      return <Bike size={17} aria-hidden="true" />;
    case 'shirt':
      return <Shirt size={17} aria-hidden="true" />;
    case 'droplets':
      return <Droplets size={17} aria-hidden="true" />;
    case 'umbrella':
      return <Umbrella size={17} aria-hidden="true" />;
  }
}

export function ActivityRail({
  dict,
  selectedActivityId,
  metrics,
  onSelectActivity,
}: ActivityRailProps) {
  const fmt = (val: number | null, suffix = '', round = true): string => {
    if (val === null || val === undefined) return dict.whyNoData;
    const num = round ? Math.round(val) : Math.round(val * 10) / 10;
    return `${num}${suffix}`;
  };

  return (
    <aside aria-label={dict.activitiesHeading}>
      <h3>{dict.activitiesHeading}</h3>
      <div className="activity-list" role="group" aria-label={dict.activitiesHeading}>
        {ACTIVITIES.map((act) => {
          const isSelected = act.id === selectedActivityId;
          const actDict = dict.activities[act.id];
          return (
            <button
              key={act.id}
              type="button"
              className="activity"
              aria-pressed={isSelected}
              onClick={() => onSelectActivity(act.id)}
            >
              <span className="activity-main">
                <ActivityIcon icon={act.icon} />
                <span className="activity-name">{actDict.label}</span>
              </span>
              <span className="activity-dur reading">{dict.hoursShort(act.durationHours)}</span>
            </button>
          );
        })}
      </div>

      <h3>{dict.readingsHeading}</h3>
      <dl className="metric-rows reading">
        <div className="metric-row">
          <dt>{dict.metricsLabels.weatherCode}</dt>
          <dd>{describeWeatherCode(metrics.worstWeatherCode, dict)}</dd>
        </div>
        <div className="metric-row">
          <dt>{dict.metricsLabels.peakRain}</dt>
          <dd>{fmt(metrics.peakRainProbability, '%')}</dd>
        </div>
        <div className="metric-row">
          <dt>{dict.metricsLabels.uvIndex}</dt>
          <dd>{fmt(metrics.uvIndex, '', false)}</dd>
        </div>
        <div className="metric-row">
          <dt>{dict.metricsLabels.usAqi}</dt>
          <dd>{fmt(metrics.usAqi)}</dd>
        </div>
        <div className="metric-row">
          <dt>{dict.metricsLabels.pm25}</dt>
          <dd>{fmt(metrics.pm25, ' µg/m³', false)}</dd>
        </div>
        <div className="metric-row">
          <dt>{dict.metricsLabels.feelsLike}</dt>
          <dd>{fmt(metrics.apparentTemperature, '°C')}</dd>
        </div>
        <div className="metric-row">
          <dt>{dict.metricsLabels.humidity}</dt>
          <dd>{fmt(metrics.humidity, '%')}</dd>
        </div>
        <div className="metric-row">
          <dt>{dict.metricsLabels.wind}</dt>
          <dd>{fmt(metrics.windSpeed, ' km/h')}</dd>
        </div>
        {selectedActivityId === 'cricket' && (
          <div className="metric-row">
            <dt>{dict.metricsLabels.daylight}</dt>
            <dd>
              {metrics.isFullDaylight === null
                ? dict.whyNoData
                : metrics.isFullDaylight
                  ? dict.metricsLabels.daylightYes
                  : dict.metricsLabels.daylightNo}
            </dd>
          </div>
        )}
      </dl>
    </aside>
  );
}
