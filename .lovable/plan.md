
# Euro Yield Race — Plan

A premium, desktop-first macro-finance web app to visualize how European 10Y sovereign bond yields rank and re-rank from 2010 to today.

## Visual identity
- **Aesthetic**: light editorial — Paper & Ink (off-white `#f5f3ee`, ink `#0d0d0d`), restrained accents (deep teal/indigo for primary, muted red/green for semantic moves). High-trust, Bloomberg clarity meets FT polish.
- **Typography**: Instrument Serif for display headings & big numbers, Work Sans for UI/data — strong hierarchy, tabular numerals everywhere.
- **Motion**: smooth Framer-Motion-style row reordering using shared layout transitions, gentle number tweens, cinematic but controlled timeline playback.
- Dark mode toggle available, light is default.

## Layout (desktop-first, responsive)
- **Top bar**: title "Euro Yield Race" + subtitle, active date (large, serif), metric selector, benchmark selector, frequency (D/W/M), play/pause, speed, reset, methodology link, theme toggle.
- **Main center**: ranked country list (animated reorder).
- **Right sidebar**: live stats + historical events for current date.
- **Bottom**: full-width timeline 2010→today with event markers, draggable handle, presets.
- Mobile/tablet: sidebar collapses into a tab drawer; timeline stays pinned bottom.

## Country ranking panel
Each row shows (user-configurable via a settings popover):
- Rank number, flag, country name
- Current 10Y yield (large tabular)
- Spread vs benchmark (with +/− semantic color)
- Sparkline (last 90d, subtle)
- 1d / 1m / 1y change pills
- Volatility dot indicator
- Hover: subtle lift + accent rule; click opens detail drawer.
- Reordering: layout-animated swap when ranks change during playback.

## Benchmark & metrics
- Benchmarks: Germany (default), France, Italy, Spain, Euro-area average, or any country.
- Spreads recalc instantly across all rows + sidebar stats.
- Ranking metric switch: by yield or by spread.

## Right sidebar — live analytics
For the active date: average, median, max, min, average spread vs benchmark, dispersion (σ), ranking volatility (rolling rank churn), largest mover. Plus a curated **Historical events** feed filtered to the visible window.

## Bottom timeline
- Horizontal slider 2010 → today, draggable, keyboard-navigable.
- Event markers (Greek crisis, Draghi "whatever it takes" 2012, Bund negative 2016, COVID Mar 2020, ECB hiking 2022, France spread spike 2024, etc.).
- Play/pause with speed (0.5x / 1x / 2x / 4x), smooth daily interpolation.
- Quick presets: Euro Crisis, Draghi Era, COVID, Post-2022 Tightening, Full Sample.

## Country detail drawer
Opens on row click — large historical line chart (yield + benchmark overlay), spread-over-time chart, rank-evolution chart, summary stats, country-specific event annotations, clean export-ready layout.

## Methodology section
Refined expandable panel: what a 10Y yield is, what a spread is, why Bund is the benchmark, ranking choices, educational disclaimer.

## Data
- Initial version: realistic synthetic daily dataset 2010→today for **DE, FR, IT, ES, PT, GR, NL, BE, AT, IE, FI**, shaped to reproduce real macro inflection points (Greek crisis spike, 2012 Draghi compression, 2016 negative Bund, 2020 COVID shock, 2022 tightening, 2024 France widening). Stored as a typed JSON module.
- Clean data layer (`src/data/`) with a stable schema `{ date, country_code, country_name, yield_10y }` and selectors so it can be swapped for a CSV import or API later.
- All derived values (spreads, ranks, stats, sparklines) computed in-app via memoized selectors.

## Component architecture
- `pages/Index.tsx` — dashboard shell.
- `components/topbar/` — TopBar, DateDisplay, MetricSelect, BenchmarkSelect, FrequencySelect, PlaybackControls.
- `components/ranking/` — RankingList, CountryRow, Sparkline, ChangePill.
- `components/sidebar/` — StatsPanel, EventsFeed.
- `components/timeline/` — Timeline, EventMarker, PresetChips.
- `components/country/` — CountryDetailDrawer with charts.
- `components/methodology/` — MethodologySection.
- `lib/finance.ts` — spread/rank/stat calculators.
- `data/yields.ts`, `data/events.ts`, `data/countries.ts`.
- Charts via Recharts, smooth reorder via Framer Motion's `LayoutGroup`, state via Zustand (lightweight) + URL sync for shareable date.

## Deliverable (v1)
Fully designed, working dashboard with: top bar, animated ranked list, live stats sidebar, events feed, timeline with playback + presets + event markers, country detail drawer, metric & benchmark customization, methodology section, light/dark themes — all driven by realistic mock data and ready to swap to live data.
