# Euro Yield Compass

Web app to explore European sovereign 10-year bond yields: rankings, spreads versus benchmarks, charts, and historical context.

## Scripts

- `npm run dev` — local dev server (runs yield precompute first)
- `npm run build` — production build
- `npm run test` — Vitest
- `npm run validate:data` — optional Python checks on symbol mapping

## Data

Yield series are precomputed from the CSV via `scripts/precompute_yields.mjs` before dev/build.
