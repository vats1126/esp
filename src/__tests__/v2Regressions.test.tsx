import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConditionsRail } from '../components/ConditionsRail';
import { HourlyStrip } from '../components/HourlyStrip';
import { DEFAULT_CITY, HOUR_MS } from '../config/cities';
import { evaluateActivityDecision } from '../engine/decisionEngine';
import { buildSimulationPoints, SIMULATION_START_MS } from '../fixtures/simulation';
import { useForecast } from '../hooks/useForecast';
import { en } from '../i18n/en';
import { kn } from '../i18n/kn';
import { clearForecastCache } from '../services/cache';
import type { CityLocation, HourlyPoint } from '../types/forecast';
import {
  formatAqiValue,
  formatHumidityValue,
  formatPmValue,
  formatRainValue,
  formatTempValue,
  formatUvValue,
  formatWindValue,
} from '../utils/formatters';

afterEach(() => {
  vi.restoreAllMocks();
  clearForecastCache();
});

const BENGALURU: CityLocation = {
  id: 'in-bengaluru-test',
  name: 'Bengaluru',
  admin1: 'Karnataka',
  country: 'India',
  countryCode: 'IN',
  latitude: 12.9716,
  longitude: 77.5946,
  timezone: 'Asia/Kolkata',
};

function HookHarness({ city }: { city: CityLocation }) {
  const { bundle } = useForecast(city);
  return (
    <div>
      <span data-testid="phase">{bundle.phase}</span>
      <span data-testid="city">{bundle.location.name}</span>
      <span data-testid="points">{bundle.points.length}</span>
    </div>
  );
}

describe('V2 shared display formatters', () => {
  it('formats UV and other metrics consistently across views and guards category boundaries', () => {
    expect(formatUvValue(7.35)).toBe('7.4');
    expect(formatUvValue(9.0)).toBe('9');
    expect(formatUvValue(7.96)).toBe('7.9'); // stays below WHO 8 boundary
    expect(formatUvValue(2.96)).toBe('2.9'); // stays below WHO 3 boundary
    expect(formatUvValue(null)).toBeNull();

    expect(formatAqiValue(150.4)).toBe('150');
    expect(formatAqiValue(150.6)).toBe('151');
    expect(formatTempValue(31.9)).toBe('31°C');
    expect(formatWindValue(24.9)).toBe('24 km/h');
    expect(formatRainValue(29.8)).toBe('29%');
    expect(formatHumidityValue(79.9)).toBe('79%');
    expect(formatPmValue(12.34)).toBe('12.3 µg/m³');
  });
});

describe('V2 forecast lifecycle & cross-city isolation', () => {
  it('stays in loading phase during slow cold start instead of flashing failed/unavailable', () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => new Promise(() => {}));
    render(<HookHarness city={DEFAULT_CITY} />);
    expect(screen.getByTestId('phase').textContent).toBe('loading');
    expect(screen.getByTestId('points').textContent).toBe('0');
  });

  it('never leaks Mysuru forecast points under Bengaluru name during city switch', async () => {
    const t = Math.floor(SIMULATION_START_MS / 1000);
    const mysuruWeather = {
      timezone: 'Asia/Kolkata',
      hourly_units: { time: 'unixtime', apparent_temperature: '°C', wind_speed_10m: 'km/h' },
      hourly: {
        time: [t],
        temperature_2m: [25],
        apparent_temperature: [26],
        relative_humidity_2m: [50],
        precipitation_probability: [10],
        wind_speed_10m: [8],
        weather_code: [0],
        is_day: [1],
      },
    };
    const mysuruAir = {
      timezone: 'Asia/Kolkata',
      hourly_units: { time: 'unixtime', us_aqi: 'USAQI', pm2_5: 'μg/m³', pm10: 'μg/m³', uv_index: '' },
      hourly: {
        time: [t],
        us_aqi: [42],
        pm2_5: [10],
        pm10: [20],
        uv_index: [3],
      },
    };

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = String(input);
      if (url.includes('12.3')) {
        if (url.includes('air-quality')) {
          return Promise.resolve(new Response(JSON.stringify(mysuruAir), { status: 200 }));
        }
        return Promise.resolve(new Response(JSON.stringify(mysuruWeather), { status: 200 }));
      }
      // Keep Bengaluru pending indefinitely
      return new Promise(() => {});
    });

    const { rerender } = render(<HookHarness city={DEFAULT_CITY} />);
    await waitFor(() => {
      expect(screen.getByTestId('phase').textContent).toBe('ready');
      expect(screen.getByTestId('points').textContent).toBe('1');
    });

    rerender(<HookHarness city={BENGALURU} />);
    expect(screen.getByTestId('city').textContent).toBe('Bengaluru');
    expect(screen.getByTestId('phase').textContent).toBe('loading');
    expect(screen.getByTestId('points').textContent).toBe('0');
    expect(fetchMock).toHaveBeenCalled();
  });
});

