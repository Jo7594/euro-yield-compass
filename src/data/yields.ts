import type { CountryCode } from "@/data/countries";
import { COUNTRIES } from "@/data/countries";

/**
 * Synthetic but realistic-shape daily 10Y yields for European sovereigns,
 * 2010-01-01 → today. Captures key macro inflection points so the app
 * tells a real story even before live data is wired in.
 *
 * Schema: { date: 'YYYY-MM-DD', country_code, country_name, yield_10y }
 */

export interface YieldRow {
  date: string;
  country_code: CountryCode;
  country_name: string;
  yield_10y: number; // percent
}

// ---- Deterministic PRNG so the dataset is stable across reloads ----
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Anchor points (date, yield in %) for each country at major macro moments.
// These define the skeleton; we interpolate + add noise between them.
const ANCHORS: Record<CountryCode, Array<[string, number]>> = {
  DE: [
    ["2010-01-01", 3.40], ["2011-04-01", 3.50], ["2012-07-26", 1.40],
    ["2014-01-01", 1.95], ["2015-04-15", 0.10], ["2016-07-01", -0.20],
    ["2018-01-01", 0.55], ["2019-08-15", -0.70], ["2020-03-18", -0.45],
    ["2021-01-01", -0.55], ["2022-01-01", -0.10], ["2022-12-31", 2.55],
    ["2023-10-01", 2.95], ["2024-06-09", 2.60], ["2024-12-31", 2.35],
  ],
  FR: [
    ["2010-01-01", 3.65], ["2011-11-01", 3.45], ["2012-07-26", 2.05],
    ["2014-01-01", 2.55], ["2015-04-15", 0.40], ["2016-07-01", 0.10],
    ["2018-01-01", 0.85], ["2019-08-15", -0.40], ["2020-03-18", -0.10],
    ["2021-01-01", -0.30], ["2022-01-01", 0.25], ["2022-12-31", 3.10],
    ["2023-10-01", 3.45], ["2024-06-09", 3.25], ["2024-06-30", 3.30],
    ["2024-12-31", 3.05],
  ],
  IT: [
    ["2010-01-01", 4.10], ["2011-11-09", 7.25], ["2012-07-26", 6.10],
    ["2014-01-01", 3.85], ["2015-04-15", 1.30], ["2016-07-01", 1.20],
    ["2018-05-29", 3.15], ["2019-08-15", 1.40], ["2020-03-18", 2.40],
    ["2021-01-01", 0.55], ["2022-01-01", 1.20], ["2022-12-31", 4.65],
    ["2023-10-01", 4.95], ["2024-06-09", 4.10], ["2024-12-31", 3.55],
  ],
  ES: [
    ["2010-01-01", 3.95], ["2011-11-01", 6.30], ["2012-07-26", 6.85],
    ["2014-01-01", 3.85], ["2015-04-15", 1.40], ["2016-07-01", 1.15],
    ["2018-01-01", 1.55], ["2019-08-15", 0.10], ["2020-03-18", 0.85],
    ["2021-01-01", 0.05], ["2022-01-01", 0.55], ["2022-12-31", 3.65],
    ["2023-10-01", 4.05], ["2024-06-09", 3.40], ["2024-12-31", 3.05],
  ],
  PT: [
    ["2010-01-01", 4.20], ["2011-04-06", 8.40], ["2012-01-30", 14.10],
    ["2013-01-01", 6.40], ["2014-01-01", 5.10], ["2015-04-15", 1.85],
    ["2016-07-01", 3.05], ["2018-01-01", 1.85], ["2019-08-15", 0.10],
    ["2020-03-18", 1.10], ["2021-01-01", 0.05], ["2022-01-01", 0.50],
    ["2022-12-31", 3.55], ["2023-10-01", 3.85], ["2024-06-09", 3.25],
    ["2024-12-31", 2.85],
  ],
  GR: [
    ["2010-01-01", 5.85], ["2010-12-01", 11.80], ["2011-09-01", 19.50],
    ["2012-03-09", 36.50], ["2012-12-01", 12.40], ["2014-01-01", 8.60],
    ["2015-07-05", 16.40], ["2016-07-01", 7.85], ["2018-01-01", 3.85],
    ["2019-08-15", 2.05], ["2020-03-18", 3.15], ["2021-01-01", 0.65],
    ["2022-01-01", 1.40], ["2022-12-31", 4.55], ["2023-10-01", 4.55],
    ["2024-06-09", 3.55], ["2024-12-31", 3.15],
  ],
  NL: [
    ["2010-01-01", 3.55], ["2012-07-26", 1.85], ["2014-01-01", 2.20],
    ["2015-04-15", 0.30], ["2016-07-01", -0.05], ["2018-01-01", 0.70],
    ["2019-08-15", -0.55], ["2020-03-18", -0.25], ["2021-01-01", -0.45],
    ["2022-01-01", 0.05], ["2022-12-31", 2.85], ["2023-10-01", 3.20],
    ["2024-06-09", 2.85], ["2024-12-31", 2.55],
  ],
  BE: [
    ["2010-01-01", 3.65], ["2011-11-01", 4.85], ["2012-07-26", 2.40],
    ["2014-01-01", 2.55], ["2015-04-15", 0.45], ["2016-07-01", 0.20],
    ["2018-01-01", 0.85], ["2019-08-15", -0.30], ["2020-03-18", 0.05],
    ["2021-01-01", -0.25], ["2022-01-01", 0.25], ["2022-12-31", 3.20],
    ["2023-10-01", 3.45], ["2024-06-09", 3.10], ["2024-12-31", 2.85],
  ],
  AT: [
    ["2010-01-01", 3.65], ["2012-07-26", 2.10], ["2014-01-01", 2.40],
    ["2015-04-15", 0.35], ["2016-07-01", 0.15], ["2018-01-01", 0.75],
    ["2019-08-15", -0.40], ["2020-03-18", -0.05], ["2021-01-01", -0.30],
    ["2022-01-01", 0.20], ["2022-12-31", 3.05], ["2023-10-01", 3.30],
    ["2024-06-09", 2.95], ["2024-12-31", 2.70],
  ],
  IE: [
    ["2010-01-01", 4.85], ["2011-07-01", 14.10], ["2012-07-26", 6.10],
    ["2014-01-01", 3.40], ["2015-04-15", 0.85], ["2016-07-01", 0.55],
    ["2018-01-01", 0.95], ["2019-08-15", -0.05], ["2020-03-18", 0.40],
    ["2021-01-01", -0.30], ["2022-01-01", 0.20], ["2022-12-31", 3.10],
    ["2023-10-01", 3.30], ["2024-06-09", 2.95], ["2024-12-31", 2.65],
  ],
  FI: [
    ["2010-01-01", 3.55], ["2012-07-26", 1.85], ["2014-01-01", 2.20],
    ["2015-04-15", 0.35], ["2016-07-01", 0.05], ["2018-01-01", 0.70],
    ["2019-08-15", -0.50], ["2020-03-18", -0.20], ["2021-01-01", -0.40],
    ["2022-01-01", 0.10], ["2022-12-31", 2.95], ["2023-10-01", 3.25],
    ["2024-06-09", 2.95], ["2024-12-31", 2.65],
  ],
};

