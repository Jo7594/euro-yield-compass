import type { CountryCode } from "@/data/countries";
import { COUNTRIES } from "@/data/countries";
import { BY_COUNTRY, BY_DATE, DATES, getYield, nearestDate } from "@/data/yields";

export type Benchmark = CountryCode | "AVG";

export interface RankedRow {
  code: CountryCode;
  name: string;
  yield: number;
  spread: number; // bps vs benchmark
  rank: number;
  change1d: number; // bps
  change1m: number;
  change1y: number;
  vol30: number; // 30d realized vol of daily yield changes (bps)
  spark: { date: string; y: number }[]; // last N points
}

export function getBenchmarkYield(date: string, benchmark: Benchmark): number | undefined {
  if (benchmark === "AVG") {
    const m = BY_DATE.get(date);
    if (!m) return undefined;
    const vals = Array.from(m.values());
    if (!vals.length) return undefined;
    return vals.reduce((a, b) => a + b, 0) / vals.length;
  }
  return getYield(date, benchmark);
}

function shiftDate(date: string, days: number): string {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return nearestDate(d.toISOString().slice(0, 10));
}

function changeBps(date: string, code: CountryCode, days: number): number {
  const cur = getYield(date, code);
  const prev = getYield(shiftDate(date, days), code);
  if (cur == null || prev == null) return 0;
  return (cur - prev) * 100; // % → bps
}

function vol30(date: string, code: CountryCode): number {
  const series = BY_COUNTRY[code];
  // find idx of date
  let idx = -1;
  // linear scan from end is OK; series is small enough
  for (let i = series.length - 1; i >= 0; i--) {
    if (series[i].date <= date) { idx = i; break; }
  }
  if (idx < 30) return 0;
  const window = series.slice(idx - 30, idx + 1);
  const diffs: number[] = [];
  for (let i = 1; i < window.length; i++) {
    diffs.push((window[i].yield_10y - window[i - 1].yield_10y) * 100);
  }
  const mean = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  const variance = diffs.reduce((a, b) => a + (b - mean) ** 2, 0) / diffs.length;
  return Math.sqrt(variance);
}

function sparkline(date: string, code: CountryCode, n = 90): { date: string; y: number }[] {
  const series = BY_COUNTRY[code];
  let idx = -1;
  for (let i = series.length - 1; i >= 0; i--) {
    if (series[i].date <= date) { idx = i; break; }
  }
  if (idx < 0) return [];
  const start = Math.max(0, idx - n);
  return series.slice(start, idx + 1).map((r) => ({ date: r.date, y: r.yield_10y }));
}

export interface YieldOnlyRank {
  rank: number;
  code: CountryCode;
  name: string;
  flag: string;
  yield: number;
}

/** Sovereigns ordered by 10Y yield (highest first) on the given trading date. */
export function rankCountriesByYieldAtDate(date: string): YieldOnlyRank[] {
  const rows = COUNTRIES.map((c) => ({
    code: c.code,
    name: c.name,
    flag: c.flag,
    yield: getYield(date, c.code) ?? 0,
  }));
  rows.sort((a, b) => b.yield - a.yield);
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

export function buildRanking(date: string, benchmark: Benchmark): RankedRow[] {
  const benchY = getBenchmarkYield(date, benchmark);
  const rows: RankedRow[] = COUNTRIES.map((c) => {
    const y = getYield(date, c.code) ?? 0;
    return {
      code: c.code,
      name: c.name,
      yield: y,
      spread: benchY != null ? (y - benchY) * 100 : 0,
      rank: 0,
      change1d: changeBps(date, c.code, -1),
      change1m: changeBps(date, c.code, -30),
      change1y: changeBps(date, c.code, -365),
      vol30: vol30(date, c.code),
      spark: sparkline(date, c.code, 90),
    };
  });
  rows.sort((a, b) => b.yield - a.yield);
  rows.forEach((r, i) => (r.rank = i + 1));
  return rows;
}

export interface MarketStats {
  avg: number;
  median: number;
  max: number;
  min: number;
  avgSpread: number;
  stdev: number;
  largestMover: { code: CountryCode; name: string; bps: number } | null;
}

export function computeStats(rows: RankedRow[]): MarketStats {
  const yields = rows.map((r) => r.yield).filter((y) => isFinite(y));
  const sorted = [...yields].sort((a, b) => a - b);
  const avg = yields.reduce((a, b) => a + b, 0) / (yields.length || 1);
  const median = sorted.length
    ? sorted.length % 2 === 0
      ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
      : sorted[(sorted.length - 1) / 2]
    : 0;
  const max = sorted[sorted.length - 1] ?? 0;
  const min = sorted[0] ?? 0;
  const variance = yields.reduce((a, b) => a + (b - avg) ** 2, 0) / (yields.length || 1);
  const stdev = Math.sqrt(variance);
  const avgSpread = rows.reduce((a, b) => a + b.spread, 0) / (rows.length || 1);
  let mover: MarketStats["largestMover"] = null;
  for (const r of rows) {
    if (!mover || Math.abs(r.change1d) > Math.abs(mover.bps)) {
      mover = { code: r.code, name: r.name, bps: r.change1d };
    }
  }
  return { avg, median, max, min, avgSpread, stdev, largestMover: mover };
}

export function formatPct(v: number, digits = 2): string {
  if (!isFinite(v)) return "—";
  return `${v.toFixed(digits)}%`;
}

export function formatBps(v: number, withSign = true): string {
  if (!isFinite(v)) return "—";
  const sign = withSign && v > 0 ? "+" : "";
  return `${sign}${v.toFixed(0)} bp`;
}

export { DATES, nearestDate };
