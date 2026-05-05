# Activity Scoring Reference

Each activity is scored **0–100 per day** based on Open-Meteo weather variables. Daily scores are averaged across the 7-day forecast to produce a single week score, which determines the ranking.

**API Limitation**: Open-Meteo's daily forecast endpoint does not provide `cloud_cover` or `snow_depth`. These are only available in the hourly endpoint (which is limited to 7 days). We use the daily API to maintain a 7+ day forecast window, adjusting scoring logic to work with available variables.

---

## Skiing

Good skiing needs fresh snowfall, cold temps, manageable wind, and avoiding slush.

| Signal | Variable | Weight / Logic |
|---|---|---|
| Fresh snowfall | `snowfall_sum` | Primary indicator. No snowfall → very low score. Significant snowfall (5+ cm) → strong potential |
| Temperature | `temperature_2m_max/min` | Ideal −5°C to −15°C bell curve. Positive temps without precipitation = minor penalty; positive + rain = heavy penalty |
| Wind speed | `wind_speed_10m_max` | Moderate fine; >50 km/h → lifts close → penalty |
| Slush conditions | precipitation + temp > 0°C | Rain above 0°C means melting, wet snow → hard penalty |

---

## Surfing

Good surfing needs decent waves, long swell periods, and manageable wind.

| Signal | Variable | Weight / Logic |
|---|---|---|
| Wave height | `wave_height_max` | 1m–3.5m ideal. Flat sea = 0. Too massive = dangerous → score drops off |
| Swell period | `swell_wave_period_max` | >10 seconds = powerful, clean waves (not choppy wind chop) |
| Wind speed | `wind_speed_10m_max` | Light/offshore = clean waves. Strong onshore = messy → penalty |
| Landlocked city | (marine API returns null) | Score = 0 with note: "no coastal access" |

---

## Outdoor Sightseeing

Good outdoor sightseeing needs comfortable temps, sunshine, no rain, and not too windy.

| Signal | Variable | Weight / Logic |
|---|---|---|
| Temperature | `temperature_2m_max` | 15–25°C sweet spot. Too hot or too cold reduces score |
| Sunshine | `sunshine_duration` | More sun = higher score (increased weight since cloud cover unavailable) |
| Rain | `precipitation_sum` | Strong negative |
| Wind | `wind_speed_10m_max` | Strong wind is uncomfortable → penalty |

---

## Indoor Sightseeing

**Inversely correlated** with outdoor conditions — bad weather *improves* the indoor score because it justifies staying inside at museums/galleries.

| Signal | Variable | Weight / Logic |
|---|---|---|
| Base score | — | Always starts at 50 (always somewhat viable) |
| Heavy rain | `precipitation_sum` | Bonus |
| Thunderstorm | `weather_code` (95–99) | Bonus |
| Extreme cold | `temperature_2m_min` | Bonus |
| Extreme heat | `temperature_2m_max` | Bonus |
| Perfect outdoor day | (derived from rain + temp) | Slight reduction — why go inside on a beautiful day? |
| Range | — | 30–100 |

---

## Ranking Output

After averaging 7 daily scores per activity:

| Rank | Activity | Avg Score | Label |
|---|---|---|---|
| 1 | Outdoor Sightseeing | 82 | Excellent |
| 2 | Indoor Sightseeing | 61 | Good |
| 3 | Surfing | 44 | Fair |
| 4 | Skiing | 8 | Poor |

### Score → Label thresholds

| Score | Label |
|---|---|
| ≥ 75 | Excellent |
| ≥ 50 | Good |
| ≥ 25 | Fair |
| < 25 | Poor |

Each activity also returns a `reasonSummary` string explaining the score (e.g. *"Warm, sunny days with minimal rain all week"*).

---

## Open-Meteo Variables Used (Daily API)

| Variable | API Name | Unit | Availability |
|---|---|---|---|
| Max temperature | `temperature_2m_max` | °C | Global |
| Min temperature | `temperature_2m_min` | °C | Global |
| Precipitation | `precipitation_sum` | mm | Global |
| Snowfall | `snowfall_sum` | cm | Global |
| Max wind speed | `wind_speed_10m_max` | km/h | Global |
| Sunshine duration | `sunshine_duration` | seconds | Global |
| Weather code | `weather_code` | WMO code | Global |
| Wave height | `wave_height_max` (Marine) | m | Coastal regions only |
| Swell wave period | `swell_wave_period_max` (Marine) | seconds | Coastal regions only |
| Swell wave height | `swell_wave_height_max` (Marine) | m | Coastal regions only |

### Not available in daily API (hourly-only)
- `cloud_cover` — would improve outdoor/indoor scoring but requires hourly API (7-day limit)
- `snow_depth` — regional availability; we use `snowfall_sum` as proxy instead
