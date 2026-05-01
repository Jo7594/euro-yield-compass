import type { CountryCode } from "@/data/countries";

export type AnalysisMode = "yield" | "spread" | "change" | "zscore";
export type AnalysisScale = "linear" | "log" | "signedLog" | "index";

/** `value` is yield in percent (e.g. 2.25 for 2.25%), same as CSV / precomputed JSON. */
export type RawBondPoint = {
  date: string;
  country: CountryCode;
  value: number;
};

export type ProcessOptions = {
  selectedCountries: CountryCode[];
  mode: AnalysisMode;
  benchmark: CountryCode;
  scale: AnalysisScale;
  startDate: string;
  endDate: string;
};

function inRange(date: string, start: string, end: string) {
  return date >= start && date <= end;
}

function mean(values: number[]): number {
  if (!values.length) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function std(values: number[]): number {
  if (values.length <= 1) return 0;
  const m = mean(values);
  const v = values.reduce((acc, x) => acc + (x - m) ** 2, 0) / values.length;
  return Math.sqrt(v);
}

function signedLog(x: number): number {
  if (!Number.isFinite(x) || x === 0) return 0;
  return Math.sign(x) * Math.log1p(Math.abs(x));
}

export function processCustomAnalysisData(
  raw: RawBondPoint[],
  opts: ProcessOptions,
): Array<Record<string, string | number | null>> {
  const selected = opts.selectedCountries;
  if (!selected.length) return [];

  const neededCountries =
    opts.mode === "spread"
      ? Array.from(new Set([...selected, opts.benchmark]))
      : selected;

  const filtered = raw.filter(
    (p) =>
      neededCountries.includes(p.country) &&
      inRange(p.date, opts.startDate, opts.endDate),
  );
  if (!filtered.length) return [];

  const byDate = new Map<string, Map<CountryCode, number>>();
  for (const p of filtered) {
    if (!byDate.has(p.date)) byDate.set(p.date, new Map());
    byDate.get(p.date)!.set(p.country, p.value);
  }

  const dates = [...byDate.keys()].sort();

  const baseSeries = new Map<CountryCode, number[]>();
  for (const c of selected) baseSeries.set(c, []);

  const firstValue = new Map<CountryCode, number>();
  const zStats = new Map<CountryCode, { m: number; s: number }>();

  for (const d of dates) {
    const day = byDate.get(d)!;
    const bench = day.get(opts.benchmark);
    for (const c of selected) {
      const y = day.get(c);
      if (typeof y !== "number") continue;
      const v = opts.mode === "spread" ? (typeof bench === "number" ? (y - bench) * 100 : NaN) : y;
      if (!Number.isFinite(v)) continue;
      baseSeries.get(c)!.push(v);
      if (!firstValue.has(c)) firstValue.set(c, v);
    }
  }

  if (opts.mode === "zscore") {
    for (const c of selected) {
      const values = baseSeries.get(c)!;
      zStats.set(c, { m: mean(values), s: std(values) });
    }
  }

  const result: Array<Record<string, string | number | null>> = [];
  for (const d of dates) {
    const day = byDate.get(d)!;
    const bench = day.get(opts.benchmark);
    const row: Record<string, string | number | null> = { date: d };

    for (const c of selected) {
      const y = day.get(c);
      if (typeof y !== "number") {
        row[c] = null;
        continue;
      }

      let vLevel: number;
      if (opts.mode === "spread") {
        if (typeof bench !== "number") {
          row[c] = null;
          continue;
        }
        vLevel = (y - bench) * 100;
      } else {
        vLevel = y;
      }

      let v = vLevel;

      if (opts.mode === "change") {
        const base0 = firstValue.get(c);
        if (typeof base0 !== "number") {
          row[c] = null;
          continue;
        }
        // Yields in %; (Δ pp) × 100 → basis points.
        v = (vLevel - base0) * 100;
      } else if (opts.mode === "zscore") {
        const stats = zStats.get(c);
        if (!stats || stats.s === 0) {
          row[c] = null;
          continue;
        }
        v = (vLevel - stats.m) / stats.s;
      }

      if (opts.scale === "log") {
        row[c] = v > 0 ? Math.log10(v) : null;
      } else if (opts.scale === "signedLog") {
        row[c] = signedLog(v);
      } else if (opts.scale === "index") {
        const baseIdx = firstValue.get(c);
        if (typeof baseIdx !== "number" || baseIdx === 0) row[c] = null;
        else row[c] = (vLevel / baseIdx) * 100;
      } else {
        row[c] = v;
      }
    }

    result.push(row);
  }

  return result;
}
