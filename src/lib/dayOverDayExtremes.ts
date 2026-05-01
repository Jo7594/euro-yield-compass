import { subMonths } from "date-fns";
import type { CountryCode } from "@/data/countries";
import { COUNTRIES } from "@/data/countries";
import type { Benchmark } from "@/lib/finance";
import { getBenchmarkYield } from "@/lib/finance";
import { DATES, getYield, nearestDate } from "@/data/yields";

/** Calendar days between two ISO dates (UTC midnight), inclusive of the gap after prev. */
export function calendarGapDays(prevIso: string, curIso: string): number {
  const t0 = Date.parse(`${prevIso}T00:00:00Z`);
  const t1 = Date.parse(`${curIso}T00:00:00Z`);
  return Math.round((t1 - t0) / 86_400_000);
}

export interface DayOverDayRecord {
  prevDate: string;
  date: string;
  calendarGapDays: number;
  yieldDeltaBps: number;
  spreadDeltaBps: number;
}

/** Calendar shift in days (UTC), then last daily print in the series on or before that calendar day. */
export function shiftCalendarDaysNearest(iso: string, deltaDays: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + deltaDays);
  return nearestDate(d.toISOString().slice(0, 10));
}

/** Same calendar day one month earlier (UTC month arithmetic), then nearest print on or before. */
export function shiftMonthBackNearest(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  return nearestDate(subMonths(d, 1).toISOString().slice(0, 10));
}

export type MoveHorizon = "session" | "week" | "month";

export function movesForCountry(code: CountryCode, benchmark: Benchmark): DayOverDayRecord[] {
  return movesForCountryHorizon(code, benchmark, "session");
}

export function movesForCountryHorizon(
  code: CountryCode,
  benchmark: Benchmark,
  horizon: MoveHorizon,
): DayOverDayRecord[] {
  if (horizon === "session") {
    const out: DayOverDayRecord[] = [];
    for (let i = 1; i < DATES.length; i++) {
      const prevDate = DATES[i - 1];
      const date = DATES[i];
      const yPrev = getYield(prevDate, code);
      const yCur = getYield(date, code);
      if (yPrev == null || yCur == null) continue;
      const bPrev = getBenchmarkYield(prevDate, benchmark);
      const bCur = getBenchmarkYield(date, benchmark);
      if (bPrev == null || bCur == null) continue;
      const spreadPrev = (yPrev - bPrev) * 100;
      const spreadCur = (yCur - bCur) * 100;
      out.push({
        prevDate,
        date,
        calendarGapDays: calendarGapDays(prevDate, date),
        yieldDeltaBps: (yCur - yPrev) * 100,
        spreadDeltaBps: spreadCur - spreadPrev,
      });
    }
    return out;
  }

  const out: DayOverDayRecord[] = [];
  for (const date of DATES) {
    const prevDate = horizon === "week" ? shiftCalendarDaysNearest(date, -7) : shiftMonthBackNearest(date);
    if (prevDate >= date) continue;
    const yPrev = getYield(prevDate, code);
    const yCur = getYield(date, code);
    if (yPrev == null || yCur == null) continue;
    const bPrev = getBenchmarkYield(prevDate, benchmark);
    const bCur = getBenchmarkYield(date, benchmark);
    if (bPrev == null || bCur == null) continue;
    const spreadPrev = (yPrev - bPrev) * 100;
    const spreadCur = (yCur - bCur) * 100;
    out.push({
      prevDate,
      date,
      calendarGapDays: calendarGapDays(prevDate, date),
      yieldDeltaBps: (yCur - yPrev) * 100,
      spreadDeltaBps: spreadCur - spreadPrev,
    });
  }
  return out;
}

export function topByAbsYield(records: DayOverDayRecord[], k: number): DayOverDayRecord[] {
  return [...records]
    .sort((a, b) => Math.abs(b.yieldDeltaBps) - Math.abs(a.yieldDeltaBps))
    .slice(0, k);
}

export function topByAbsSpread(records: DayOverDayRecord[], k: number): DayOverDayRecord[] {
  return [...records]
    .sort((a, b) => Math.abs(b.spreadDeltaBps) - Math.abs(a.spreadDeltaBps))
    .slice(0, k);
}

