import { useState } from 'react';
import { useLazyQuery } from '@apollo/client';
import { RANK_ACTIVITIES_QUERY } from './lib/queries';
import type { RankingResult } from './types';
import { CitySearch } from './components/CitySearch';
import { ActivityRankings } from './components/ActivityRankings';
import { DailyForecastTable } from './components/DailyForecastTable';

type QueryData = {
  rankActivitiesForCity: RankingResult;
};

type QueryVars = {
  city: string;
};

export default function App() {
  const [showForecast, setShowForecast] = useState(false);

  const [fetchRankings, { data, loading, error }] = useLazyQuery<
    QueryData,
    QueryVars
  >(RANK_ACTIVITIES_QUERY);

  const handleSearch = (city: string) => {
    setShowForecast(false);
    fetchRankings({ variables: { city } });
  };

  const result = data?.rankActivitiesForCity;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 px-4 py-12">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            🌍 Activity Ranker
          </h1>
          <p className="mt-2 text-gray-500">
            Enter a city to see which activities suit the week's weather
          </p>
        </div>

        {/* Search bar */}
        <CitySearch onSearch={handleSearch} loading={loading} />

        {/* Error state */}
        {error && (
          <div className="w-full max-w-md rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error.message.includes('City not found')
              ? 'City not found. Please try a different name.'
              : `Error: ${error.message}`}
          </div>
        )}

        {/* Results */}
        {result && (
          <>
            <div className="text-center">
              <h2 className="text-xl font-semibold text-gray-800">
                {result.city}, {result.country}
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                {result.latitude.toFixed(2)}°,{' '}
                {result.longitude.toFixed(2)}° — 7-day forecast
              </p>
            </div>

            <ActivityRankings rankings={result.rankings} />

            {/* Toggle forecast table */}
            <button
              onClick={() => setShowForecast((v) => !v)}
              className="text-sm text-blue-600 hover:underline"
            >
              {showForecast ? 'Hide' : 'Show'} daily forecast
            </button>

            {showForecast && (
              <DailyForecastTable forecasts={result.dailyForecasts} />
            )}
          </>
        )}
      </div>
    </div>
  );
}
