/**
 * Lists unique session-end dates appearing in top-K yield/spread moves (Nice figures tables).
 * Run: npx tsx scripts/exportExtremeMoveDates.ts
 */
import { COUNTRIES } from "../src/data/countries";
import { rankedDayMovesByCountry } from "../src/lib/dayOverDayExtremes";
import type { CountryCode } from "../src/data/countries";

const TOP_K = 20;
const bench = "DE" as const;

function collect(topK: number): Set<string> {
  const out = new Set<string>();
  const ranked = rankedDayMovesByCountry(bench, topK, "session");
  for (const c of COUNTRIES) {
    const { yieldTop, spreadTop } = ranked[c.code as CountryCode];
    for (const r of yieldTop) out.add(r.date);
    for (const r of spreadTop) out.add(r.date);
  }
  return out;
}

const dates = [...collect(TOP_K)].sort();
console.log(JSON.stringify({ count: dates.length, dates }, null, 0));