export function rankedDayMovesByCountry(
  benchmark: Benchmark,
  topK: number,
  horizon: MoveHorizon = "session",
): Record<CountryCode, { yieldTop: DayOverDayRecord[]; spreadTop: DayOverDayRecord[] }> {
  const out = {} as Record<
    CountryCode,
    { yieldTop: DayOverDayRecord[]; spreadTop: DayOverDayRecord[] }
  >;
  for (const c of COUNTRIES) {
    const m = movesForCountryHorizon(c.code, benchmark, horizon);
    out[c.code] = {
      yieldTop: topByAbsYield(m, topK),
      spreadTop: topByAbsSpread(m, topK),
    };
  }
  return out;
}

export type CoMovementScope = "global" | "regional" | "local";

export interface MoveCoMovement {
  scope: CoMovementScope;
  /** Other sovereigns that meaningfully co-moved (sorted); empty unless scope is regional */
  regionalPeers: CountryCode[];
}

export interface CoMovementOptions {
  /** Minimum |Δ| (bp) for a peer to count as co-moving, after direction match */
  similarMinBp: number;
  /** Peer |Δ| must be ≥ this fraction of |focal| (and ≥ similarMinBp) */
  similarFracOfFocal: number;
  /** Share of *other* countries that must co-move to call the session “global” */
  globalMinShareOthers: number;
}

export const DEFAULT_CO_MOVEMENT_OPTS: CoMovementOptions = {
  similarMinBp: 1.2,
  similarFracOfFocal: 0.22,
  globalMinShareOthers: 0.78,
};

/** Yield change (bps) for each sovereign between two prints, when both levels exist. */
export function yieldDeltasBpsAt(prevDate: string, date: string): Partial<Record<CountryCode, number>> {
  const out: Partial<Record<CountryCode, number>> = {};
  for (const c of COUNTRIES) {
    const yPrev = getYield(prevDate, c.code);
    const yCur = getYield(date, c.code);
    if (yPrev == null || yCur == null) continue;
    out[c.code] = (yCur - yPrev) * 100;
  }
  return out;
}

/** Spread change (bps vs benchmark) for each sovereign between two prints. */
export function spreadDeltasBpsAt(
  prevDate: string,
  date: string,
  benchmark: Benchmark,
): Partial<Record<CountryCode, number>> {
  const out: Partial<Record<CountryCode, number>> = {};
  const bPrev = getBenchmarkYield(prevDate, benchmark);
  const bCur = getBenchmarkYield(date, benchmark);
  if (bPrev == null || bCur == null) return out;
  for (const c of COUNTRIES) {
    const yPrev = getYield(prevDate, c.code);
    const yCur = getYield(date, c.code);
    if (yPrev == null || yCur == null) continue;
    const spreadPrev = (yPrev - bPrev) * 100;
    const spreadCur = (yCur - bCur) * 100;
    out[c.code] = spreadCur - spreadPrev;
  }
  return out;
}

/**
 * Classify how “shared” a move is across the panel on the same two prints.
 * Peers must match the focal sign and show material size (min bp + fraction of |focal|).
 */
export function classifyCoMovement(
  focalCode: CountryCode,
  focalDelta: number,
  deltas: Partial<Record<CountryCode, number>>,
  opts: CoMovementOptions = DEFAULT_CO_MOVEMENT_OPTS,
): MoveCoMovement {
  const absF = Math.abs(focalDelta);
  if (absF < opts.similarMinBp * 0.45) {
    return { scope: "local", regionalPeers: [] };
  }
  const signF = Math.sign(focalDelta);
  if (signF === 0) {
    return { scope: "local", regionalPeers: [] };
  }
  const threshold = Math.max(opts.similarMinBp, opts.similarFracOfFocal * absF);

  const withData = COUNTRIES.map((c) => c.code).filter((code) => deltas[code] != null);
  if (!withData.includes(focalCode)) {
    return { scope: "local", regionalPeers: [] };
  }

  const others = withData.filter((c) => c !== focalCode);
  const nOthers = others.length;
  if (nOthers === 0) {
    return { scope: "local", regionalPeers: [] };
  }

  const isSimilar = (d: number) => Math.sign(d) === signF && Math.abs(d) >= threshold;
  const similarOthers = others.filter((code) => isSimilar(deltas[code]!));

  const needGlobal = Math.max(1, Math.ceil(opts.globalMinShareOthers * nOthers));
  if (similarOthers.length >= needGlobal) {
    return { scope: "global", regionalPeers: [] };
  }
  if (similarOthers.length >= 1) {
    return { scope: "regional", regionalPeers: [...similarOthers].sort() };
  }
  return { scope: "local", regionalPeers: [] };
}

export function transitionCacheKey(prevDate: string, date: string): string {
  return `${prevDate}\t${date}`;
}
