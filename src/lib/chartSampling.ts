export function downsampleRows<T>(rows: T[], maxPoints: number): T[] {
  if (rows.length <= maxPoints) return rows;

  const step = Math.ceil(rows.length / maxPoints);
  const sampled = rows.filter((_, index) => index % step === 0);
  const last = rows[rows.length - 1];

  if (sampled[sampled.length - 1] !== last) sampled.push(last);
  return sampled;
}

export function nearestSampledDate<T extends { date: string }>(rows: T[], targetDate: string): string {
  if (!rows.length) return targetDate;

  let best = rows[0].date;
  for (const row of rows) {
    if (row.date <= targetDate) best = row.date;
    else break;
  }
  return best;
}
