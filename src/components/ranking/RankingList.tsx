import { useMemo } from "react";
import { AnimatePresence, motion, LayoutGroup } from "framer-motion";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/i18n/useT";
import { buildRanking } from "@/lib/finance";
import { CountryRow } from "./CountryRow";

export function RankingList() {
  const t = useT();
  const date = useAppStore((s) => s.date);
  const benchmark = useAppStore((s) => s.benchmark);
  const visible = useAppStore((s) => s.visibleMetrics);

  const rows = useMemo(() => buildRanking(date, benchmark), [date, benchmark]);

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
        <span className="text-center">{t("ranking.colRank")}</span>
        <span>{t("ranking.colCountry")}</span>
        {visible.yield && <span className="text-right">{t("ranking.colYield")}</span>}
        {visible.spread && <span className="text-right">{t("ranking.colSpread")}</span>}
        {visible.change1d && <span className="text-right">{t("ranking.col1d")}</span>}
        {visible.change1m && <span className="text-right">{t("ranking.col1m")}</span>}
        {visible.change1y && <span className="text-right">{t("ranking.col1y")}</span>}
        {visible.vol && <span className="text-right">{t("ranking.colVol")}</span>}
        {visible.spark && <span className="text-right">{t("ranking.colSpark")}</span>}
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
          {t("ranking.footer", { count: rows.length })}
          <span className="text-foreground font-medium">
            {t("ranking.footerYield")}
          </span>
        </span>
        <span className="text-[11px] text-muted-foreground tabular">
          {t("ranking.footerHint")}
        </span>
      </div>
    </div>
  );
}
