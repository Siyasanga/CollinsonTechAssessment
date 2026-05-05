import { rankActivities } from '../src/services/scoring.service';
import { DailyWeather } from '../src/types/weather.types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeDay = (overrides: Partial<DailyWeather> = {}): DailyWeather => ({
  date: '2026-01-01',
  maxTemp: 20,
  minTemp: 10,
  precipitationMm: 0,
  snowfallCm: 0,
  snowDepthM: 0,
  windSpeedKmh: 10,
  sunshineSec: 36000, // 10 h
  cloudCoverPct: 20,
  weatherCode: 0,
  waveHeightM: null,
  swellWaveHeightM: null,
  swellWavePeriodSec: null,
  ...overrides,
});

const week = (overrides: Partial<DailyWeather> = {}): DailyWeather[] =>
  Array.from({ length: 7 }, () => makeDay(overrides));

// ---------------------------------------------------------------------------
// rankActivities — general contract
// ---------------------------------------------------------------------------

describe('rankActivities', () => {
  it('returns exactly 4 activities', () => {
    const results = rankActivities(week());
    expect(results).toHaveLength(4);
  });

  it('assigns unique ranks 1–4', () => {
    const ranks = rankActivities(week()).map((r) => r.rank);
    expect(ranks.sort()).toEqual([1, 2, 3, 4]);
  });

  it('rank 1 has the highest score', () => {
    const results = rankActivities(week());
    const sorted = [...results].sort((a, b) => b.score - a.score);
    expect(results.find((r) => r.rank === 1)?.score).toBe(sorted[0].score);
  });

  it('all scores are between 0 and 100', () => {
    const results = rankActivities(week());
    results.forEach((r) => {
      expect(r.score).toBeGreaterThanOrEqual(0);
      expect(r.score).toBeLessThanOrEqual(100);
    });
  });

  it('returns a non-empty reasonSummary for each activity', () => {
    const results = rankActivities(week());
    results.forEach((r) => {
      expect(r.reasonSummary.length).toBeGreaterThan(0);
    });
  });
});

// ---------------------------------------------------------------------------
// Skiing scorer
// ---------------------------------------------------------------------------

describe('Skiing scorer', () => {
  it('scores near-zero when there is no snow on the ground', () => {
    const results = rankActivities(week({ snowDepthM: 0, snowfallCm: 0 }));
    const skiing = results.find((r) => r.activity === 'SKIING')!;
    expect(skiing.score).toBeLessThanOrEqual(10);
  });

  it('scores high with deep snow, cold temps, light wind', () => {
    const results = rankActivities(
      week({
        snowDepthM: 1.0,
        snowfallCm: 15,
        maxTemp: -8,
        minTemp: -12,
        windSpeedKmh: 15,
        precipitationMm: 0,
      })
    );
    const skiing = results.find((r) => r.activity === 'SKIING')!;
    expect(skiing.score).toBeGreaterThanOrEqual(60);
  });

  it('penalises slush conditions (above-zero temps + rain)', () => {
    const noSlush = rankActivities(
      week({ snowDepthM: 0.5, maxTemp: -5, minTemp: -10, precipitationMm: 0 })
    ).find((r) => r.activity === 'SKIING')!;

    const slush = rankActivities(
      week({ snowDepthM: 0.5, maxTemp: 3, minTemp: -1, precipitationMm: 8 })
    ).find((r) => r.activity === 'SKIING')!;

    expect(noSlush.score).toBeGreaterThan(slush.score);
  });
});

// ---------------------------------------------------------------------------
// Surfing scorer
// ---------------------------------------------------------------------------