describe('V2 timeline, conditions, and consumer-facing copy', () => {
  it('marks ONLY the exact recommended START tile (4 pm) and never marks overlap hour (5 pm) suggested', () => {
    const pts = buildSimulationPoints();
    const recStart = SIMULATION_START_MS + 6 * HOUR_MS; // 4:00 pm IST
    render(
      <HourlyStrip
        dict={en}
        lang="en"
        points={pts}
        phase="ready"
        activityId="cricket"
        selectedStartMs={SIMULATION_START_MS}
        recommendedStartMs={recStart}
        nowStartMs={SIMULATION_START_MS}
        timeZone="Asia/Kolkata"
        onSelectHour={() => {}}
        onResetToNow={() => {}}
      />,
    );

    const suggestedBadges = screen.getAllByText('Suggested');
    expect(suggestedBadges).toHaveLength(1);
    const tile4pm = screen.getByRole('button', { name: /4:00 pm–6:00 pm IST.*Suggested/i });
    const tile5pm = screen.getByRole('button', { name: /5:00 pm–7:00 pm IST/i });
    expect(tile4pm.className).toContain('hour-tile-recommended');
    expect(tile5pm.className).not.toContain('hour-tile-recommended');
    // At 5 pm, a 2-hour cricket match runs until 7 pm (after 6 pm sunset) -> NOT favourable!
    expect(tile5pm.textContent).toContain('Avoid');
  });

  it('gives Moderate US AQI amber caution styling rather than green favourable styling', () => {
    const pts: HourlyPoint[] = Array.from({ length: 6 }, (_, i) => ({
      timestampMs: SIMULATION_START_MS + i * HOUR_MS,
      temperature: 25,
      apparentTemperature: 26,
      humidity: 50,
      precipitationProbability: 5,
      windSpeed: 8,
      weatherCode: 0,
      isDay: 1,
      usAqi: 75, // Moderate (51–100)
      pm25: 20,
      pm10: 35,
      uvIndex: 2,
    }));
    const dec = evaluateActivityDecision('cricket', pts, SIMULATION_START_MS, 'Asia/Kolkata');
    render(
      <ConditionsRail
        dict={en}
        lang="en"
        decision={dec}
        phase="ready"
        timeZone="Asia/Kolkata"
      />,
    );

    const modBadge = screen.getByText('Moderate');
    expect(modBadge.className).toContain('condition-cat-caution');
    expect(modBadge.className).not.toContain('condition-cat-good');
  });

  it('uses natural consumer-facing copy without internal jargon', () => {
    expect(en.compare.outcomeTie('Cricket')).toBe('Similar conditions for cricket.');
    expect(en.compare.outcomeTie('Cricket')).not.toMatch(/no winner invented/i);
    expect(en.reasons.allClear).not.toMatch(/v1 planning thresholds/i);
    expect(en.whyPeakRainNote).not.toMatch(/touched intervals/i);
    expect(kn.compare.outcomeTie('ಕ್ರಿಕೆಟ್')).not.toMatch(/no winner invented/i);
  });
});
