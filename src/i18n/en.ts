import type { ActivityId, AqiCategoryKey, FactorId, ReasonSource, UvCategoryKey, VerdictKey } from '../types/forecast';

export interface Dictionary {
  appName: string;
  tagline: string;
  skipToContent: string;
  languageLabel: string;
  switchLanguage: string;
  switchLanguageAria: string;
  locationButtonLabel: string;
  currentLocationLabel: string;
  menuOpen: string;
  menuClose: string;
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
  now: string;
  today: string;
  tomorrow: string;
  resetToNow: string;
  hourlyStripLabel: string;
  activitiesHeading: string;
  readingsHeading: string;
  hoursShort: (n: number) => string;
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
  alternativePrefix: string;
  alternativeNone: string;
  alternativeApply: string;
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
    outcomeA: (name: string) => string;
    outcomeB: (name: string) => string;
    outcomeTie: string;
    outcomeIncomplete: string;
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
  tagline: 'Plain-language daily activity planner for India',
  skipToContent: 'Skip to main decision',
  languageLabel: 'Language',
  switchLanguage: 'ಕನ್ನಡ',
  switchLanguageAria: 'Switch language to Kannada',
  locationButtonLabel: 'Change city',
  currentLocationLabel: 'Current location',
  menuOpen: 'Menu',
  menuClose: 'Close menu',
  compareOpen: 'Compare',
  compareClose: 'Close comparison',
  simulationOpen: 'Try a scenario',
  simulationBadge: 'Simulation',
  simulationExit: 'Exit simulation',
  simulationTitle: 'Simulation — Mysuru sample day',
  simulationIntro:
    'These are invented demonstration values for testing decisions offline. Your saved city, cache, and real forecast are not changed.',
  simulationScopeNote:
    'Controls adjust the first three hourly intervals (10:00 am–12:59 pm IST). Later hours stay independent so better windows can still appear.',
  simulationStartLabel: 'Simulated start',
  simulationReset: 'Reset preset',
  simulationControls: {
    usAqi: 'US AQI (estimate)',
    uvIndex: 'UV index',
    rainProbability: 'Rain chance (%)',
    apparentTemperature: 'Feels-like temperature (°C)',
    humidity: 'Humidity (%)',
    windSpeed: 'Wind speed (km/h)',
    stormToggle: 'Thunderstorm forecast (WMO 95)',
    stormOn: 'Thunderstorm ON',
    stormOff: 'Thunderstorm OFF',
  },
  shareOpen: 'Share',
  shareTitle: 'Share advisory summary',
  shareClose: 'Close share panel',
  shareCopy: 'Copy text',
  shareCopied: 'Advisory copied to clipboard.',
  shareNative: 'Share…',
  shareCopyFailed: 'Could not copy automatically. Select the text below to copy.',
  shareSimBanner: 'This message is marked as a SIMULATION using invented Mysuru values.',
  sharePrivacyNote: 'No coordinates or personal identifiers are included.',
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
    'Your browser shares a coarse coordinate pair (rounded to ~1 km) with Open-Meteo to fetch the forecast. Exact GPS coordinates are never stored.',
  citySearchGpsWorking: 'Requesting location…',
  citySearchGpsDenied: 'Location permission was declined. Use city search instead.',
  citySearchGpsError: 'Could not determine your location. Use city search instead.',
  citySearchGpsOutsideIndia:
    'Your location appears outside India. Showing its local timezone — or pick an Indian city manually.',
  defaultCityBadge: 'Default',
  close: 'Close',
  retry: 'Retry forecast',
  now: 'Now',
  today: 'Today',
  tomorrow: 'Tomorrow',
  resetToNow: 'Reset to Now',
  hourlyStripLabel: 'Choose forecast start hour',
  activitiesHeading: 'Activities',
  readingsHeading: 'Key readings for this window',
  hoursShort: (n) => `${n}h`,
  durationAssessed: (n) => (n === 1 ? '1-hour window' : `${n}-hour window`),
  whyToggleShow: 'Why?',
  whyToggleHide: 'Hide details',
  whyHeading: 'Why this advice?',
  whyRuleSourceLabel: 'Basis',
  whyThresholdLabel: 'Band / rule',
  whyMeasuredLabel: 'Worst reading',
  whyPeriodLabel: 'Period assessed',
  whyNoData: 'Unavailable',
  whyNoTriggeredRules: 'No caution or postponement rule triggered in the assessed window.',
  whyPeakRainNote:
    'Rain chance is the highest single-hour probability across touched intervals (not summed across hours).',
  whyRegionalModelNote:
    'US AQI, PM2.5, PM10, and UV are modelled regional estimates (CAMS ~45 km grid), not Indian NAQI or street-level station readings.',
  whyAssumptionsNote:
    'Thresholds labelled “App planning rule” are adjustable v1 design assumptions, not government mandates or medical advice.',
  whyCricketDaylightNote:
    'Cricket assumes an unlit ground and requires daylight throughout the full 2-hour window.',
  overlayWarningHeading: 'Separate outdoor warning',
  missingDataNotice: (factors) => `Missing required data: ${factors}. Confident favourable advice is paused.`,
  alternativePrefix: 'Better window',
  alternativeNone: 'No strictly better complete window found in the next 24 hours.',
  alternativeApply: 'Jump to this time',
  alternativeImprovement: {
    no_storm: 'no thunderstorm forecast',
    daylight: 'full daylight for the match',
    lower_uv: (from, to) => `lower UV (${from} → ${to})`,
    lower_aqi: (from, to) => `lower US AQI estimate (${from} → ${to})`,
    lower_rain: (from, to) => `lower peak rain chance (${from}% → ${to}%)`,
    cooler: (from, to) => `cooler feels-like (${from}°C → ${to}°C)`,
    calmer_wind: (from, to) => `calmer wind (${from} → ${to} km/h)`,
    lower_humidity: (from, to) => `lower humidity (${from}% → ${to}%)`,
  },
  status: {
    sample: 'Simulation · Mysuru',
    live: 'Live forecast',
    stale: 'Stale reference',
    unavailable: 'Forecast unavailable',
    loading: 'Updating forecast…',
    offline: 'Offline',
    sampleDetail:
      'Invented Mysuru daytime scenario (starts 10:00 am IST). Not a live observation.',
    staleWarning:
      'Showing previously fetched forecast as a timestamped reference only — not current advice.',
    forecastPeriod: 'Forecast period',
    localTime: 'Local time',
    lastUpdated: 'Last fetched',
    neverFetched: 'Not fetched yet',
    airUnavailable: 'Air quality & UV provider unavailable',
    weatherUnavailable: 'Weather provider unavailable',
    rateLimitError: 'Forecast provider rate limit reached. Try again later.',
    timeoutError: 'Forecast request timed out.',
    networkError: 'Network error while reaching the forecast provider.',
    invalidResponseError: 'Forecast provider returned an unexpected response.',
    httpError: 'Forecast provider returned an error.',
    offlineError: 'You appear to be offline.',
    weatherReady: 'Weather forecast ready',
    airReady: 'Air quality & UV estimate ready',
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
        go_ahead: 'Looks suitable for a jog.',
        go_with_caution: 'Jog with simple precautions.',
        postpone: 'Better to postpone your jog.',
        wait: 'Wait before heading out.',
        insufficient_data: 'Not enough data to advise yet.',
      },
      actions: {
        go_ahead: 'Carry water and watch local street conditions.',
        go_with_caution: 'Ease your pace, stick to shade where possible, and stay hydrated.',
        postpone: 'Move your run indoors or pick a cooler, lower-exposure hour.',
        wait: 'Let wet conditions pass before heading onto slippery paths.',
        insufficient_data: 'Retry once forecast data is available before deciding.',
      },
    },
    cricket: {
      label: 'Cricket',
      question: 'Should I play cricket?',
      shortDesc: '2 hrs · Rain, daylight, heat, UV, air, wind',
      verdicts: {
        go_ahead: 'Good window for a match.',
        go_with_caution: 'Playable with precautions.',
        postpone: 'Move the match to another window.',
        wait: 'Hold off until rain eases.',
        insufficient_data: 'Not enough data for a full match call.',
      },
      actions: {
        go_ahead: 'Keep water handy and check pitch conditions at the ground.',
        go_with_caution: 'Take drinks breaks, use sun protection, and pause if skies darken.',
        postpone: 'Reschedule to a safer daylight slot and check local alerts if storms threaten.',
        wait: 'Avoid a wet outfield and re-check closer to match time.',
        insufficient_data: 'Retry the forecast to confirm all match conditions.',
      },
    },
    cycling: {
      label: 'Cycling',
      question: 'Should I cycle to college?',
      shortDesc: '1 hr · Rain, wind, air, heat, UV',
      verdicts: {
        go_ahead: 'Fine for cycling.',
        go_with_caution: 'Cycle with extra care.',
        postpone: 'Consider another way to commute.',
        wait: 'Wait out the rain or pick dry transport.',
        insufficient_data: 'Missing forecast data for this ride.',
      },
      actions: {
        go_ahead: 'Check tyres, visibility, and local traffic before setting out.',
        go_with_caution: 'Allow extra braking distance, wear protection from sun, and watch gusts.',
        postpone: 'Use sheltered transport if possible and avoid peak exposure.',
        wait: 'Wet roads reduce grip — consider delaying or taking a bus/metro.',
        insufficient_data: 'Retry the forecast before relying on this slot.',
      },
    },
    laundry: {
      label: 'Dry clothes',
      question: 'Should I dry clothes outside?',
      shortDesc: '3 hrs · Rain, humidity, wind',
      verdicts: {
        go_ahead: 'Good for drying outside.',
        go_with_caution: 'Possible, but keep an eye on it.',
        postpone: 'Dry clothes indoors instead.',
        wait: 'Wait before hanging clothes out.',
        insufficient_data: 'Need weather data to judge drying.',
      },
      actions: {
        go_ahead: 'Hang in an airy spot and bring items in before dusk.',
        go_with_caution: 'Clip clothes firmly or expect slower drying under humid air.',
        postpone: 'Avoid leaving laundry outdoors during thunderstorms or high gusts.',
        wait: 'Use an indoor rack or covered balcony until rain clears.',
        insufficient_data: 'Retry the forecast to check rain and humidity.',
      },
    },
    carwash: {
      label: 'Wash car',
      question: 'Should I wash my car?',
      shortDesc: '2 hrs · Rain, UV, heat, air',
      verdicts: {
        go_ahead: 'Good time to wash.',
        go_with_caution: 'Okay in shade with care.',
        postpone: 'Pick a better time to wash.',
        wait: 'Skip washing for now.',
        insufficient_data: 'Missing data for this wash window.',
      },
      actions: {
        go_ahead: 'Work one panel at a time and rinse thoroughly.',
        go_with_caution: 'Wash in shade so soap does not dry early, and protect yourself from sun.',
        postpone: 'Avoid intense midday exposure or severe weather outdoors.',
        wait: 'Rain may undo your wash soon — wait for a drier stretch.',
        insufficient_data: 'Retry the forecast to verify rain and exposure.',
      },
    },
    umbrella: {
      label: 'Umbrella',
      question: 'Should I carry an umbrella?',
      shortDesc: '3 hrs · Rain, wind, thunderstorms',
      verdicts: {
        umbrella_take: 'Take one.',
        umbrella_consider: 'Consider carrying one.',
        umbrella_unlikely: 'Probably unnecessary.',
        umbrella_storm_override: 'Do not rely on an umbrella.',
        insufficient_data: 'Rain data is missing.',
      },
      actions: {
        umbrella_take: 'Pack an umbrella or waterproof layer for the next 3 hours.',
        umbrella_consider: 'Keep a compact umbrella handy if you will be walking outside.',
        umbrella_unlikely: 'Low chance of rain with no wet weather code forecast.',
        umbrella_storm_override: 'Thunderstorm forecast — postpone outdoor plans and check local official alerts.',
        insufficient_data: 'Retry the forecast before leaving without rain gear.',
      },
    },
  },
  verdicts: {
    go_ahead: 'Go ahead',
    go_with_caution: 'Go with caution',
    postpone: 'Postpone',
    wait: 'Wait',
    insufficient_data: 'Insufficient data',
    umbrella_take: 'Take one',
    umbrella_consider: 'Consider one',
    umbrella_unlikely: 'Probably unnecessary',
    umbrella_storm_override: 'Thunderstorm warning',
  },
  reasons: {
    stormWarning: (time, code) =>
      `Thunderstorm forecast${code !== null ? ` (WMO ${code})` : ''} around ${time}. An umbrella does not make outdoor conditions suitable.`,
    aqi: (value, category, time) =>
      `US AQI estimate ${value} (${category}) around ${time} — regional model estimate, not Indian NAQI.`,
    aqiSensitiveNote: 'Unusually sensitive groups should consider lower-exposure hours for strenuous exercise.',
    uvAvoid: (value, category, time) =>
      `Cloud-adjusted UV ${value} (${category}) at ${time}. Avoid midday sun and seek shade.`,
    uvProtect: (value, category, time) =>
      `Cloud-adjusted UV ${value} (${category}) at ${time}. Use sun protection and shade.`,
    uvLowNote: (value) => `UV ${value} is below the WHO protection threshold of 3; prolonged exposure can still vary.`,
    heatAvoid: (value, time) => `Feels-like temperature reaches ${Math.round(value)}°C at ${time}.`,
    heatCaution: (value, time) => `Feels-like temperature reaches ${Math.round(value)}°C at ${time}.`,
    windAvoid: (value, time) => `Wind reaches ${Math.round(value)} km/h around ${time}.`,
    windCaution: (value, time) => `Wind reaches ${Math.round(value)} km/h around ${time}.`,
    windLaundryNote: 'Use strong pegs or bring light fabrics indoors.',
    windUmbrellaJacket: (value, time) =>
      `Wind reaches ${Math.round(value)} km/h around ${time} — prefer a rain jacket over an umbrella.`,
    rainHigh: (value, time) => `Peak hourly rain chance is ${Math.round(value)}% (hour of ${time}).`,
    rainCaution: (value, time) => `Peak hourly rain chance is ${Math.round(value)}% (hour of ${time}).`,
    rainLow: (value) => `Peak hourly rain chance stays at ${Math.round(value)}% across this window.`,
    rainCodeActive: (code, time) =>
      `Wet-weather forecast code${code !== null ? ` (WMO ${code})` : ''} appears around ${time} despite modest probability.`,
    humidityHigh: (value, time) => `Humidity reaches ${Math.round(value)}% at ${time}, which slows fabric drying.`,
    daylightMissing: (time) => `Daylight ends by ${time} — cricket assumes an unlit ground.`,
    missingData: 'Some required forecast fields are missing for this window.',
    allClear: 'All assessed readings stay within v1 planning thresholds across this window.',
    umbrellaTake: (value, time) => `Peak hourly rain chance reaches ${Math.round(value)}% (hour of ${time}).`,
    umbrellaConsider: (value, time) => `Peak hourly rain chance reaches ${Math.round(value)}% (hour of ${time}).`,
    umbrellaUnlikely: (value) => `Peak hourly rain chance is ${Math.round(value)}% with no wet-weather code.`,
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
    sensitive: 'Unhealthy for sensitive groups',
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
    weatherCode: 'Weather code',
    temperature: 'Temperature',
    apparentTemperature: 'Feels-like temperature',
    humidity: 'Humidity',
    precipitationProbability: 'Rain chance',
    windSpeed: 'Wind speed',
    isDay: 'Daylight',
    usAqi: 'US AQI (estimate)',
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
    title: 'Compare two cities',
    subtitle: 'Same activity, start time, duration, and units.',
    cityA: 'Primary city',
    cityB: 'Second city',
    pickCityB: 'Select second city',
    outcomeA: (name) => `${name} has fewer cautions for this window.`,
    outcomeB: (name) => `${name} has fewer cautions for this window.`,
    outcomeTie: 'Both cities tie on severity and cautions — no winner invented.',
    outcomeIncomplete: 'Comparison is incomplete because forecast data is missing for at least one city.',
    sameTimeNote: 'Evaluated at the exact same start time and duration.',
    notSelected: 'None selected',
  },
  footer: {
    heading: 'Data sources & guidance',
    attributionText:
      'Forecast data: Open-Meteo (CC BY 4.0). Modelled air quality & UV: Copernicus Atmosphere Monitoring Service (CAMS). City search: GeoNames. Not affiliated with IMD or any government agency.',
    rulesDisclaimer:
      'Decision verdicts combine public reference bands (AirNow US AQI, WHO UV, WMO storm codes) with adjustable app planning rules. This app does not promise safety or give medical diagnoses.',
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
