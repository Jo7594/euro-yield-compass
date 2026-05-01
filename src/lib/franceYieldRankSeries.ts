import { getISOWeek, getISOWeekYear } from "date-fns";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import { DATES, getYield } from "@/data/yields";

/** `universe` order is ignored for ranking; yields are compared across this set only. */
export function countryYieldRankInUniverse(
  date: string,
  countryCode: CountryCode,
  universe: readonly CountryCode[],
): number | null {
  if (!universe.length) return null;
  const rows: { code: CountryCode; y: number }[] = [];
  for (const code of universe) {
    const v = getYield(date, code);
    if (v == null) return null;
    rows.push({ code, y: v });
  }
  rows.sort((a, b) => b.y - a.y);
  const idx = rows.findIndex((r) => r.code === countryCode);
  return idx >= 0 ? idx + 1 : null;
}

/** Same ordering as `rankCountriesByYieldAtDate`: highest 10Y yield = rank 1, lowest = rank N (full panel). */
export function franceYieldRankAtDate(date: string): number | null {
  return countryYieldRankInUniverse(
    date,
    "FR",
    COUNTRIES.map((c) => c.code),
  );
}

/** Stable panel order (definition order in `COUNTRIES`). */
export function orderedUniverse(selected: ReadonlySet<CountryCode>): CountryCode[] {
  const sel = selected;
  return COUNTRIES.map((c) => c.code).filter((code) => sel.has(code));
}

export const FRANCE_RANK_PANEL_SIZE = COUNTRIES.length;

export type FranceRankCadence = "daily" | "weekly" | "monthly" | "quarterly" | "semester";

function utcNoon(isoYmd: string): Date {
  return new Date(`${isoYmd.slice(0, 10)}T12:00:00Z`);
}

function bucketKey(isoYmd: string, cadence: FranceRankCadence): string {
  const d = utcNoon(isoYmd);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  if (cadence === "weekly") {
    return `${getISOWeekYear(d)}-W${String(getISOWeek(d)).padStart(2, "0")}`;
  }
  if (cadence === "monthly") return `${y}-${String(m).padStart(2, "0")}`;
  if (cadence === "quarterly") {
    const q = Math.floor((m - 1) / 3) + 1;
    return `${y}-Q${q}`;
  }
  if (cadence === "semester") {
    const s = m <= 6 ? 1 : 2;
    return `${y}-S${s}`;
  }
  return isoYmd.slice(0, 10);
}

/** Last trading date in each calendar / ISO bucket (preserves chronological order). */
export function datesForCadence(cadence: FranceRankCadence): readonly string[] {
  if (cadence === "daily") return DATES;
  const lastByBucket = new Map<string, string>();
  for (const d of DATES) {
    lastByBucket.set(bucketKey(d, cadence), d);
  }
  return [...lastByBucket.values()].sort((a, b) => a.localeCompare(b));
}

export type FranceRankRow = { date: string; rank: number };

export function buildFranceRankSeries(cadence: FranceRankCadence): FranceRankRow[] {
  const ds = datesForCadence(cadence);
  const out: FranceRankRow[] = [];
  for (const date of ds) {
    const r = franceYieldRankAtDate(date);
    if (r != null) out.push({ date, rank: r });
  }
  return out;
}

type PlotRankKey = `plotRank_${CountryCode}`;
export type MultiCountryRankChartRow = { date: string } & Partial<Record<PlotRankKey, number>>;

export function plotRankDataKey(code: CountryCode): PlotRankKey {
  return `plotRank_${code}`;
}

const FULL_PANEL_CODES: readonly CountryCode[] = COUNTRIES.map((c) => c.code);

/**
 * One row per cadence date. Ranks are always vs the full 11-country panel; `visibleCountryCodes`
 * only decides which `plotRank_{CODE}` keys are filled (for chart lines).
 * Plot value = N + 1 − rank (N = 11): bottom = lowest yield in full panel, top = highest.
 */
export function buildMultiCountryRankChartData(
  cadence: FranceRankCadence,
  visibleCountryCodes: readonly CountryCode[],
): MultiCountryRankChartRow[] {
  if (!visibleCountryCodes.length) return [];
  const n = FRANCE_RANK_PANEL_SIZE;
  const ds = datesForCadence(cadence);
  const out: MultiCountryRankChartRow[] = [];
  for (const date of ds) {
    const row = { date } as MultiCountryRankChartRow;
    let ok = true;
    for (const code of visibleCountryCodes) {
      const r = countryYieldRankInUniverse(date, code, FULL_PANEL_CODES);
      if (r == null) {
        ok = false;
        break;
      }
      row[plotRankDataKey(code)] = n + 1 - r;
    }
    if (ok) out.push(row);
  }
  return out;
}
