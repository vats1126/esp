import type { ActivityId, AqiCategoryKey, FactorId, ReasonSource, UvCategoryKey, VerdictKey } from '../types/forecast';
import {
  formatAqiValue,
  formatHumidityNumber,
  formatRainNumber,
  formatTempNumber,
  formatUvValue,
  formatWindNumber,
} from '../utils/formatters';

export interface Dictionary {
  appName: string;
  tagline: string;
  skipToContent: string;
  languageLabel: string;
  switchLanguage: string;
  switchLanguageAria: string;
  navAria: string;
  navToday: string;
  navCompare: string;
  navSimulator: string;
  backToToday: string;
  locationButtonLabel: string;
  currentLocationLabel: string;
  activitiesStripAria: string;
  moreActivitiesHint: string;
  compareOpen: string;
  compareClose: string;
  simulationOpen: string;
  simulationBadge: string;
  simulationExit: string;
  simulationTitle: string;
  simulationIntro: string;
  simulationScopeNote: string;
  simulationStartLabel: string;
  simulationReset: string;
  simulationLiveResultLabel: string;
  simulationControls: {
    usAqi: string;
    uvIndex: string;
    rainProbability: string;
    apparentTemperature: string;
    humidity: string;
    windSpeed: string;
    stormToggle: string;
    stormOn: string;
    stormOff: string;
  };
  shareOpen: string;
  shareTitle: string;
  shareClose: string;
  shareCopy: string;
  shareCopied: string;
  shareNative: string;
  shareCopyFailed: string;
  shareSimBanner: string;
  sharePrivacyNote: string;
  shareLabels: {
    city: string;
    time: string;
    activity: string;
    decision: string;
    reason: string;
    status: string;
    source: string;
    sourceValue: string;
    simulatedTag: string;
  };
  citySearchTitle: string;
  citySearchClose: string;
  citySearchPlaceholder: string;
  citySearchLabel: string;
  citySearchEmpty: string;
  citySearchError: string;
  citySearchDefaultAction: string;
  citySearchUseGps: string;
  citySearchGpsHint: string;
  citySearchGpsWorking: string;
  citySearchGpsDenied: string;
  citySearchGpsError: string;
  citySearchGpsOutsideIndia: string;
  defaultCityBadge: string;
  close: string;
  retry: string;
  refresh: string;
  now: string;
  today: string;
  tomorrow: string;
  resetToNow: string;
  planYourDay: string;
  hourlyStripLabel: string;
  prevHours: string;
  nextHours: string;
  recommendedBadge: string;
  selectedBadge: string;
  rainLabel: (pct: string) => string;
  timelineStatus: {
    good: string;
    caution: string;
    avoid: string;
    unknown: string;
    umbrellaDry: string;
    umbrellaMaybe: string;
    umbrellaTake: string;
    umbrellaStorm: string;
  };
  activitiesHeading: string;
  conditionsHeading: string;
  allReadingsShow: string;
  allReadingsHide: string;
  hoursShort: (n: number) => string;
  durationWindows: (n: number) => string;
  durationAssessed: (n: number) => string;
  whyToggleShow: string;
  whyToggleHide: string;
  whyHeading: string;
  whyRuleSourceLabel: string;
  whyThresholdLabel: string;
  whyMeasuredLabel: string;
  whyPeriodLabel: string;
  whyNoData: string;
  whyNoTriggeredRules: string;
  whyPeakRainNote: string;
  whyRegionalModelNote: string;
  whyAssumptionsNote: string;
  whyCricketDaylightNote: string;
  overlayWarningHeading: string;
  missingDataNotice: (factors: string) => string;
  betterTimeToday: string;
  betterTimeTomorrow: string;
  betterTimeGeneric: string;
  chooseThisTime: string;
  alternativeNone: string;
  alternativeImprovement: {
    no_storm: string;
    daylight: string;
    lower_uv: (from: number, to: number) => string;
    lower_aqi: (from: number, to: number) => string;
    lower_rain: (from: number, to: number) => string;
    cooler: (from: number, to: number) => string;
    calmer_wind: (from: number, to: number) => string;
    lower_humidity: (from: number, to: number) => string;
  };
  status: {
    sample: string;
    live: string;
    stale: string;
    unavailable: string;
    loading: string;
    checkingCity: (city: string) => string;
    updating: string;
    partial: string;
    offline: string;
    sampleDetail: string;
    staleWarning: string;
    forecastPeriod: string;
    localTime: string;
    lastUpdated: string;
    neverFetched: string;
    airUnavailable: string;
    weatherUnavailable: string;
    rateLimitError: string;
    timeoutError: string;
    networkError: string;
    invalidResponseError: string;
    httpError: string;
    offlineError: string;
    weatherReady: string;
    airReady: string;
    loadSample: string;
    exitSample: string;
    detailsAria: string;
  };
  activities: Record<
    ActivityId,
    {
      label: string;
      question: string;
      shortDesc: string;
      verdicts: Partial<Record<VerdictKey, string>>;
      actions: Partial<Record<VerdictKey, string>>;
    }
  >;
  verdicts: Record<VerdictKey, string>;
  reasons: {
    stormWarning: (time: string, code: number | null) => string;
    aqi: (value: number, category: string, time: string) => string;
    aqiSensitiveNote: string;
    uvAvoid: (value: number, category: string, time: string) => string;
    uvProtect: (value: number, category: string, time: string) => string;
    uvLowNote: (value: number) => string;
    heatAvoid: (value: number, time: string) => string;
    heatCaution: (value: number, time: string) => string;
    windAvoid: (value: number, time: string) => string;
    windCaution: (value: number, time: string) => string;
    windLaundryNote: string;
    windUmbrellaJacket: (value: number, time: string) => string;
    rainHigh: (value: number, time: string) => string;
    rainCaution: (value: number, time: string) => string;
    rainLow: (value: number) => string;
    rainCodeActive: (code: number | null, time: string) => string;
    humidityHigh: (value: number, time: string) => string;
    daylightMissing: (time: string) => string;
    missingData: string;
    allClear: string;
    umbrellaTake: (value: number, time: string) => string;
    umbrellaConsider: (value: number, time: string) => string;
    umbrellaUnlikely: (value: number) => string;
  };
  sources: Record<ReasonSource, string>;
  aqiCategories: Record<AqiCategoryKey, string>;
  uvCategories: Record<UvCategoryKey, string>;
  factors: Record<FactorId, string>;
  metricsLabels: {
    usAqi: string;
    pm25: string;
    pm10: string;
    uvIndex: string;
    feelsLike: string;
    temperature: string;
    peakRain: string;
    humidity: string;
    wind: string;
    daylight: string;
    daylightYes: string;
    daylightNo: string;
    weatherCode: string;
  };
  weatherCodes: {
    clear: string;
    partlyCloudy: string;
    fog: string;
    drizzle: string;
    rain: string;
    snow: string;
    showers: string;
    thunderstorm: string;
    unknown: string;
  };
  compare: {
    title: string;
    subtitle: string;
    cityA: string;
    cityB: string;
    pickCityB: string;
    changeCityB: string;
    loadingCity: (name: string) => string;
    outcomeA: (name: string) => string;
    outcomeB: (name: string) => string;
    outcomeTie: (activity: string) => string;
    outcomeIncomplete: string;
    diffHeading: string;
    metricColumn: string;
    sameTimeNote: string;
    notSelected: string;
  };
  footer: {
    heading: string;
    attributionText: string;
    rulesDisclaimer: string;
    officialAlertsLabel: string;
    openMeteoLink: string;
    camsLink: string;
    geoNamesLink: string;
    licenseLink: string;
    airNowLink: string;
    whoUvLink: string;
    imdLink: string;
    noAccountNote: string;
    privacySummary: string;
  };
}

