import type { CountryCode } from "@/data/countries";
import { COUNTRIES } from "@/data/countries";
import precomputed from "@/data/te_10y_precomputed.json";

export interface YieldRow {
  date: string;
  country_code: CountryCode;
  country_name: string;
  yield_10y: number;
}

interface PrecomputedDataset {
  dates: string[];
  yieldsByCountry: Record<CountryCode, number[]>;
}

const DATA = precomputed as PrecomputedDataset;

const COUNTRY_NAME_BY_CODE: Record<CountryCode, string> = COUNTRIES.reduce(
  (acc, c) => ({ ...acc, [c.code]: c.name }),
  {} as Record<CountryCode, string>,
);

export const DATES: string[] = DATA.dates;

export const BY_DATE: Map<string, Map<CountryCode, number>> = (() => {
  const m = new Map<string, Map<CountryCode, number>>();
  for (let i = 0; i < DATA.dates.length; i++) {
    const date = DATA.dates[i];
    const inner = new Map<CountryCode, number>();
    for (const c of COUNTRIES) {
      const v = DATA.yieldsByCountry[c.code]?.[i];
      if (typeof v === "number") inner.set(c.code, v);
    }
    m.set(date, inner);
  }
  return m;
})();

export const BY_COUNTRY: Record<CountryCode, YieldRow[]> = (() => {
  const out = {} as Record<CountryCode, YieldRow[]>;
  for (const c of COUNTRIES) {
    const series = DATA.yieldsByCountry[c.code] ?? [];
    out[c.code] = series.map((value, i) => ({
      date: DATA.dates[i],
      country_code: c.code,
      country_name: COUNTRY_NAME_BY_CODE[c.code],
      yield_10y: value,
    }));
  }
  return out;
})();

export function getYield(date: string, code: CountryCode): number | undefined {
  return BY_DATE.get(date)?.get(code);
}

export function nearestDate(target: string): string {
  if (BY_DATE.has(target)) return target;
  let lo = 0;
  let hi = DATES.length - 1;
  let best = DATES[0];
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (DATES[mid] <= target) {
      best = DATES[mid];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

export const FIRST_DATE = DATES[0];
export const LAST_DATE = DATES[DATES.length - 1];

export type MultiCountryRow = { date: string } & Partial<Record<CountryCode, number>>;

let DAILY_SERIES_CACHE: MultiCountryRow[] | null = null;

export function buildMultiCountryDailySeries(): MultiCountryRow[] {
  if (DAILY_SERIES_CACHE) return DAILY_SERIES_CACHE;

  const rows: MultiCountryRow[] = new Array(DATES.length);
  for (let i = 0; i < DATES.length; i++) {
    const row: MultiCountryRow = { date: DATES[i] };
    for (const c of COUNTRIES) {
      const v = DATA.yieldsByCountry[c.code]?.[i];
      if (typeof v === "number") row[c.code] = v;
    }
    rows[i] = row;
  }
  DAILY_SERIES_CACHE = rows;
  return rows;
}
