import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { buildRanking, computeStats, formatBps, formatPct } from "@/lib/finance";

function StatRow({
  label,
  value,
  sub,
  emphasize = false,
}: {
  label: string;
  value: string;
  sub?: string;
  emphasize?: boolean;
}) {
  return (
    <div className="flex items-baseline gap-3 py-2.5">
      <span className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground shrink-0">
        {label}
      </span>
      <span className="leader flex-1 h-px self-center" aria-hidden />
      <div className="text-right shrink-0">
        <div
          className={`tabular leading-none ${
            emphasize
              ? "font-serif text-[22px]"
              : "font-serif text-[18px]"
          }`}
        >
          {value}
        </div>
        {sub && (
          <div className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mt-1 tabular">
            {sub}
          </div>
        )}
      </div>
    </div>
  );
}

export function StatsPanel() {
  const date = useAppStore((s) => s.date);
  const benchmark = useAppStore((s) => s.benchmark);

  const stats = useMemo(
    () => computeStats(buildRanking(date, benchmark)),
    [date, benchmark],
  );
  const benchLabel = benchmark === "AVG" ? "Avg" : benchmark;

  return (
    <section className="space-y-3">
      <header className="flex items-end justify-between gap-3 pb-1">
        <div>
          <p className="text-tiny mb-1">Market snapshot</p>
          <h3 className="font-serif text-[22px] leading-none">Aggregate</h3>
        </div>
        <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground border border-border rounded-[3px] px-1.5 py-0.5">
          vs {benchLabel}
        </span>
      </header>

      <div className="rounded-lg border border-border bg-card px-4 shadow-soft divide-y divide-border/60">
        <StatRow label="Average yield" value={formatPct(stats.avg)} emphasize />
        <StatRow label="Median" value={formatPct(stats.median)} />
        <div className="grid grid-cols-2 gap-3 py-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Maximum
            </p>
            <p className="font-serif text-[18px] tabular leading-none mt-1.5">
              {formatPct(stats.max)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              Minimum
            </p>
            <p className="font-serif text-[18px] tabular leading-none mt-1.5">
              {formatPct(stats.min)}
            </p>
          </div>
        </div>
        <StatRow
          label="Avg spread"
          value={formatBps(stats.avgSpread)}
          sub={`vs ${benchLabel}`}
        />
        <StatRow
          label="Dispersion σ"
          value={`${stats.stdev.toFixed(2)}%`}
          sub="cross-section"
        />
        <StatRow
          label="Largest 1d move"
          value={stats.largestMover ? formatBps(stats.largestMover.bps) : "—"}
          sub={stats.largestMover?.name}
        />
      </div>
    </section>
  );
}
