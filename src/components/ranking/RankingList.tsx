import { useMemo } from "react";
import { AnimatePresence, motion, LayoutGroup } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { buildRanking } from "@/lib/finance";
import { CountryRow } from "./CountryRow";

export function RankingList() {
  const date = useAppStore((s) => s.date);
  const benchmark = useAppStore((s) => s.benchmark);
  const rankMetric = useAppStore((s) => s.rankMetric);
  const visible = useAppStore((s) => s.visibleMetrics);

  const rows = useMemo(() => {
    const r = buildRanking(date, benchmark);
    if (rankMetric === "spread") {
      r.sort((a, b) => b.spread - a.spread);
      r.forEach((row, i) => (row.rank = i + 1));
    }
    return r;
  }, [date, benchmark, rankMetric]);

  const cols = [
    visible.yield, visible.spread, visible.change1d, visible.change1m,
    visible.change1y, visible.vol,
  ].filter(Boolean).length;

  return (
    <div className="rounded-lg border border-border bg-card shadow-elevated overflow-hidden">
      {/* Header */}
      <div
        className="grid grid-cols-[44px_1fr_auto] md:grid-cols-[44px_minmax(190px,1.4fr)_repeat(var(--cols),minmax(72px,auto))_140px] items-center gap-3 px-4 md:px-5 py-3 border-b border-border bg-paper-deep/60 text-tiny"
        style={{ ["--cols" as never]: cols }}
      >
        <span className="text-center">#</span>
        <span>Country</span>
        {visible.yield && <span className="text-right">10Y yield</span>}
        {visible.spread && <span className="text-right">Spread</span>}
        {visible.change1d && <span className="text-right">1d · bp</span>}
        {visible.change1m && <span className="text-right">1m · bp</span>}
        {visible.change1y && <span className="text-right">1y · bp</span>}
        {visible.vol && <span className="text-right">σ 30d</span>}
        {visible.spark && <span className="text-right">90d trend</span>}
      </div>

      <LayoutGroup>
        <ul className="divide-y divide-border/70">
          <AnimatePresence initial={false}>
            {rows.map((row) => (
              <motion.li
                key={row.code}
                layout
                transition={{
                  layout: { type: "spring", stiffness: 380, damping: 34, mass: 0.7 },
                }}
                className="bg-card relative"
              >
                <CountryRow row={row} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </LayoutGroup>

      {/* Footer caption */}
      <div className="px-4 md:px-5 py-2.5 border-t border-border bg-paper-deep/40 flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground">
          {rows.length} sovereigns · ranked by{" "}
          <span className="text-foreground font-medium">
            {rankMetric === "yield" ? "10Y yield" : "spread"}
          </span>
        </span>
        <span className="text-[11px] text-muted-foreground tabular">
          Click a row for full history
        </span>
      </div>
    </div>
  );
}
