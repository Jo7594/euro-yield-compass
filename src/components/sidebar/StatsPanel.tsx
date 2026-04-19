import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { buildRanking, computeStats, formatBps, formatPct } from "@/lib/finance";

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 border-b border-border last:border-0">
      <span className="text-tiny">{label}</span>
      <div className="text-right">
        <div className="font-serif text-lg leading-none tabular">{value}</div>
        {sub && <div className="text-[11px] text-muted-foreground mt-0.5 tabular">{sub}</div>}
      </div>
    </div>
  );
}

export function StatsPanel() {
  const date = useAppStore((s) => s.date);
  const benchmark = useAppStore((s) => s.benchmark);

  const stats = useMemo(() => computeStats(buildRanking(date, benchmark)), [date, benchmark]);

  return (
    <section>
      <header className="flex items-baseline justify-between mb-3">
        <h3 className="font-serif text-xl">Market snapshot</h3>
        <span className="text-tiny">vs {benchmark === "AVG" ? "Avg" : benchmark}</span>
      </header>
      <div className="rounded-lg border border-border bg-card px-4 py-1 shadow-soft">
        <Stat label="Average yield" value={formatPct(stats.avg)} />
        <Stat label="Median" value={formatPct(stats.median)} />
        <Stat label="Maximum" value={formatPct(stats.max)} />
        <Stat label="Minimum" value={formatPct(stats.min)} />
        <Stat label="Avg spread" value={formatBps(stats.avgSpread)} />
        <Stat label="Dispersion (σ)" value={`${stats.stdev.toFixed(2)}%`} />
        <Stat
          label="Largest 1d move"
          value={stats.largestMover ? formatBps(stats.largestMover.bps) : "—"}
          sub={stats.largestMover?.name}
        />
      </div>
    </section>
  );
}
