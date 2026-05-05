import {
  Activity,
  ActivityScore,
  DailyWeather,
  bellScale,
  clamp,
  scoreToLabel,
} from '../types/weather.types';

// ---------------------------------------------------------------------------
// Strategy interface
// ---------------------------------------------------------------------------

type ActivityScorer = {
  activity: Activity;
  score(day: DailyWeather): number;
  reasonSummary(days: DailyWeather[], avgScore: number): string;
};

// ---------------------------------------------------------------------------
// Skiing scorer
// ---------------------------------------------------------------------------

const skiingScorer: ActivityScorer = {
  activity: 'SKIING',

  score(day: DailyWeather): number {
    const {
      snowDepthM,
      snowfallCm,
      maxTemp,
      minTemp,
      windSpeedKmh,
      precipitationMm,
    } = day;

    // Snow depth is the most important factor: no snow → near-zero score
    if (snowDepthM <= 0) return 5;

    // Snow depth: ideal ≥0.5 m, zero below 0, linear up to 0.5 m → 40 pts
    const depthPts = clamp((snowDepthM / 0.5) * 40);

    // Fresh snowfall bonus: 0 cm → 0, 20 cm → 20 pts
    const snowfallPts = bellScale(snowfallCm, 5, 20, 20, 0, 50);

    // Temperature: ideal −5°C to −15°C
    const tempPts = bellScale(
      (maxTemp + minTemp) / 2,
      -15,
      -5,
      25,
      -30,
      5
    );

    // Wind: ideal 0–30 km/h, dangerous >70 km/h
    const windPts = bellScale(windSpeedKmh, 0, 30, 10, 0, 70);

    // Slush penalty: precipitation above 0°C means melting, wet snow
    const slushPenalty =
      maxTemp > 0 && precipitationMm > 2 ? 15 : maxTemp > 0 ? 5 : 0;

    return clamp(depthPts + snowfallPts + tempPts + windPts - slushPenalty);
  },

  reasonSummary(days: DailyWeather[], avgScore: number): string {
    const avgDepth =
      days.reduce((s, d) => s + d.snowDepthM, 0) / days.length;
    const avgSnowfall =
      days.reduce((s, d) => s + d.snowfallCm, 0) / days.length;
    const noSnow = days.every((d) => d.snowDepthM <= 0);

    if (noSnow) return 'No snow on the ground this week';
    if (avgScore >= 75) {
      return `Excellent snow conditions — avg depth ${avgDepth.toFixed(2)} m, ${avgSnowfall.toFixed(1)} cm fresh snow per day`;
    }
    if (avgScore >= 50) {
      return `Decent snow this week with ${avgDepth.toFixed(2)} m average depth`;
    }
    if (avgScore >= 25) {
      return `Marginal snow cover or warm conditions reducing quality`;
    }
    return 'Poor skiing conditions — thin snow, warm temps, or high wind';
  },
};

// ---------------------------------------------------------------------------
// Surfing scorer
// ---------------------------------------------------------------------------

const surfingScorer: ActivityScorer = {
  activity: 'SURFING',

  score(day: DailyWeather): number {
    const { waveHeightM, swellWavePeriodSec, windSpeedKmh } = day;

    // Landlocked city — marine data unavailable
    if (waveHeightM === null) return 0;

    // Wave height: ideal 1.2 m–3.5 m
    const wavePts = bellScale(waveHeightM, 1.2, 3.5, 45, 0, 6);

    // Swell period: ≥10 s is clean, powerful surf
    const periodPts =
      swellWavePeriodSec !== null
        ? bellScale(swellWavePeriodSec, 10, 20, 35, 4, 30)
        : 10; // unknown period — give neutral score

    // Wind: light is fine (offshore can help), >40 km/h → choppy messy surf
    const windPts = bellScale(windSpeedKmh, 0, 20, 20, 0, 50);

    return clamp(wavePts + periodPts + windPts);
  },

  reasonSummary(days: DailyWeather[], avgScore: number): string {
    if (days[0].waveHeightM === null) {
      return 'No coastal access — this city is landlocked';
    }
    const avgWave =
      days.reduce((s, d) => s + (d.waveHeightM ?? 0), 0) / days.length;
    const avgPeriod =
      days.reduce((s, d) => s + (d.swellWavePeriodSec ?? 0), 0) / days.length;

    if (avgScore >= 75) {
      return `Great surf this week — avg ${avgWave.toFixed(1)} m waves, ${avgPeriod.toFixed(0)} s swell period`;
    }
    if (avgScore >= 50) {
      return `Decent waves this week averaging ${avgWave.toFixed(1)} m`;
    }
    if (avgScore >= 25) {
      return `Small or inconsistent surf — avg ${avgWave.toFixed(1)} m`;
    }
    return 'Flat sea or dangerously large/messy surf this week';
  },
};

// ---------------------------------------------------------------------------
// Outdoor Sightseeing scorer
// ---------------------------------------------------------------------------

