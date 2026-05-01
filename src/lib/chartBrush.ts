/** Indices from Recharts <Brush onChange /> */
export type BrushIndexRange = { startIndex: number; endIndex: number } | null;

export function resolveBrushIndices(
  range: BrushIndexRange,
  dataLength: number,
): { start: number; end: number } {
  if (dataLength <= 0) return { start: 0, end: 0 };
  const last = dataLength - 1;
  if (!range) return { start: 0, end: last };
  let s = Math.max(0, Math.min(range.startIndex, last));
  let e = Math.max(0, Math.min(range.endIndex, last));
  if (e < s) [s, e] = [e, s];
  return { start: s, end: e };
}

export function brushRangeForDates(
  rows: Array<Record<string, unknown>>,
  startDate: string,
  endDate: string,
): Exclude<BrushIndexRange, null> {
  if (!rows.length) return { startIndex: 0, endIndex: 0 };
  const last = rows.length - 1;
  const startIndex = rows.findIndex((r) => String(r.date ?? "") >= startDate);
  let endIndex = last;
  for (let i = last; i >= 0; i--) {
    if (String(rows[i]?.date ?? "") <= endDate) {
      endIndex = i;
      break;
    }
  }
  return {
    startIndex: startIndex >= 0 ? startIndex : 0,
    endIndex: Math.max(startIndex >= 0 ? startIndex : 0, endIndex),
  };
}

export function collectNumericFromRows(
  rows: Array<Record<string, unknown>>,
  start: number,
  end: number,
  keys: string[],
): number[] {
  const values: number[] = [];
  const lo = Math.max(0, Math.min(start, rows.length - 1));
  const hi = Math.max(lo, Math.min(end, rows.length - 1));
  for (let i = lo; i <= hi; i++) {
    const row = rows[i];
    if (!row) continue;
    for (const k of keys) {
      const v = row[k];
      if (typeof v === "number" && Number.isFinite(v)) values.push(v);
    }
  }
  return values;
}

export function paddedDomain(values: number[], padRatio = 0.12): [number, number] {
  if (!values.length) return [0, 1];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || Math.abs(max) * 0.01 || 1;
  const pad = Math.max(span * padRatio, 1e-9);
  return [min - pad, max + pad];
}

export function buildYieldPctTicks(min: number, max: number): number[] {
  const span = Math.max(1e-9, max - min);
  const rawStep = span / 6;
  const step = [0.25, 0.5, 1, 2, 5, 10].find((s) => s >= rawStep) ?? 10;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step * 0.5; v += step) ticks.push(Number(v.toFixed(6)));
  return ticks;
}

export function buildNiceBpTicks(min: number, max: number): number[] {
  const span = Math.max(1, max - min);
  const rawStep = span / 7;
  const step = [10, 20, 25, 50, 100, 200, 500].find((s) => s >= rawStep) ?? 500;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step * 0.5; v += step) ticks.push(v);
  return ticks;
}

/** Generic numeric ticks for z-scores, indices, or transformed scales */
export function buildAdaptiveNumericTicks(min: number, max: number): number[] {
  const span = Math.max(1e-9, max - min);
  const rawStep = span / 6;
  const step =
    [0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 25, 50, 100, 200, 500].find((s) => s >= rawStep) ?? 1000;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step * 0.5; v += step) ticks.push(Number(v.toFixed(8)));
  return ticks;
}