describe('Surfing scorer', () => {
  it('scores 0 for a landlocked city (null wave data)', () => {
    const results = rankActivities(
      week({ waveHeightM: null, swellWavePeriodSec: null, swellWaveHeightM: null })
    );
    const surfing = results.find((r) => r.activity === 'SURFING')!;
    expect(surfing.score).toBe(0);
  });

  it('scores high with ideal waves, long swell period, light wind', () => {
    const results = rankActivities(
      week({
        waveHeightM: 2.0,
        swellWavePeriodSec: 14,
        swellWaveHeightM: 1.8,
        windSpeedKmh: 10,
      })
    );
    const surfing = results.find((r) => r.activity === 'SURFING')!;
    expect(surfing.score).toBeGreaterThanOrEqual(70);
  });

  it('returns "no coastal access" reason for landlocked city', () => {
    const results = rankActivities(week({ waveHeightM: null }));
    const surfing = results.find((r) => r.activity === 'SURFING')!;
    expect(surfing.reasonSummary.toLowerCase()).toContain('landlocked');
  });
});

// ---------------------------------------------------------------------------
// Outdoor Sightseeing scorer
// ---------------------------------------------------------------------------

describe('Outdoor Sightseeing scorer', () => {
  it('scores high on a sunny, warm, dry day', () => {
    const results = rankActivities(
      week({
        maxTemp: 22,
        minTemp: 15,
        precipitationMm: 0,
        sunshineSec: 43200,
        cloudCoverPct: 10,
        windSpeedKmh: 10,
      })
    );
    const outdoor = results.find((r) => r.activity === 'OUTDOOR_SIGHTSEEING')!;
    expect(outdoor.score).toBeGreaterThanOrEqual(70);
  });

  it('scores lower with heavy rain', () => {
    const dry = rankActivities(
      week({ precipitationMm: 0, maxTemp: 22, sunshineSec: 36000 })
    ).find((r) => r.activity === 'OUTDOOR_SIGHTSEEING')!;

    const rainy = rankActivities(
      week({ precipitationMm: 15, maxTemp: 22, sunshineSec: 10000 })
    ).find((r) => r.activity === 'OUTDOOR_SIGHTSEEING')!;

    expect(dry.score).toBeGreaterThan(rainy.score);
  });
});

// ---------------------------------------------------------------------------
// Indoor Sightseeing scorer
// ---------------------------------------------------------------------------

describe('Indoor Sightseeing scorer', () => {
  it('always scores at least 30', () => {
    const allConditions = [
      week(),
      week({ precipitationMm: 0, maxTemp: 22, cloudCoverPct: 5 }),
      week({ snowDepthM: 1, maxTemp: -20, windSpeedKmh: 80 }),
    ];
    allConditions.forEach((days) => {
      const indoor = rankActivities(days).find(
        (r) => r.activity === 'INDOOR_SIGHTSEEING'
      )!;
      expect(indoor.score).toBeGreaterThanOrEqual(30);
    });
  });

  it('scores higher during stormy/rainy week than a beautiful week', () => {
    const stormy = rankActivities(
      week({ precipitationMm: 20, weatherCode: 95, cloudCoverPct: 95 })
    ).find((r) => r.activity === 'INDOOR_SIGHTSEEING')!;

    const beautiful = rankActivities(
      week({ precipitationMm: 0, maxTemp: 22, cloudCoverPct: 10, sunshineSec: 43200 })
    ).find((r) => r.activity === 'INDOOR_SIGHTSEEING')!;

    expect(stormy.score).toBeGreaterThan(beautiful.score);
  });
});

// ---------------------------------------------------------------------------
// Score labels
// ---------------------------------------------------------------------------

describe('Score labels', () => {
  it('assigns "Excellent" label to score ≥ 75', () => {
    // Cape Town–like outdoor conditions — should get high outdoor score
    const results = rankActivities(
      week({
        maxTemp: 24,
        minTemp: 16,
        precipitationMm: 0,
        sunshineSec: 43200,
        cloudCoverPct: 5,
        windSpeedKmh: 8,
        waveHeightM: 2.5,
        swellWavePeriodSec: 12,
      })
    );
    const excellent = results.filter((r) => r.label === 'Excellent');
    // At least outdoor sightseeing should be excellent
    expect(excellent.length).toBeGreaterThanOrEqual(1);
  });

  it('assigns "Poor" label to score < 25', () => {
    // Skiing with no snow should be Poor
    const skiing = rankActivities(week({ snowDepthM: 0 })).find(
      (r) => r.activity === 'SKIING'
    )!;
    expect(skiing.label).toBe('Poor');
  });
});
