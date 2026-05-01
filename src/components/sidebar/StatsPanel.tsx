import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { useT } from "@/i18n/useT";
import { displayCountryName } from "@/i18n/countryDisplay";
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
  const t = useT();
  const locale = useAppStore((s) => s.locale);
  const date = useAppStore((s) => s.date);
  const benchmark = useAppStore((s) => s.benchmark);

  const stats = useMemo(
    () => computeStats(buildRanking(date, benchmark)),
    [date, benchmark],
  );
  const benchLabel = benchmark === "AVG" ? t("avg.short") : benchmark;

  return (
    <section className="space-y-3">
      <header className="flex items-end justify-between gap-3 pb-1">
        <div>
          <p className="text-tiny mb-1">{t("stats.snapshot")}</p>
          <h3 className="font-serif text-[22px] leading-none">{t("stats.aggregate")}</h3>
        </div>
        <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground border border-border rounded-[3px] px-1.5 py-0.5">
          {t("stats.vs", { b: benchLabel })}
        </span>
      </header>

      <div className="rounded-lg border border-border bg-card px-4 shadow-soft divide-y divide-border/60">
        <StatRow label={t("stats.avgYield")} value={formatPct(stats.avg)} emphasize />
        <StatRow label={t("stats.median")} value={formatPct(stats.median)} />
        <div className="grid grid-cols-2 gap-3 py-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {t("stats.max")}
            </p>
            <p className="font-serif text-[18px] tabular leading-none mt-1.5">
              {formatPct(stats.max)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {t("stats.min")}
            </p>
            <p className="font-serif text-[18px] tabular leading-none mt-1.5">
              {formatPct(stats.min)}
            </p>
          </div>
        </div>
        <StatRow
          label={t("stats.avgSpread")}
          value={formatBps(stats.avgSpread)}
          sub={t("stats.vs", { b: benchLabel })}
        />
        <StatRow
          label={t("stats.dispersion")}
          value={`${stats.stdev.toFixed(2)}%`}
          sub={t("stats.dispersionSub")}
        />
        <StatRow
          label={t("stats.largest1d")}
          value={stats.largestMover ? formatBps(stats.largestMover.bps) : "—"}
          sub={
            stats.largestMover
              ? displayCountryName(stats.largestMover.code, locale)
              : undefined
          }
        />
      </div>
    </section>
  );
}
