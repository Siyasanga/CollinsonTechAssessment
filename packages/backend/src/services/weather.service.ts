import { DailyWeather } from '../types/weather.types';

const WEATHER_BASE = 'https://api.open-meteo.com/v1/forecast';
const MARINE_BASE = 'https://marine-api.open-meteo.com/v1/marine';

const WEATHER_DAILY_VARS = [
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_sum',
  'snowfall_sum',
  'snow_depth',
  'wind_speed_10m_max',
  'sunshine_duration',
  'cloud_cover',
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
    snow_depth: number[];
    wind_speed_10m_max: number[];
    sunshine_duration: number[];
    cloud_cover: number[];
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
    `&daily=${WEATHER_DAILY_VARS}&timezone=${encodeURIComponent(timezone)}&forecast_days=7`;

  const marineUrl =
    `${MARINE_BASE}?latitude=${latitude}&longitude=${longitude}` +
    `&daily=${MARINE_DAILY_VARS}&timezone=${encodeURIComponent(timezone)}&forecast_days=7`;

  // Fire both requests in parallel; marine failure is non-fatal
  const [weatherResponse, marineResponse] = await Promise.all([
    fetch(weatherUrl),
    fetch(marineUrl).catch(() => null),
  ]);

  if (!weatherResponse.ok) {
    throw new Error(
      `Weather API error: ${weatherResponse.status} ${weatherResponse.statusText}`
    );
  }

  const weatherData = (await weatherResponse.json()) as WeatherApiResponse;

  // Marine data is optional — landlocked cities return error or empty results
  let marineData: MarineApiResponse | null = null;
  if (marineResponse?.ok) {
    const parsed = (await marineResponse.json()) as MarineApiResponse;
    // Open-Meteo returns { error: true } for locations with no marine coverage
    marineData = parsed.error ? null : parsed;
  }

  const days = weatherData.daily.time;

  return days.map((date, i) => ({
    date,
    maxTemp: weatherData.daily.temperature_2m_max[i] ?? 0,
    minTemp: weatherData.daily.temperature_2m_min[i] ?? 0,
    precipitationMm: weatherData.daily.precipitation_sum[i] ?? 0,
    snowfallCm: weatherData.daily.snowfall_sum[i] ?? 0,
    snowDepthM: weatherData.daily.snow_depth[i] ?? 0,
    windSpeedKmh: weatherData.daily.wind_speed_10m_max[i] ?? 0,
    sunshineSec: weatherData.daily.sunshine_duration[i] ?? 0,
    cloudCoverPct: weatherData.daily.cloud_cover[i] ?? 0,
    weatherCode: weatherData.daily.weather_code[i] ?? 0,
    waveHeightM: marineData?.daily?.wave_height_max[i] ?? null,
    swellWavePeriodSec: marineData?.daily?.swell_wave_period_max[i] ?? null,
    swellWaveHeightM: marineData?.daily?.swell_wave_height_max[i] ?? null,
  }));
}
