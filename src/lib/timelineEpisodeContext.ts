import { DATES, nearestDate } from "@/data/yields";
import { EVENTS, type MacroEvent } from "@/data/events";

export type TimelineEpisodeContext =
  | { mode: "onDate"; event: MacroEvent }
  | { mode: "nearest"; event: MacroEvent; tradingDaysAway: number };

/** Macro episode aligned with the active timeline date, or the closest marker by trading-day distance. */
export function timelineEpisodeContextForDate(date: string): TimelineEpisodeContext | null {
  const idx = DATES.indexOf(date);
  if (idx < 0) return null;

  for (const e of EVENTS) {
    if (nearestDate(e.date) === date) return { mode: "onDate", event: e };
  }

  let best: MacroEvent | null = null;
  let bestDist = Infinity;
  for (const e of EVENTS) {
    const ei = DATES.indexOf(nearestDate(e.date));
    if (ei < 0) continue;
    const d = Math.abs(ei - idx);
    if (d < bestDist) {
      bestDist = d;
      best = e;
    }
  }
  if (!best) return null;
  return { mode: "nearest", event: best, tradingDaysAway: bestDist };
}