const START = new Date("2010-01-01T00:00:00Z");
const TODAY = new Date();
TODAY.setUTCHours(0, 0, 0, 0);

const MS_PER_DAY = 86400000;

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function buildSeriesForCountry(code: CountryCode): YieldRow[] {
  const country = COUNTRIES.find((c) => c.code === code)!;
  const anchors = ANCHORS[code]
    .map(([d, y]) => [new Date(d + "T00:00:00Z").getTime(), y] as [number, number])
    .sort((a, b) => a[0] - b[0]);

  const rng = mulberry32(
    code.split("").reduce((s, ch) => s * 31 + ch.charCodeAt(0), 7),
  );

  const rows: YieldRow[] = [];
  const totalDays = Math.floor((TODAY.getTime() - START.getTime()) / MS_PER_DAY);

  let aiIdx = 0;
  let trend = 0; // small AR(1) noise
  for (let i = 0; i <= totalDays; i++) {
    const t = START.getTime() + i * MS_PER_DAY;
    while (aiIdx < anchors.length - 2 && t >= anchors[aiIdx + 1][0]) aiIdx++;
    const [t0, y0] = anchors[aiIdx];
    const [t1, y1] = anchors[Math.min(aiIdx + 1, anchors.length - 1)];
    const span = Math.max(1, t1 - t0);
    const f = Math.min(1, Math.max(0, (t - t0) / span));
    // smoothstep for organic interpolation
    const s = f * f * (3 - 2 * f);
    const base = y0 + (y1 - y0) * s;

    // small daily noise + persistence
    const shock = (rng() - 0.5) * 0.10;
    trend = trend * 0.85 + shock;
    const yieldVal = +(base + trend).toFixed(3);

    const date = new Date(t);
    // skip weekends to mimic trading days
    const dow = date.getUTCDay();
    if (dow === 0 || dow === 6) continue;

    rows.push({
      date: dayKey(date),
      country_code: code,
      country_name: country.name,
      yield_10y: yieldVal,
    });
  }
  return rows;
}

// Build full dataset once at module load.
const ALL_ROWS: YieldRow[] = COUNTRIES.flatMap((c) => buildSeriesForCountry(c.code));

// Index by date and by (date, country) for fast lookup.
export const DATES: string[] = Array.from(new Set(ALL_ROWS.map((r) => r.date))).sort();

export const BY_DATE: Map<string, Map<CountryCode, number>> = (() => {
  const m = new Map<string, Map<CountryCode, number>>();
  for (const r of ALL_ROWS) {
    if (!m.has(r.date)) m.set(r.date, new Map());
    m.get(r.date)!.set(r.country_code, r.yield_10y);
  }
  return m;
})();

export const BY_COUNTRY: Record<CountryCode, YieldRow[]> = (() => {
  const out = {} as Record<CountryCode, YieldRow[]>;
  for (const c of COUNTRIES) out[c.code] = [];
  for (const r of ALL_ROWS) out[r.country_code].push(r);
  return out;
})();

export function getYield(date: string, code: CountryCode): number | undefined {
  return BY_DATE.get(date)?.get(code);
}

/** Return the closest available trading date <= target. */
export function nearestDate(target: string): string {
  if (BY_DATE.has(target)) return target;
  // binary search
  let lo = 0, hi = DATES.length - 1, best = DATES[0];
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (DATES[mid] <= target) { best = DATES[mid]; lo = mid + 1; }
    else hi = mid - 1;
  }
  return best;
}

export const FIRST_DATE = DATES[0];
export const LAST_DATE = DATES[DATES.length - 1];
