import { DailyWeather } from '../types/weather.types';

const WEATHER_BASE = 'https://api.open-meteo.com/v1/forecast';
const MARINE_BASE = 'https://marine-api.open-meteo.com/v1/marine';

// Note: cloud_cover and snow_depth are only available in hourly API, not daily.
// Using daily API to maintain 7+ day forecast horizon (hourly limited to 7 days).
const WEATHER_DAILY_VARS = [
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'snowfall_sum',
  'wind_speed_10m_max',
  'sunshine_duration',
  'weather_code',
].join(',');

const MARINE_DAILY_VARS = [
  'wave_height_max',
  'swell_wave_height_max',
  'swell_wave_period_max',
].join(',');

type WeatherApiResponse = {
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
    snowfall_sum: number[];
    wind_speed_10m_max: number[];
    sunshine_duration: number[];
    weather_code: number[];
  };
};

type MarineApiResponse = {
  daily?: {
    time: string[];
    wave_height_max: number[];
    swell_wave_height_max: number[];
    swell_wave_period_max: number[];
  };
  error?: boolean;
  reason?: string;
};

export async function fetchWeatherData(
  latitude: number,
  longitude: number,
  timezone: string
): Promise<DailyWeather[]> {
  const weatherUrl =
    `${WEATHER_BASE}?latitude=${latitude}&longitude=${longitude}` +
    `&daily=${encodeURIComponent(WEATHER_DAILY_VARS)}&timezone=${encodeURIComponent(timezone)}&forecast_days=7`;

  const marineUrl =
    `${MARINE_BASE}?latitude=${latitude}&longitude=${longitude}` +
    `&daily=${MARINE_DAILY_VARS}&timezone=${encodeURIComponent(timezone)}&forecast_days=7`;

  // Fire both requests in parallel; marine failure is non-fatal
  const [weatherData, marineData] = await Promise.all([
    fetch(weatherUrl)
      .then((res) => res.json())
      .then((data) => data as WeatherApiResponse),
    fetch(marineUrl)
      .then((res) => res.json())
      .catch(() => null)
      .then((data) => {
        // Open-Meteo returns { error: true } for locations with no marine coverage
        return data?.error ? null : (data as MarineApiResponse | null);
      }),
  ]);

  const days = weatherData.daily.time;

  return days.map((date, i) => ({
    date,
    maxTemp: weatherData.daily.temperature_2m_max[i] ?? 0,
    minTemp: weatherData.daily.temperature_2m_min[i] ?? 0,
    precipitationMm: weatherData.daily.precipitation_sum[i] ?? 0,
    snowfallCm: weatherData.daily.snowfall_sum[i] ?? 0,
    snowDepthM: 0, // Not available in daily API; use snowfall_sum as proxy
    windSpeedKmh: weatherData.daily.wind_speed_10m_max[i] ?? 0,
    sunshineSec: weatherData.daily.sunshine_duration[i] ?? 0,
    cloudCoverPct: 0, // Not available in daily API
    weatherCode: weatherData.daily.weather_code[i] ?? 0,
    waveHeightM: marineData?.daily?.wave_height_max[i] ?? null,
    swellWavePeriodSec: marineData?.daily?.swell_wave_period_max[i] ?? null,
    swellWaveHeightM: marineData?.daily?.swell_wave_height_max[i] ?? null,
  }));
}
