import { GeoLocation } from '../types/weather.types';

const GEOCODING_BASE = 'https://geocoding-api.open-meteo.com/v1/search';

type GeocodingResult = GeoLocation & {
  id: number;
  country_code: string;
};

type GeocodingResponse = {
  results?: GeocodingResult[];
};

export class CityNotFoundError extends Error {
  constructor(city: string) {
    super(`City not found: "${city}"`);
    this.name = 'CityNotFoundError';
  }
}

export async function geocodeCity(city: string): Promise<GeoLocation> {
  const url = `${GEOCODING_BASE}?name=${encodeURIComponent(city)}&count=1&language=en`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Geocoding API error: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as GeocodingResponse;
  const { results } = data;

  if (!results || results.length === 0) {
    throw new CityNotFoundError(city);
  }

  const result = results[0];

  return {
    name: result.name,
    country: result.country,
    latitude: result.latitude,
    longitude: result.longitude,
    timezone: result.timezone,
  };
}
