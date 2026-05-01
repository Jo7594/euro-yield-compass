import type { AppLocale } from "@/i18n/locale";
import raw from "./moveDayContext.json";

export type MoveDayRangeRow = {
  start: string;
  end: string;
  en: string;
  fr: string;
};

type MoveDayFile = { ranges: MoveDayRangeRow[] };

const FILE = raw as MoveDayFile;

function dayMs(iso: string): number {
  return Date.parse(`${iso}T12:00:00Z`);
}

function spanDays(r: MoveDayRangeRow): number {
  return (dayMs(r.end) - dayMs(r.start)) / 86_400_000;
}

/** Narrative for a trading-day print when no curated `EVENTS` row applies — picks the narrowest covering date range. */
export function resolveMoveDayContext(dateIso: string, locale: AppLocale): string | null {
  const containing = FILE.ranges.filter((r) => r.start <= dateIso && dateIso <= r.end);
  if (containing.length === 0) return null;
  containing.sort((a, b) => spanDays(a) - spanDays(b));
  const row = containing[0];
  return locale === "fr" ? row.fr : row.en;
}