export const en: Dictionary = {
  appName: 'Should I?',
  tagline: 'Daily activity planner for India',
  skipToContent: 'Skip to main decision',
  languageLabel: 'Language',
  switchLanguage: 'ಕನ್ನಡ',
  switchLanguageAria: 'Switch language to Kannada',
  navAria: 'Primary views',
  navToday: 'Today',
  navCompare: 'Compare',
  navSimulator: 'Simulator',
  backToToday: 'Back to Today',
  locationButtonLabel: 'Change city',
  currentLocationLabel: 'Current location',
  activitiesStripAria: 'Choose activity',
  moreActivitiesHint: 'Swipe for more activities',
  compareOpen: 'Compare',
  compareClose: 'Close comparison',
  simulationOpen: 'Simulator',
  simulationBadge: 'Simulation',
  simulationExit: 'Exit simulation',
  simulationTitle: 'Try a scenario',
  simulationIntro:
    'Adjust these sample Mysuru values to see how advice changes. Works offline and never alters your saved city, cache, or real forecast.',
  simulationScopeNote:
    'Sliders modify the first three hours (10:00 am–12:59 pm IST). Later hours stay unchanged so better windows can appear.',
  simulationStartLabel: 'Simulated start',
  simulationReset: 'Reset preset',
  simulationLiveResultLabel: 'Live scenario result',
  simulationControls: {
    usAqi: 'US AQI (estimate)',
    uvIndex: 'UV index',
    rainProbability: 'Rain chance (%)',
    apparentTemperature: 'Feels-like temperature (°C)',
    humidity: 'Humidity (%)',
    windSpeed: 'Wind speed (km/h)',
    stormToggle: 'Thunderstorm forecast (WMO 95)',
    stormOn: 'On',
    stormOff: 'Off',
  },
  shareOpen: 'Share',
  shareTitle: 'Share advisory summary',
  shareClose: 'Close share panel',
  shareCopy: 'Copy text',
  shareCopied: 'Copied to clipboard.',
  shareNative: 'Share…',
  shareCopyFailed: 'Could not copy automatically. Select the text below to copy.',
  shareSimBanner: 'This message is marked as a SIMULATION using invented Mysuru values.',
  sharePrivacyNote: 'No coordinates or personal details are included.',
  shareLabels: {
    city: 'City',
    time: 'Time',
    activity: 'Question',
    decision: 'Decision',
    reason: 'Reason',
    status: 'Data status',
    source: 'Source',
    sourceValue: 'Open-Meteo, CAMS (regional estimate), and app planning rules',
    simulatedTag: 'SIMULATION (invented sample values, not live weather)',
  },
  citySearchTitle: 'Choose an Indian city',
  citySearchClose: 'Back to planner',
  citySearchPlaceholder: 'Search city (e.g. Mysuru, Mysore, Bengaluru)',
  citySearchLabel: 'Search Indian city',
  citySearchEmpty: 'No matching Indian cities found. Try another spelling.',
  citySearchError: 'Could not search cities right now. Mysuru remains available.',
  citySearchDefaultAction: 'Use Mysuru (default)',
  citySearchUseGps: 'Use current location',
  citySearchGpsHint:
    'Shares a coarse location (rounded to ~1 km) with Open-Meteo for the forecast. Exact GPS coordinates are never stored.',
  citySearchGpsWorking: 'Requesting location…',
  citySearchGpsDenied: 'Location permission was declined. Use city search instead.',
  citySearchGpsError: 'Could not determine your location. Use city search instead.',
  citySearchGpsOutsideIndia:
    'Your location appears outside India. Showing its local timezone — or pick an Indian city manually.',
  defaultCityBadge: 'Default',
  close: 'Close',
  retry: 'Retry',
  refresh: 'Refresh',
  now: 'Now',
  today: 'Today',
  tomorrow: 'Tomorrow',
  resetToNow: 'Back to Now',
  planYourDay: 'Plan your day',
  hourlyStripLabel: 'Choose forecast start hour',
  prevHours: 'Earlier hours',
  nextHours: 'Later hours',
  recommendedBadge: 'Suggested',
  selectedBadge: 'Selected',
  rainLabel: (pct) => `Rain ${pct}`,
  timelineStatus: {
    good: 'Good',
    caution: 'Caution',
    avoid: 'Avoid',
    unknown: 'No data',
    umbrellaDry: 'Dry',
    umbrellaMaybe: 'Maybe',
    umbrellaTake: 'Take',
    umbrellaStorm: 'Storm',
  },
  activitiesHeading: 'Activities',
  conditionsHeading: 'Conditions',
  allReadingsShow: 'All readings',
  allReadingsHide: 'Hide readings',
  hoursShort: (n) => `${n}h`,
  durationWindows: (n) => (n === 1 ? '1-hour windows' : `${n}-hour windows`),
  durationAssessed: (n) => (n === 1 ? '1 hour' : `${n} hours`),
  whyToggleShow: 'Why this advice?',
  whyToggleHide: 'Hide details',
  whyHeading: 'Why this advice?',
  whyRuleSourceLabel: 'Basis',
  whyThresholdLabel: 'Band / rule',
  whyMeasuredLabel: 'Worst reading',
  whyPeriodLabel: 'Period assessed',
  whyNoData: 'Unavailable',
  whyNoTriggeredRules: 'Nothing flagged for caution or delay during this period.',
  whyPeakRainNote:
    'Rain chance shows the highest single-hour probability across this window (never summed across hours).',
  whyRegionalModelNote:
    'US AQI, PM2.5, PM10, and UV are modelled regional estimates (CAMS ~45 km grid), not Indian NAQI or street-level station readings.',
  whyAssumptionsNote:
    'Rules labelled “App planning rule” are adjustable design assumptions, not government mandates or medical advice.',
  whyCricketDaylightNote:
    'Cricket assumes an unlit ground and checks for daylight across the full 2-hour window.',
  overlayWarningHeading: 'Outdoor warning',
  missingDataNotice: (factors) => `Missing ${factors}. Confident advice is paused until data arrives.`,
  betterTimeToday: 'Better time today',
  betterTimeTomorrow: 'Better time tomorrow',
  betterTimeGeneric: 'Better time',
  chooseThisTime: 'Choose this time',
  alternativeNone: 'No clearly better full window in the next 24 hours.',
  alternativeImprovement: {
    no_storm: 'no thunderstorm forecast',
    daylight: 'full daylight for the match',
    lower_uv: (from, to) => `lower UV (${formatUvValue(from) ?? from} → ${formatUvValue(to) ?? to})`,
    lower_aqi: (from, to) => `lower US AQI estimate (${formatAqiValue(from) ?? from} → ${formatAqiValue(to) ?? to})`,
    lower_rain: (from, to) => `lower peak rain chance (${formatRainNumber(from)}% → ${formatRainNumber(to)}%)`,
    cooler: (from, to) => `cooler feels-like (${formatTempNumber(from)}°C → ${formatTempNumber(to)}°C)`,
    calmer_wind: (from, to) => `calmer wind (${formatWindNumber(from)} → ${formatWindNumber(to)} km/h)`,
    lower_humidity: (from, to) => `lower humidity (${formatHumidityNumber(from)}% → ${formatHumidityNumber(to)}%)`,
  },
  status: {
    sample: 'Simulation',
    live: 'Live',
    stale: 'Cached reference',
    unavailable: 'Unavailable',
    loading: 'Loading forecast…',
    checkingCity: (city) => `Checking ${city} forecast…`,
    updating: 'Updating…',
    partial: 'Partial forecast',
    offline: 'Offline',
    sampleDetail:
      'Invented Mysuru scenario (starts 10:00 am IST). Not live weather.',
    staleWarning:
      'Showing an earlier cached forecast as a reference only — not current advice.',
    forecastPeriod: 'Period',
    localTime: 'Local time',
    lastUpdated: 'Fetched',
    neverFetched: 'Not fetched yet',
    airUnavailable: 'Air quality & UV unavailable',
    weatherUnavailable: 'Weather unavailable',
    rateLimitError: 'Forecast provider rate limit reached. Try again later.',
    timeoutError: 'Forecast request timed out.',
    networkError: 'Could not reach the forecast provider.',
    invalidResponseError: 'Forecast provider returned an unexpected response.',
    httpError: 'Forecast provider returned an error.',
    offlineError: 'You appear to be offline.',
    weatherReady: 'Weather ready',
    airReady: 'Air & UV ready',
    loadSample: 'Try a scenario',
    exitSample: 'Exit simulation',
    detailsAria: 'Forecast status details',
  },
  activities: {
    jogging: {
      label: 'Jogging',
      question: 'Should I go jogging?',
      shortDesc: '1 hr · Air, UV, heat, rain, wind',
      verdicts: {
        go_ahead: 'Good time for a jog.',
        go_with_caution: 'You can jog with simple precautions.',
        postpone: 'Better to postpone your jog.',
        wait: 'Wait for drier weather.',
        insufficient_data: 'Waiting on complete forecast data.',
      },
      actions: {
        go_ahead: 'Carry water and watch local street conditions.',
        go_with_caution: 'Ease your pace, use shade where possible, and stay hydrated.',
        postpone: 'Move your run indoors or choose a cooler, lower-exposure hour.',
        wait: 'Let rain pass before running on wet roads.',
        insufficient_data: 'Retry once forecast data is available.',
      },
    },
    cricket: {
      label: 'Cricket',
      question: 'Should I play cricket?',
      shortDesc: '2 hrs · Rain, daylight, heat, UV, air, wind',
      verdicts: {
        go_ahead: 'Good window for a match.',
        go_with_caution: 'You can play with precautions.',
        postpone: 'Move the match to a better time.',
        wait: 'Hold off until rain eases.',
        insufficient_data: 'Missing forecast data for a full match call.',
      },
      actions: {
        go_ahead: 'Keep water handy and check pitch conditions at the ground.',
        go_with_caution: 'Take drinks breaks, use sun protection, and pause if skies darken.',
        postpone: 'Pick a safer daylight window and check local alerts if storms threaten.',
        wait: 'Avoid a wet outfield and re-check closer to match time.',
        insufficient_data: 'Retry to load all match conditions.',
      },
    },
    cycling: {
      label: 'Cycling',
      question: 'Should I cycle to college?',
      shortDesc: '1 hr · Rain, wind, air, heat, UV',
      verdicts: {
        go_ahead: 'Good conditions for cycling.',
        go_with_caution: 'Cycle with extra care.',
        postpone: 'Consider another way to commute.',
        wait: 'Wait out the rain or take dry transport.',
        insufficient_data: 'Missing forecast data for this ride.',
      },
      actions: {
        go_ahead: 'Check tyres, visibility, and local traffic before setting out.',
        go_with_caution: 'Allow extra braking distance, protect against sun, and watch gusts.',
        postpone: 'Use sheltered transport if possible and avoid peak exposure.',
        wait: 'Wet roads reduce grip — consider delaying or taking a bus or metro.',
        insufficient_data: 'Retry before relying on this hour.',
      },
    },
    laundry: {
      label: 'Dry clothes',
      question: 'Should I dry clothes outside?',
      shortDesc: '3 hrs · Rain, humidity, wind',
      verdicts: {
        go_ahead: 'Good for drying outside.',
        go_with_caution: 'Possible, keep an eye on it.',
        postpone: 'Dry clothes indoors instead.',
        wait: 'Wait before hanging clothes out.',
        insufficient_data: 'Weather data needed to judge drying.',
      },
      actions: {
        go_ahead: 'Hang in an airy spot and bring items in before dusk.',
        go_with_caution: 'Clip clothes firmly or expect slower drying in humid air.',
        postpone: 'Keep laundry indoors during storms or strong gusts.',
        wait: 'Use an indoor rack or covered balcony until rain clears.',
        insufficient_data: 'Retry to check rain and humidity.',
      },
    },
    carwash: {
      label: 'Wash car',
      question: 'Should I wash my car?',
      shortDesc: '2 hrs · Rain, UV, heat, air',
      verdicts: {
        go_ahead: 'Good time to wash.',
        go_with_caution: 'Fine in shade with care.',
        postpone: 'Pick a better time to wash.',
        wait: 'Skip washing for now.',
        insufficient_data: 'Missing data for this wash window.',
      },
      actions: {
        go_ahead: 'Work one panel at a time and rinse thoroughly.',
        go_with_caution: 'Wash in shade so soap does not dry early, and protect against sun.',
        postpone: 'Avoid intense midday exposure or severe weather outdoors.',
        wait: 'Rain may undo your wash soon — wait for a drier stretch.',
        insufficient_data: 'Retry to check rain and exposure.',
      },
    },
    umbrella: {
      label: 'Umbrella',
      question: 'Should I carry an umbrella?',
      shortDesc: '3 hrs · Rain, wind, thunderstorms',
      verdicts: {
        umbrella_take: 'Take an umbrella.',
        umbrella_consider: 'Consider carrying one.',
        umbrella_unlikely: 'Probably unnecessary.',
        umbrella_storm_override: 'Do not rely on an umbrella.',
        insufficient_data: 'Rain forecast is unavailable.',
      },
      actions: {
        umbrella_take: 'Pack an umbrella or waterproof layer for the next 3 hours.',
        umbrella_consider: 'Keep a compact umbrella handy if you walk outside.',
        umbrella_unlikely: 'Low chance of rain with no wet weather forecast.',
        umbrella_storm_override: 'Thunderstorm forecast — postpone outdoor plans and check official alerts.',
        insufficient_data: 'Retry before heading out without rain gear.',
      },
    },
  },
  verdicts: {
    go_ahead: 'Go ahead',
    go_with_caution: 'Caution',
    postpone: 'Postpone',
    wait: 'Wait',
    insufficient_data: 'Unavailable',
    umbrella_take: 'Take one',
    umbrella_consider: 'Consider',
    umbrella_unlikely: 'Unlikely needed',
    umbrella_storm_override: 'Storm warning',
  },
  reasons: {
    stormWarning: (time, code) =>
      `Thunderstorm forecast${code !== null ? ` (WMO ${code})` : ''} around ${time}. An umbrella does not make outdoor conditions safe.`,
    aqi: (value, category, time) =>
      `US AQI estimate is ${formatAqiValue(value) ?? value} (${category}) around ${time}.`,
    aqiSensitiveNote: 'Sensitive groups should pick a lower-exposure hour for strenuous exercise.',
    uvAvoid: (value, category, time) =>
      `UV is ${formatUvValue(value) ?? value} (${category}) at ${time}. Avoid midday sun and seek shade.`,
    uvProtect: (value, category, time) =>
      `UV is ${formatUvValue(value) ?? value} (${category}) at ${time}. Use sun protection and shade.`,
    uvLowNote: (value) => `UV ${formatUvValue(value) ?? value} is below the WHO protection threshold of 3.`,
    heatAvoid: (value, time) => `Feels-like temperature reaches ${formatTempNumber(value)}°C at ${time}.`,
    heatCaution: (value, time) => `Feels-like temperature reaches ${formatTempNumber(value)}°C at ${time}.`,
    windAvoid: (value, time) => `Wind reaches ${formatWindNumber(value)} km/h around ${time}.`,
    windCaution: (value, time) => `Wind reaches ${formatWindNumber(value)} km/h around ${time}.`,
    windLaundryNote: 'Use strong pegs or bring light fabrics indoors.',
    windUmbrellaJacket: (value, time) =>
      `Wind reaches ${formatWindNumber(value)} km/h around ${time} — a rain jacket works better than an umbrella.`,
    rainHigh: (value, time) => `Peak hourly rain chance is ${formatRainNumber(value)}% around ${time}.`,
    rainCaution: (value, time) => `Peak hourly rain chance is ${formatRainNumber(value)}% around ${time}.`,
    rainLow: (value) => `Peak hourly rain chance stays at ${formatRainNumber(value)}%.`,
    rainCodeActive: (code, time) =>
      `Wet-weather code${code !== null ? ` (WMO ${code})` : ''} appears around ${time} despite modest probability.`,
    humidityHigh: (value, time) => `Humidity reaches ${formatHumidityNumber(value)}% at ${time}, slowing drying.`,
    daylightMissing: (time) => `Daylight ends by ${time} — cricket assumes an unlit ground.`,
    missingData: 'Some required forecast readings are unavailable for this period.',
    allClear: 'Conditions look comfortable across this full window.',
    umbrellaTake: (value, time) => `Peak hourly rain chance reaches ${formatRainNumber(value)}% around ${time}.`,
    umbrellaConsider: (value, time) => `Peak hourly rain chance reaches ${formatRainNumber(value)}% around ${time}.`,
    umbrellaUnlikely: (value) => `Peak hourly rain chance is ${formatRainNumber(value)}% with dry weather expected.`,
  },
  sources: {
    airnow: 'AirNow US AQI band',
    who: 'WHO UV guidance',
    wmo: 'WMO weather code',
    planning_rule: 'App planning rule',
  },
  aqiCategories: {
    good: 'Good',
    moderate: 'Moderate',
    sensitive: 'Sensitive groups',
    unhealthy: 'Unhealthy',
    very_unhealthy: 'Very unhealthy',
    hazardous: 'Hazardous',
  },
  uvCategories: {
    low: 'Low',
    moderate: 'Moderate',
    high: 'High',
    very_high: 'Very high',
    extreme: 'Extreme',
  },
  factors: {
    weatherCode: 'Condition',
    temperature: 'Temperature',
    apparentTemperature: 'Feels like',
    humidity: 'Humidity',
    precipitationProbability: 'Rain chance',
    windSpeed: 'Wind',
    isDay: 'Daylight',
    usAqi: 'US AQI (est.)',
    pm25: 'PM2.5',
    pm10: 'PM10',
    uvIndex: 'UV index',
  },
  metricsLabels: {
    usAqi: 'US AQI (est.)',
    pm25: 'PM2.5',
    pm10: 'PM10',
    uvIndex: 'UV index',
    feelsLike: 'Feels like',
    temperature: 'Temp',
    peakRain: 'Peak rain',
    humidity: 'Humidity',
    wind: 'Wind',
    daylight: 'Daylight',
    daylightYes: 'Full daylight',
    daylightNo: 'Includes dark hours',
    weatherCode: 'Condition',
  },
  weatherCodes: {
    clear: 'Clear',
    partlyCloudy: 'Cloudy',
    fog: 'Fog',
    drizzle: 'Drizzle',
    rain: 'Rain',
    snow: 'Snow',
    showers: 'Showers',
    thunderstorm: 'Thunderstorm',
    unknown: 'Unavailable',
  },
  compare: {
    title: 'Compare cities',
    subtitle: 'Same activity and time window side by side.',
    cityA: 'Primary city',
    cityB: 'Second city',
    pickCityB: 'Search second city',
    changeCityB: 'Change city',
    loadingCity: (name) => `Checking ${name}…`,
    outcomeA: (name) => `${name} has fewer cautions for this window.`,
    outcomeB: (name) => `${name} has fewer cautions for this window.`,
    outcomeTie: (activity) => `Similar conditions for ${activity.toLowerCase()}.`,
    outcomeIncomplete: 'Comparison is incomplete because forecast data is missing for at least one city.',
    diffHeading: 'Side-by-side readings',
    metricColumn: 'Reading',
    sameTimeNote: 'Pick a second Indian city to compare the exact same start time and duration.',
    notSelected: 'None selected',
  },
  footer: {
    heading: 'Data sources & guidance',
    attributionText:
      'Forecast data: Open-Meteo (CC BY 4.0). Modelled air quality & UV: Copernicus Atmosphere Monitoring Service (CAMS). City search: GeoNames. Not affiliated with IMD or any government agency.',
    rulesDisclaimer:
      'Advice combines public reference bands (AirNow US AQI, WHO UV, WMO storm codes) with adjustable planning rules. Not a guarantee of safety or medical advice.',
    officialAlertsLabel: 'Official India weather warnings',
    openMeteoLink: 'Open-Meteo',
    camsLink: 'CAMS Air Quality',
    geoNamesLink: 'GeoNames',
    licenseLink: 'CC BY 4.0',
    airNowLink: 'AirNow US AQI',
    whoUvLink: 'WHO UV Index',
    imdLink: 'India Meteorological Department (IMD)',
    noAccountNote: 'No account, backend, or API keys required.',
    privacySummary: 'Coarse coordinates (~1 km) are cached locally for 20 minutes; exact GPS is never stored.',
  },
};
