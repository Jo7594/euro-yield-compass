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

  return (
    <div className="rounded-lg border border-border bg-card shadow-soft overflow-hidden">
      <div className="grid grid-cols-[44px_1fr_auto] md:grid-cols-[44px_minmax(180px,1.4fr)_repeat(var(--cols),minmax(70px,auto))_120px] items-center gap-3 px-4 py-2.5 border-b border-border bg-secondary/30 text-tiny"
        style={{ ["--cols" as never]: [visible.yield, visible.spread, visible.change1d, visible.change1m, visible.change1y, visible.vol].filter(Boolean).length }}
      >
        <span className="text-center">#</span>
        <span>Country</span>
        {visible.yield && <span className="text-right">10Y yield</span>}
        {visible.spread && <span className="text-right">Spread</span>}
        {visible.change1d && <span className="text-right">1d</span>}
        {visible.change1m && <span className="text-right">1m</span>}
        {visible.change1y && <span className="text-right">1y</span>}
        {visible.vol && <span className="text-right">σ30d</span>}
        {visible.spark && <span className="text-right">90d</span>}
      </div>

      <LayoutGroup>
        <ul className="divide-y divide-border">
          <AnimatePresence initial={false}>
            {rows.map((row) => (
              <motion.li
                key={row.code}
                layout
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className="bg-card"
              >
                <CountryRow row={row} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </LayoutGroup>
    </div>
  );
}
