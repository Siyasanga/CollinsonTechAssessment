export type GeoLocation = {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
};

export type DailyWeather = {
  date: string;
  maxTemp: number;
  minTemp: number;
  precipitationMm: number;
  snowfallCm: number;
  snowDepthM: number;
  windSpeedKmh: number;
  sunshineSec: number;
  cloudCoverPct: number;
  weatherCode: number;
  // Marine — null when city is landlocked or marine data unavailable
  waveHeightM: number | null;
  swellWavePeriodSec: number | null;
  swellWaveHeightM: number | null;
};

export type ActivityScore = {
  activity: Activity;
  score: number;
  rank: number;
  label: ScoreLabel;
  reasonSummary: string;
};

export type RankingResult = {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  rankings: ActivityScore[];
  dailyForecasts: DailyWeather[];
};

export type Activity =
  | 'SKIING'
  | 'SURFING'
  | 'OUTDOOR_SIGHTSEEING'
  | 'INDOOR_SIGHTSEEING';

export type ScoreLabel = 'Excellent' | 'Good' | 'Fair' | 'Poor';

export const scoreToLabel = (score: number): ScoreLabel => {
  if (score >= 75) return 'Excellent';
  if (score >= 50) return 'Good';
  if (score >= 25) return 'Fair';
  return 'Poor';
};

/** Clamp a value between 0 and 100 */
export const clamp = (value: number): number =>
  Math.max(0, Math.min(100, value));

/**
 * Piecewise linear scale: returns a value 0–maxPoints based on where
 * `input` falls between `low` and `high` (the ideal range).
 * Outside the range the score drops linearly to 0 at `floor` / `ceiling`.
 */
export const bellScale = (
  input: number,
  low: number,
  high: number,
  maxPoints: number,
  floor: number,
  ceiling: number
): number => {
  if (input >= low && input <= high) return maxPoints;
  if (input < low) {
    if (input <= floor) return 0;
    return ((input - floor) / (low - floor)) * maxPoints;
  }
  // input > high
  if (input >= ceiling) return 0;
  return ((ceiling - input) / (ceiling - high)) * maxPoints;
};
