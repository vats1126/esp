export type ActivityId =
  | 'jogging'
  | 'cricket'
  | 'cycling'
  | 'laundry'
  | 'carwash'
  | 'umbrella';

export type FactorId =
  | 'weatherCode'
  | 'temperature'
  | 'apparentTemperature'
  | 'humidity'
  | 'precipitationProbability'
  | 'windSpeed'
  | 'isDay'
  | 'usAqi'
  | 'pm25'
  | 'pm10'
  | 'uvIndex';

export type LanguageCode = 'en' | 'kn';

export type Severity = 'good' | 'caution' | 'avoid' | 'unknown';

export type DataSourceMode = 'live' | 'sample' | 'stale' | 'unavailable';

export type ForecastPhase =
  | 'loading'
  | 'refreshing'
  | 'ready'
  | 'partial'
  | 'stale'
  | 'failed';

export type ActiveView = 'today' | 'compare' | 'simulator';

export interface CityLocation {
  id: string;
  name: string;
  admin1?: string;
  country: string;
  countryCode: string;
  latitude: number;
  longitude: number;
  timezone: string;
  isCurrentLocation?: boolean;
  isDefault?: boolean;
}

/**
 * Canonical hourly forecast record after timestamp-based joining across providers.
 * All timestamps are Unix epoch milliseconds (ms).
 * Weather point-in-time fields correspond to `timestampMs`.
 * `precipitationProbability` represents the probability for the hour ENDING at `timestampMs`.
 */
export interface HourlyPoint {
  timestampMs: number;
  /** Temperature in °C */
  temperature: number | null;
  /** Feels-like temperature in °C */
  apparentTemperature: number | null;
  /** Relative humidity in % (0-100) */
  humidity: number | null;
  /** Probability of precipitation (0-100%) covering the preceding hour ending at timestampMs */
  precipitationProbability: number | null;
  /** Wind speed at 10 m in km/h */
  windSpeed: number | null;
  /** WMO weather code */
  weatherCode: number | null;
  /** 1 = daylight, 0 = night */
  isDay: number | null;
  /** Modelled US AQI estimate (AirNow scale, regional CAMS ~45km grid) */
  usAqi: number | null;
  /** PM2.5 in µg/m³ */
  pm25: number | null;
  /** PM10 in µg/m³ */
  pm10: number | null;
  /** Cloud-adjusted UV index */
  uvIndex: number | null;
}

export type ProviderStatusState = 'idle' | 'loading' | 'ready' | 'stale' | 'error';

export interface ProviderStatus {
  state: ProviderStatusState;
  fetchedAtMs: number | null;
  errorCode?: 'rate_limit' | 'timeout' | 'invalid_response' | 'network' | 'http_error' | 'offline';
  message?: string;
  isStale?: boolean;
}

export interface ForecastBundle {
  location: CityLocation;
  timezone: string;
  mode: DataSourceMode;
  phase: ForecastPhase;
  points: HourlyPoint[];
  weatherStatus: ProviderStatus;
  airStatus: ProviderStatus;
  lastFetchedAtMs: number | null;
}

export type ReasonSource = 'airnow' | 'who' | 'wmo' | 'planning_rule';

export type ReasonCode =
  | 'storm_warning'
  | 'aqi_hazardous'
  | 'aqi_very_unhealthy'
  | 'aqi_unhealthy'
  | 'aqi_sensitive'
  | 'aqi_good_moderate'
  | 'uv_extreme_high'
  | 'uv_moderate_high'
  | 'uv_low'
  | 'heat_extreme'
  | 'heat_caution'
  | 'wind_high'
  | 'wind_caution'
  | 'wind_umbrella_jacket'
  | 'rain_prob_high'
  | 'rain_prob_caution'
  | 'rain_prob_low'
  | 'rain_code_active'
  | 'humidity_high_laundry'
  | 'daylight_missing'
  | 'missing_data'
  | 'all_clear'
  | 'umbrella_take'
  | 'umbrella_consider'
  | 'umbrella_unlikely';

