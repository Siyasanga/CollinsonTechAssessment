import { gql } from '@apollo/client';

export const RANK_ACTIVITIES_QUERY = gql`
  query RankActivitiesForCity($city: String!) {
    rankActivitiesForCity(city: $city) {
      city
      country
      latitude
      longitude
      rankings {
        activity
        score
        rank
        label
        reasonSummary
      }
      dailyForecasts {
        date
        maxTemp
        minTemp
        precipitationMm
        snowfallCm
        snowDepthM
        windSpeedKmh
        sunshineSec
        cloudCoverPct
        weatherCode
        waveHeightM
        swellWaveHeightM
        swellWavePeriodSec
      }
    }
  }
`;
