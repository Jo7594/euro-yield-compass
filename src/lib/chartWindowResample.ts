import type { BrushIndexRange } from "@/lib/chartBrush";
import { resolveBrushIndices } from "@/lib/chartBrush";
import { downsampleRows } from "@/lib/chartSampling";

/**
 * High-resolution rows for the main chart: take the calendar range implied by the brush
 * on the coarse navigator series, slice the full daily series, then downsample.
 * Cost is O(full length) per brush change — fine for ~4k rows; keeps the UI responsive.
 */
export function rowsForBrushWindow<T extends { date: string }>(
  fullDaily: T[],
  coarseNavigator: T[],
  brushRange: BrushIndexRange,
  maxPoints: number,
): T[] {
  if (!coarseNavigator.length) return fullDaily;
  if (!fullDaily.length) return coarseNavigator;
  const { start, end } = resolveBrushIndices(brushRange, coarseNavigator.length);
  const startDate = coarseNavigator[start]?.date;
  const endDate = coarseNavigator[end]?.date;
  if (!startDate || !endDate) return coarseNavigator.slice(start, end + 1);
  const slice = fullDaily.filter((r) => r.date >= startDate && r.date <= endDate);
  if (slice.length === 0) return coarseNavigator.slice(start, end + 1);
  return downsampleRows(slice, Math.min(maxPoints, Math.max(slice.length, 1)));
}
