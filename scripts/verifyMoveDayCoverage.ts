/**
 * Ensures every session-end date in Nice figures top‑K tables is covered by moveDayContext ranges or EVENTS.
 * Run: npx tsx scripts/verifyMoveDayCoverage.ts
 */
import { COUNTRIES } from "../src/data/countries";
import type { CountryCode } from "../src/data/countries";
import { EVENTS } from "../src/data/events";
import { nearestDate } from "../src/data/yields";
import raw from "../src/data/moveDayContext.json";
import { rankedDayMovesByCountry } from "../src/lib/dayOverDayExtremes";

type RangeRow = { start: string; end: string };

const TOP_K = 20;
const bench = "DE" as const;

function collectDates(): Set<string> {
  const out = new Set<string>();
  const ranked = rankedDayMovesByCountry(bench, TOP_K, "session");
  for (const c of COUNTRIES) {
    const { yieldTop, spreadTop } = ranked[c.code as CountryCode];
    for (const r of yieldTop) out.add(r.date);
    for (const r of spreadTop) out.add(r.date);
  }
  return out;
}

function coveredByEvent(iso: string): boolean {
  return EVENTS.some((e) => nearestDate(e.date) === iso);
}

function coveredByRange(iso: string, ranges: RangeRow[]): boolean {
  return ranges.some((r) => r.start <= iso && iso <= r.end);
}

const dates = [...collectDates()].sort();
const ranges = (raw as { ranges: RangeRow[] }).ranges;
const missing: string[] = [];

for (const d of dates) {
  if (coveredByEvent(d)) continue;
  if (coveredByRange(d, ranges)) continue;
  missing.push(d);
}

if (missing.length) {
  console.error("Uncovered dates:", missing);
  process.exit(1);
}

console.log(`OK — ${dates.length} unique dates covered (EVENTS or moveDayContext ranges).`);
