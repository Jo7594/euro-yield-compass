import type { CountryCode } from "@/data/countries";
import { COUNTRIES } from "@/data/countries";
import type { Benchmark } from "@/lib/finance";
import { getBenchmarkYield } from "@/lib/finance";
import { DATES, getYield } from "@/data/yields";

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

export function movesForCountry(code: CountryCode, benchmark: Benchmark): DayOverDayRecord[] {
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
): Record<CountryCode, { yieldTop: DayOverDayRecord[]; spreadTop: DayOverDayRecord[] }> {
  const out = {} as Record<
    CountryCode,
    { yieldTop: DayOverDayRecord[]; spreadTop: DayOverDayRecord[] }
  >;
  for (const c of COUNTRIES) {
    const m = movesForCountry(c.code, benchmark);
    out[c.code] = {
      yieldTop: topByAbsYield(m, topK),
      spreadTop: topByAbsSpread(m, topK),
    };
  }
  return out;
}
