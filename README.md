# Euro Yield Compass

**An interactive computational research tool for European sovereign bond markets.**

Euro Yield Compass explores the evolution of 10-year sovereign bond yields, cross-country spreads and the relative ranking of borrowing costs across eleven euro-area economies. It combines financial data preprocessing, descriptive quantitative analysis and interactive visualization in a single application.

## Research motivation

The project is motivated by questions in monetary economics and international finance:

- How has the relative pricing of European sovereign debt changed over time?
- How did sovereign yield spreads evolve around the end of ECB net asset purchases in 2022?
- How persistent are cross-country yield rankings, and when do they change?
- Which episodes exhibit unusually large yield or spread movements?

The application provides tools for exploratory analysis of these questions rather than a causal estimate of monetary policy effects.

## Data and methodology

The analytical panel covers Germany, France, Italy, Spain, Portugal, Greece, the Netherlands, Belgium, Austria, Ireland and Finland. The input consists of historical 10-year sovereign yield observations sourced from Trading Economics.

The preprocessing pipeline maps vendor symbols to country codes, parses numeric observations, sorts dates and retains only dates with valid observations for all eleven countries. It generates a compact JSON dataset used by the application.

| Measure | Definition |
| --- | --- |
| Yield | Ten-year sovereign yield, expressed in percent |
| Spread | Difference from a selected benchmark yield, multiplied by 100 to obtain basis points |
| Yield rank | Descending ordering of yields within the country universe; rank 1 denotes the highest yield |
| Yield change | Difference between two yield observations, expressed in basis points |
| Realized volatility | Standard deviation of yield changes over 30 successive observation intervals |
| Standardized yield | Within-window z-score using the population standard deviation |

Benchmarks include individual sovereigns and an unweighted cross-country mean. Lower-frequency rank series use the last available observation within each calendar period. Extreme-movement analysis supports successive observations, weekly and monthly horizons; calendar gaps are tracked separately.

## Analytical capabilities

- Historical yield and spread comparisons with configurable benchmarks.
- Cross-country rank dynamics, including France's relative position within the full eleven-country panel.
- Exploratory analysis of French sovereign repricing since 2022 and the 2024 parliamentary dissolution episode.
- Identification and ranking of extreme yield and spread movements.
- Custom analysis with selectable countries, date windows, yield changes, standardized values and alternative visualization scales.
- Interactive charts and contextual historical event annotations.

## Repository structure

| Path | Purpose |
| --- | --- |
| `scripts/precompute_yields.mjs` | CSV ingestion, symbol mapping and balanced-panel construction |
| `scripts/validate_symbol_mapping.py` | Data symbol mapping checks |
| `scripts/validate_mapping_vs_te_pages.py` | Additional checks against provider pages |
| `src/data/yields.ts` | Indexed time-series access and date alignment |
| `src/lib/finance.ts` | Financial metrics and rankings |
| `src/lib/franceYieldRankSeries.ts` | Rank series and frequency aggregation |
| `src/lib/dayOverDayExtremes.ts` | Yield and spread movement calculations |
| `src/lib/customAnalysis.ts` | Configurable analytical transformations |
| `src/lib/*.test.ts` | Unit tests for selected analytical routines |
| `src/components/` | Interactive research interface and visualizations |

For readers interested primarily in the computational research methods, the preprocessing script and the analytical modules in `src/lib/` are the best starting points.

## Reproducing the application

Requirements: Node.js and npm; Python 3 for the optional validation scripts.

```bash
git clone https://github.com/Jo7594/euro-yield-compass.git
cd euro-yield-compass
npm ci
npm run dev
```

The development and production build commands automatically regenerate the precomputed dataset from the input CSV.

```bash
npm run precompute
npm run test
npm run build
npm run lint
npm run validate:data
```

The test suite includes checks for rank construction, extreme movements and custom analytical transformations. The application uses TypeScript, React, Vite, Recharts and Vitest, with Python used for supplementary data validation.

## Interpretation and limitations

- The balanced-panel restriction improves comparability but excludes dates with incomplete country coverage.
- Yield spreads reflect multiple factors, including credit, liquidity and term premia; they are not direct estimates of default probabilities.
- Historical event annotations and before/after comparisons are descriptive and do not establish causal effects.
- Some financial helper functions currently use zero as a fallback for unavailable observations. These routines should be reviewed before extending the analysis to incomplete panels.
- The application uses a historical data snapshot, not a live market feed.
- Financial data remain subject to the original provider's licensing terms. Public access to the code does not imply permission to redistribute or commercially reuse third-party data.

## Author

Jonathan Smidt-Asschalita — Economics Research, Sciences Po.

Independent computational project in sovereign debt markets, monetary economics and financial data analysis. Developed using AI-assisted software engineering workflows.
