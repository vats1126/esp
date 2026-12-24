import type { ActivityConfig, ActivityId } from '../types/forecast';

/**
 * Single configuration module for all v1 activities.
 * Add a new activity by appending an entry here and adding its dictionary strings.
 */
export const ACTIVITIES: readonly ActivityConfig[] = [
  {
    id: 'jogging',
    durationHours: 1,
    requiredFactors: ['usAqi', 'uvIndex', 'apparentTemperature', 'precipitationProbability', 'windSpeed', 'weatherCode'],
    coreFactors: ['weatherCode', 'usAqi', 'uvIndex', 'apparentTemperature', 'precipitationProbability', 'windSpeed'],
    sustainedOutdoor: true,
    requiresDaylight: false,
    supportsAlternative: true,
    icon: 'footprints',
    rainCautionPct: 30,
    rainAvoidPct: 60,
  },
  {
    id: 'cricket',
    durationHours: 2,
    requiredFactors: ['precipitationProbability', 'weatherCode', 'isDay', 'apparentTemperature', 'uvIndex', 'usAqi', 'windSpeed'],
    coreFactors: ['weatherCode', 'isDay', 'usAqi', 'uvIndex', 'apparentTemperature', 'precipitationProbability', 'windSpeed'],
    sustainedOutdoor: true,
    requiresDaylight: true,
    supportsAlternative: true,
    icon: 'cricket',
    rainCautionPct: 30,
    rainAvoidPct: 60,
  },
  {
    id: 'cycling',
    durationHours: 1,
    requiredFactors: ['precipitationProbability', 'weatherCode', 'windSpeed', 'usAqi', 'apparentTemperature', 'uvIndex'],
    coreFactors: ['weatherCode', 'usAqi', 'uvIndex', 'apparentTemperature', 'precipitationProbability', 'windSpeed'],
    sustainedOutdoor: true,
    requiresDaylight: false,
    supportsAlternative: true,
    icon: 'bike',
    rainCautionPct: 30,
    rainAvoidPct: 60,
  },
  {
    id: 'laundry',
    durationHours: 3,
    requiredFactors: ['precipitationProbability', 'weatherCode', 'humidity', 'windSpeed'],
    coreFactors: ['weatherCode', 'precipitationProbability', 'humidity', 'windSpeed'],
    sustainedOutdoor: false,
    requiresDaylight: false,
    supportsAlternative: true,
    icon: 'shirt',
    rainCautionPct: 20,
    rainAvoidPct: 40,
  },
  {
    id: 'carwash',
    durationHours: 2,
    requiredFactors: ['precipitationProbability', 'weatherCode', 'uvIndex', 'apparentTemperature', 'usAqi', 'windSpeed'],
    coreFactors: ['weatherCode', 'usAqi', 'uvIndex', 'apparentTemperature', 'precipitationProbability', 'windSpeed'],
    sustainedOutdoor: true,
    requiresDaylight: false,
    supportsAlternative: true,
    icon: 'droplets',
    rainCautionPct: 30,
    rainAvoidPct: 60,
  },
  {
    id: 'umbrella',
    durationHours: 3,
    requiredFactors: ['precipitationProbability', 'weatherCode', 'windSpeed'],
    coreFactors: ['weatherCode', 'precipitationProbability', 'windSpeed'],
    sustainedOutdoor: false,
    requiresDaylight: false,
    supportsAlternative: false,
    icon: 'umbrella',
    rainCautionPct: 20,
    rainAvoidPct: 40,
  },
] as const;

export const DEFAULT_ACTIVITY_ID: ActivityId = 'cricket';

export function getActivityConfig(id: ActivityId): ActivityConfig {
  const found = ACTIVITIES.find((item) => item.id === id);
  return found ?? ACTIVITIES[1];
}
