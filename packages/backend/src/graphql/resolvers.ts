import { geocodeCity } from '../services/geocoding.service';
import { fetchWeatherData } from '../services/weather.service';
import { rankActivities } from '../services/scoring.service';
import { RankingResult } from '../types/weather.types';

export const resolvers = {
  Query: {
    rankActivitiesForCity: async (
      _: unknown,
      { city }: { city: string }
    ): Promise<RankingResult> => {
      const location = await geocodeCity(city);
      const dailyForecasts = await fetchWeatherData(
        location.latitude,
        location.longitude,
        location.timezone
      );
      const rankings = rankActivities(dailyForecasts);

      return {
        city: location.name,
        country: location.country,
        latitude: location.latitude,
        longitude: location.longitude,
        rankings,
        dailyForecasts,
      };
    },
  },
};