const outdoorSightseeingScorer: ActivityScorer = {
  activity: 'OUTDOOR_SIGHTSEEING',

  score(day: DailyWeather): number {
    const {
      maxTemp,
      sunshineSec,
      cloudCoverPct,
      precipitationMm,
      windSpeedKmh,
    } = day;

    // Temperature: ideal 15–25°C
    const tempPts = bellScale(maxTemp, 15, 25, 35, -5, 40);

    // Sunshine: up to 12 h (43200 s) = ideal → 30 pts
    const sunPts = bellScale(sunshineSec, 21600, 43200, 30, 0, 54000);

    // Cloud cover: ≤30% ideal, >90% is heavily overcast → 15 pts
    const cloudPts = bellScale(cloudCoverPct, 0, 30, 15, 0, 100);

    // Precipitation penalty: 0 mm ideal, 10+ mm spoils the day
    const rainPenalty = clamp(precipitationMm * 4);

    // Wind penalty: >40 km/h uncomfortable
    const windPenalty =
      windSpeedKmh > 40 ? clamp((windSpeedKmh - 40) * 0.5) : 0;

    return clamp(tempPts + sunPts + cloudPts - rainPenalty - windPenalty);
  },

  reasonSummary(days: DailyWeather[], avgScore: number): string {
    const avgRain =
      days.reduce((s, d) => s + d.precipitationMm, 0) / days.length;
    const avgSunHrs =
      days.reduce((s, d) => s + d.sunshineSec, 0) / days.length / 3600;
    const avgTemp =
      days.reduce((s, d) => s + d.maxTemp, 0) / days.length;

    if (avgScore >= 75) {
      return `Warm, sunny days with minimal rain — ${avgSunHrs.toFixed(1)} h sunshine, ${avgTemp.toFixed(0)}°C average`;
    }
    if (avgScore >= 50) {
      return `Mostly pleasant conditions with ${avgSunHrs.toFixed(1)} h daily sunshine`;
    }
    if (avgScore >= 25) {
      return `Mixed week — some rain (${avgRain.toFixed(1)} mm/day) or cloud reducing enjoyment`;
    }
    return 'Poor outdoor conditions — heavy rain, extreme temperatures, or strong wind';
  },
};

// ---------------------------------------------------------------------------
// Indoor Sightseeing scorer (inversely correlated with outdoor conditions)
// ---------------------------------------------------------------------------

const indoorSightseeingScorer: ActivityScorer = {
  activity: 'INDOOR_SIGHTSEEING',

  score(day: DailyWeather): number {
    const {
      precipitationMm,
      weatherCode,
      minTemp,
      maxTemp,
      cloudCoverPct,
    } = day;

    // Base — indoor activities are always viable
    let score = 50;

    // Heavy rain drives people indoors
    score += clamp(precipitationMm * 3);

    // Thunderstorm (WMO codes 95–99) is a strong indoor push
    if (weatherCode >= 95 && weatherCode <= 99) score += 15;

    // Extreme cold
    if (minTemp < -10) score += 10;
    else if (minTemp < 0) score += 5;

    // Extreme heat
    if (maxTemp > 35) score += 10;
    else if (maxTemp > 30) score += 5;

    // Heavy cloud cover
    if (cloudCoverPct > 80) score += 5;

    // Beautiful outdoor day → slight reduction (why stay inside?)
    const isBeautifulDay =
      precipitationMm < 1 &&
      maxTemp >= 18 &&
      maxTemp <= 26 &&
      cloudCoverPct < 30;
    if (isBeautifulDay) score -= 15;

    // Range: 30–100
    return clamp(Math.max(30, score));
  },

  reasonSummary(days: DailyWeather[], avgScore: number): string {
    const avgRain =
      days.reduce((s, d) => s + d.precipitationMm, 0) / days.length;
    const hasStorms = days.some(
      (d) => d.weatherCode >= 95 && d.weatherCode <= 99
    );

    if (avgScore >= 75) {
      const reason = hasStorms
        ? 'Storms and heavy rain — perfect week for museums and galleries'
        : `Heavy rainfall (${avgRain.toFixed(1)} mm/day) makes indoor activities ideal`;
      return reason;
    }
    if (avgScore >= 50) {
      return 'Mixed weather creates a good balance for indoor sightseeing';
    }
    return 'Fine weather means outdoor activities are more appealing, but indoor options remain available';
  },
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

const SCORERS: ActivityScorer[] = [
  skiingScorer,
  surfingScorer,
  outdoorSightseeingScorer,
  indoorSightseeingScorer,
];

export function rankActivities(days: DailyWeather[]): ActivityScore[] {
  const scores = SCORERS.map((scorer) => {
    const dailyScores = days.map((d) => scorer.score(d));
    const avgScore =
      Math.round(
        (dailyScores.reduce((a, b) => a + b, 0) / dailyScores.length) * 10
      ) / 10;

    return {
      activity: scorer.activity,
      score: avgScore,
      rank: 0, // assigned below
      label: scoreToLabel(avgScore),
      reasonSummary: scorer.reasonSummary(days, avgScore),
    };
  });

  // Sort descending and assign ranks
  scores.sort((a, b) => b.score - a.score);
  scores.forEach((s, i) => {
    s.rank = i + 1;
  });

  return scores;
}
