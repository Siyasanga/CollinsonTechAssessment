# Activity Scoring Reference

Each activity is scored **0–100 per day** based on Open-Meteo weather variables. Daily scores are averaged across the 7-day forecast to produce a single week score, which determines the ranking.

---

## Skiing

Good skiing needs cold temps, snow on the ground, more snowfall, and manageable wind.

| Signal | Variable | Weight / Logic |
|---|---|---|
| Snow depth | `snow_depth` | Biggest factor. No snow → very low score regardless of anything else |
| Fresh snowfall | `snowfall_sum` | Bonus for powder |
| Temperature | `temperature_2m_max/min` | Ideal −5°C to −15°C bell curve. Positive temps = melting → penalty |
| Wind speed | `wind_speed_10m_max` | Moderate fine; >50 km/h → lifts close → penalty |
| Rain + above 0°C | `precipitation_sum` + `temperature_2m_max` | Wet slushy conditions → hard penalty |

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

Good outdoor sightseeing needs comfortable temps, sunshine, no rain, not too windy.

| Signal | Variable | Weight / Logic |
|---|---|---|
| Temperature | `temperature_2m_max` | 15–25°C sweet spot. Too hot or too cold reduces score |
| Sunshine | `sunshine_duration` | More sun = higher score |
| Cloud cover | `cloud_cover` | Overcast reduces experience |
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
| Heavy cloud | `cloud_cover` | Bonus |
| Perfect outdoor day | (derived) | Slight reduction — why go inside on a beautiful day? |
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

## Open-Meteo Variables Used

| Variable | API Name | Unit |
|---|---|---|
| Max temperature | `temperature_2m_max` | °C |
| Min temperature | `temperature_2m_min` | °C |
| Precipitation | `precipitation_sum` | mm |
| Snowfall | `snowfall_sum` | cm |
| Snow depth | `snow_depth` | m |
| Max wind speed | `wind_speed_10m_max` | km/h |
| Sunshine duration | `sunshine_duration` | seconds |
| Cloud cover | `cloud_cover` | % |
| Weather code | `weather_code` | WMO code |
| Wave height | `wave_height_max` | m |
| Swell wave period | `swell_wave_period_max` | seconds |
| Swell wave height | `swell_wave_height_max` | m |