export interface ReasonDetail {
  id: ReasonCode;
  factor: FactorId | 'window';
  severity: Severity;
  source: ReasonSource;
  /** Canonical numeric reading when applicable */
  value?: number | null;
  /** Unit token, e.g. 'km/h', '°C', '%', 'µg/m³' */
  unit?: string;
  /** Threshold or band that triggered this reason */
  thresholdLabel?: string;
  /** Timestamp (ms) of the worst hour that triggered this reason */
  atTimestampMs?: number | null;
  /** True when the warning is surfaced for awareness without changing the activity's core verdict */
  isAdvisoryOverlay?: boolean;
  /** Optional raw WMO weather code */
  weatherCode?: number | null;
  /** Optional AirNow category key */
  aqiCategory?: AqiCategoryKey;
  /** Optional WHO UV band key */
  uvCategory?: UvCategoryKey;
}

export type AqiCategoryKey =
  | 'good'
  | 'moderate'
  | 'sensitive'
  | 'unhealthy'
  | 'very_unhealthy'
  | 'hazardous';

export type UvCategoryKey = 'low' | 'moderate' | 'high' | 'very_high' | 'extreme';

export type VerdictKey =
  | 'go_ahead'
  | 'go_with_caution'
  | 'postpone'
  | 'wait'
  | 'insufficient_data'
  | 'umbrella_take'
  | 'umbrella_consider'
  | 'umbrella_unlikely'
  | 'umbrella_storm_override';

export interface WindowMetrics {
  startMs: number;
  endMs: number;
  durationHours: number;
  usAqi: number | null;
  usAqiAtMs: number | null;
  pm25: number | null;
  pm10: number | null;
  uvIndex: number | null;
  uvAtMs: number | null;
  apparentTemperature: number | null;
  tempAtMs: number | null;
  temperature: number | null;
  humidity: number | null;
  humidityAtMs: number | null;
  /** Peak hourly probability (NEVER summed!) across all touched intervals */
  peakRainProbability: number | null;
  peakRainAtMs: number | null;
  windSpeed: number | null;
  windAtMs: number | null;
  hasThunderstorm: boolean;
  stormAtMs: number | null;
  hasWetWeatherCode: boolean;
  wetCode: number | null;
  wetCodeAtMs: number | null;
  isFullDaylight: boolean | null;
  firstDarkAtMs: number | null;
  /** Raw weather code representative of worst condition in window */
  worstWeatherCode: number | null;
}

export interface AlternativeImprovement {
  kind: 'no_storm' | 'lower_uv' | 'lower_aqi' | 'lower_rain' | 'cooler' | 'calmer_wind' | 'lower_humidity' | 'daylight';
  fromValue: number | null;
  toValue: number | null;
  unit?: string;
}

export interface AlternativeSlot {
  startMs: number;
  endMs: number;
  verdictKey: VerdictKey;
  severity: Severity;
  cautionCount: number;
  improvement: AlternativeImprovement;
}

export interface DecisionResult {
  activityId: ActivityId;
  startMs: number;
  endMs: number;
  durationHours: number;
  verdictKey: VerdictKey;
  severity: Severity;
  primaryReason: ReasonDetail;
  reasons: ReasonDetail[];
  /** Separate serious outdoor warnings surfaced when not part of core decision (e.g. UV 9 while drying clothes) */
  overlayWarnings: ReasonDetail[];
  missingFactors: FactorId[];
  metrics: WindowMetrics;
  alternative: AlternativeSlot | null;
  cautionCount: number;
  hasStormOverride: boolean;
  isIncomplete: boolean;
  hasAnyCompleteWindow: boolean;
}

export interface ActivityConfig {
  id: ActivityId;
  durationHours: number;
  requiredFactors: FactorId[];
  /** Factors evaluated as core verdict rules for this activity */
  coreFactors: FactorId[];
  /** Whether sustained outdoor exposure rules (AQI 101+, UV 3+, Heat, Wind) apply */
  sustainedOutdoor: boolean;
  /** Whether full daylight is required throughout the interval */
  requiresDaylight: boolean;
  /** Eligible for suggesting a better later start time */
  supportsAlternative: boolean;
  /** Icon identifier rendered via Lucide */
  icon: 'footprints' | 'cricket' | 'trophy' | 'bike' | 'shirt' | 'droplets' | 'umbrella';
  /** Rain thresholds specific to this activity */
  rainCautionPct: number;
  rainAvoidPct: number;
}
