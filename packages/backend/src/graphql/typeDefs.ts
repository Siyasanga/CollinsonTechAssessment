import { gql } from 'graphql-tag';

export const typeDefs = gql`
  enum Activity {
    SKIING
    SURFING
    OUTDOOR_SIGHTSEEING
    INDOOR_SIGHTSEEING
  }

  enum ScoreLabel {
    Excellent
    Good
    Fair
    Poor
  }

  type ActivityScore {
    activity: Activity!
    score: Float!
    rank: Int!
    label: ScoreLabel!
    reasonSummary: String!
  }

  type DailyForecast {
    date: String!
    maxTemp: Float!
    minTemp: Float!
    precipitationMm: Float!
    snowfallCm: Float!
    snowDepthM: Float!
    windSpeedKmh: Float!
    sunshineSec: Float!
    cloudCoverPct: Float!
    weatherCode: Int!
    waveHeightM: Float
    swellWaveHeightM: Float
    swellWavePeriodSec: Float
  }

  type RankingResult {
    city: String!
    country: String!
    latitude: Float!
    longitude: Float!
    rankings: [ActivityScore!]!
    dailyForecasts: [DailyForecast!]!
  }

  type Query {
    rankActivitiesForCity(city: String!): RankingResult!
  }
`;
