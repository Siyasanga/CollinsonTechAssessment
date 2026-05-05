export type Activity =
  | 'SKIING'
  | 'SURFING'
  | 'OUTDOOR_SIGHTSEEING'
  | 'INDOOR_SIGHTSEEING';

export type ScoreLabel = 'Excellent' | 'Good' | 'Fair' | 'Poor';

export type ActivityScore = {
  activity: Activity;
  score: number;
  rank: number;
  label: ScoreLabel;
  reasonSummary: string;
};

export type DailyForecast = {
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
  waveHeightM: number | null;
  swellWaveHeightM: number | null;
  swellWavePeriodSec: number | null;
};

export type RankingResult = {
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  rankings: ActivityScore[];
  dailyForecasts: DailyForecast[];
};

export const ACTIVITY_LABELS: Record<Activity, string> = {
  SKIING: 'Skiing',
  SURFING: 'Surfing',
  OUTDOOR_SIGHTSEEING: 'Outdoor Sightseeing',
  INDOOR_SIGHTSEEING: 'Indoor Sightseeing',
};

export const ACTIVITY_ICONS: Record<Activity, string> = {
  SKIING: '⛷️',
  SURFING: '🏄',
  OUTDOOR_SIGHTSEEING: '🏙️',
  INDOOR_SIGHTSEEING: '🏛️',
};

export const LABEL_COLOURS: Record<ScoreLabel, string> = {
  Excellent: 'bg-emerald-100 text-emerald-800',
  Good: 'bg-blue-100 text-blue-800',
  Fair: 'bg-amber-100 text-amber-800',
  Poor: 'bg-red-100 text-red-800',
};
