/** Trading-day span in days (UTC-safe YYYY-MM-DD). */
export function daySpanUtc(startIso: string, endIso: string): number {
  const a = new Date(`${startIso.slice(0, 10)}T12:00:00Z`).getTime();
  const b = new Date(`${endIso.slice(0, 10)}T12:00:00Z`).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.max(0, (b - a) / 86_400_000);
}

function parseYear(iso: string): number {
  return parseInt(iso.slice(0, 4), 10) || 0;
}

/**
 * Label strategy from visible window span (Highcharts-style: zoom in → more detail).
 * `df` = date-fns-backed formatter from `useDf` (locale-aware).
 */
export function adaptiveTickLabel(
  iso: string,
  spanDays: number,
  viewStart: string,
  viewEnd: string,
  df: (dateInput: string, pattern: string) => string,
): string {
  const d = iso.slice(0, 10);
  const crossYear = parseYear(viewStart) !== parseYear(viewEnd);

  if (spanDays >= 2.2 * 365) return df(d, "yyyy");
  if (spanDays >= 100) return df(d, "MMM yyyy");
  if (spanDays >= 45) return df(d, crossYear ? "d MMM yyyy" : "d MMM");
  if (spanDays >= 14) return df(d, "d MMM");
  if (spanDays >= 3 && !crossYear) return df(d, "d MMM");
  return df(d, "d MMM yyyy");
}

/** More ticks when the visible window is short so labels can read near-daily without clutter. */
export function adaptiveTickTargetCount(spanDays: number): number {
  if (spanDays <= 10) return 16;
  if (spanDays <= 45) return 14;
  if (spanDays <= 120) return 12;
  if (spanDays <= 400) return 10;
  return 8;
}

/**
 * Picks ~`approxCount` dates along the visible series, then drops ticks whose formatted
 * label would repeat the previous one (avoids “2012 2012” when Recharts crowds ticks).
 */
export function buildAdaptiveXTickDates(
  visibleDates: string[],
  approxCount: number,
  spanDays: number,
  viewStart: string,
  viewEnd: string,
  df: (dateInput: string, pattern: string) => string,
): string[] {
  const n = visibleDates.length;
  if (n === 0) return [];
  if (n === 1) return [visibleDates[0]];

  const k = Math.min(Math.max(approxCount, 4), n);
  const picked: string[] = [];
  for (let i = 0; i < k; i++) {
    const idx = Math.round((i * (n - 1)) / Math.max(1, k - 1));
    picked.push(visibleDates[idx]);
  }

  const fmt = (iso: string) => adaptiveTickLabel(iso, spanDays, viewStart, viewEnd, df);
  const out: string[] = [];
  let prev = "";
  for (const dt of picked) {
    const lab = fmt(dt);
    if (lab === prev) continue;
    prev = lab;
    out.push(dt);
  }

  if (out.length >= 2) return out;
  return [visibleDates[0], visibleDates[n - 1]].filter((v, i, a) => a.indexOf(v) === i);
}
