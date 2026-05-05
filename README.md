# Collinson Tech Assessment — Weather Activity Ranker

A full-stack TypeScript monorepo that accepts a city name and returns a ranked list of activities (Skiing, Surfing, Outdoor Sightseeing, Indoor Sightseeing) based on the current 7-day weather forecast.

---

## Stack

| Layer    | Technology                                                      |
| -------- | --------------------------------------------------------------- |
| Backend  | Node.js 18+, Apollo Server v4 (Express), GraphQL                |
| Data     | Open-Meteo Geocoding + Weather Forecast + Marine APIs (no auth) |
| Frontend | React 18, Vite, Apollo Client v3, Tailwind CSS v3               |
| Testing  | Jest 29, ts-jest                                                |
| Tooling  | pnpm workspaces, ESLint v9 flat config, Prettier, Husky         |

---

## Requirements

- **Node.js ≥ 18** (native `fetch` used — no `node-fetch` dependency)
- **pnpm ≥ 9** (`npm install -g pnpm`)

---

## Getting started

```bash
# Install all dependencies
pnpm install

# Start the backend (http://localhost:4000/graphql)
pnpm --filter @collinson/backend dev

# In a separate terminal — start the frontend (http://localhost:5173)
pnpm --filter @collinson/frontend dev
```

Open [http://localhost:5173](http://localhost:5173), type a city name (e.g. _Cape Town_ or _Zermatt_), and press **Search**.

---

## Scripts (root)

| Command               | What it does                                         |
| --------------------- | ---------------------------------------------------- |
| `pnpm test`           | Runs Jest unit tests for the backend scoring service |
| `pnpm run type-check` | `tsc --noEmit` across all packages                   |
| `pnpm run lint`       | ESLint (all packages)                                |
| `pnpm run format`     | ESLint --fix + Prettier                              |

---

## How scoring works

Each activity is scored **0–100 per day** using weighted weather signals, then averaged over 7 days:

| Activity                | Key signals                                                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Skiing**              | Snow depth (biggest factor), fresh snowfall, cold temperatures, manageable wind. Slush penalty when above-0 °C + rain. |
| **Surfing**             | Wave height 1.2–3.5 m ideal, swell period > 10 s, light wind. Score = 0 for landlocked cities.                         |
| **Outdoor Sightseeing** | Warm (15–25 °C), sunny, low rain and cloud, light wind.                                                                |
| **Indoor Sightseeing**  | Inversely correlated — rain, storms, and extreme temps boost the score. Always ≥ 30.                                   |

### Score labels

| Score | Label     |
| ----- | --------- |
| ≥ 75  | Excellent |
| ≥ 50  | Good      |
| ≥ 25  | Fair      |
| < 25  | Poor      |

---

## Project structure

```
CollinsonTechAssessment/
├── packages/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── graphql/
│   │   │   │   ├── typeDefs.ts      # GraphQL schema
│   │   │   │   └── resolvers.ts     # Query resolvers
│   │   │   ├── services/
│   │   │   │   ├── geocoding.service.ts
│   │   │   │   ├── weather.service.ts
│   │   │   │   └── scoring.service.ts   # Strategy pattern — 4 scorers
│   │   │   ├── types/
│   │   │   │   └── weather.types.ts
│   │   │   └── index.ts             # Apollo Server + Express entrypoint
│   │   └── __tests__/
│   │       └── scoring.service.test.ts  # 17 Jest unit tests
│   └── frontend/
│       └── src/
│           ├── components/
│           │   ├── CitySearch.tsx
│           │   ├── ActivityRankings.tsx
│           │   └── DailyForecastTable.tsx
│           ├── lib/
│           │   ├── apollo.tsx       # Apollo Client provider
│           │   └── queries.ts       # GraphQL query document
│           ├── types.ts
│           ├── App.tsx
│           └── main.tsx
└── packages/Scoring.md              # Scoring algorithm reference
```

---

## Trade-offs and design decisions

- **No auth on Open-Meteo** — both APIs are free and open. No API key management needed.
- **Marine API failure is non-fatal** — landlocked cities get `null` wave data; surfing score is 0 with an explanatory message.
- **Daily forecast (not hourly)** — 7-day daily forecast is ideal for activity planning ("Is Saturday good for skiing?"). Hourly would 24× the data and complexity for negligible UX gain. Daily goes back 7–16 days; hourly only 7 days.
- **Open-Meteo variable availability** — `cloud_cover` and `snowfall_sum` are available globally. `snow_depth` is regional (northern hemisphere, mountainous areas); tropical/subtropical regions return 0, which gracefully degrades skiing scores.
- **Strategy pattern for scorers** — adding a new activity (e.g. Cycling) requires only a new `ActivityScorer` object pushed into the `SCORERS` array.
- **Node ≥ 18 required** — using native `fetch` to avoid an extra dependency. Worth documenting for deployment environments.
- **Apollo Server with Express** — chosen over standalone to allow easy middleware extension (auth, rate limiting) in a real project.
