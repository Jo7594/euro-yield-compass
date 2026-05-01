import { BY_DATE, DATES, FIRST_DATE, LAST_DATE } from "@/data/yields";
import { COUNTRIES, type CountryCode } from "@/data/countries";

export interface April15LeagueRow {
  code: CountryCode;
  rank: number;
  rankPrev: number | null;
  yieldPct: number;
  spreadBp: number;
  spreadPrevBp: number | null;
}

export interface April15Season {
  year: number;
  asOfDate: string;
  rows: April15LeagueRow[];
}

/** Latest trading date in the dataset on or before `targetIso` (YYYY-MM-DD), or null if none. */
export function lastTradingOnOrBefore(targetIso: string): string | null {
  if (!DATES.length) return null;
  let lo = 0;
  let hi = DATES.length - 1;
  let best: string | null = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (DATES[mid] <= targetIso) {
      best = DATES[mid];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

function snapshotForYear(year: number): { date: string; yields: Map<CountryCode, number> } | null {
  const anchor = lastTradingOnOrBefore(`${year}-04-15`);
  if (!anchor) return null;
  const row = BY_DATE.get(anchor);
  if (!row) return null;
  const yields = new Map<CountryCode, number>();
  for (const c of COUNTRIES) {
    const v = row.get(c.code);
    if (typeof v !== "number" || !Number.isFinite(v)) return null;
    yields.set(c.code, v);
  }
  const de = yields.get("DE");
  if (de == null) return null;
  return { date: anchor, yields };
}

function rankRowsForSnapshot(yields: Map<CountryCode, number>): {
  code: CountryCode;
  yieldPct: number;
  spreadBp: number;
  rank: number;
}[] {
  const de = yields.get("DE")!;
  const rows = COUNTRIES.map((c) => {
    const yld = yields.get(c.code)!;
    return {
      code: c.code,
      yieldPct: yld,
      spreadBp: Math.round((yld - de) * 100),
    };
  });
  rows.sort((a, b) => b.yieldPct - a.yieldPct);
  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

export function buildApril15Seasons(): April15Season[] {
  const yStart = parseInt(FIRST_DATE.slice(0, 4), 10);
  const yEnd = parseInt(LAST_DATE.slice(0, 4), 10);
  const seasons: April15Season[] = [];

  for (let y = yStart; y <= yEnd; y++) {
    const cur = snapshotForYear(y);
    if (!cur) continue;
    const ranked = rankRowsForSnapshot(cur.yields);
    const prevSnap = snapshotForYear(y - 1);
    const prevRanked = prevSnap ? rankRowsForSnapshot(prevSnap.yields) : null;
    const prevByCode =
      prevRanked &&
      new Map(
        prevRanked.map((r) => [
          r.code,
          { rank: r.rank, spreadBp: r.spreadBp },
        ]),
      );

    const rows: April15LeagueRow[] = ranked.map((r) => {
      const p = prevByCode?.get(r.code);
      return {
        code: r.code,
        rank: r.rank,
        rankPrev: p?.rank ?? null,
        yieldPct: r.yieldPct,
        spreadBp: r.spreadBp,
        spreadPrevBp: p != null ? p.spreadBp : null,
      };
    });

    seasons.push({ year: y, asOfDate: cur.date, rows });
  }

  return seasons;
}
