import { useMemo } from "react";
import { Sparkles } from "lucide-react";
import { COUNTRIES, COUNTRY_BY_CODE } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useDf } from "@/i18n/useDf";
import { useT } from "@/i18n/useT";
import type { MessageKey } from "@/i18n/messages";
import { useAppStore } from "@/store/useAppStore";
import type { Benchmark } from "@/lib/finance";
import { rankedDayMovesByCountry, type DayOverDayRecord } from "@/lib/dayOverDayExtremes";

const TOP_K = 5;

function benchLabel(
  b: Benchmark,
  locale: "en" | "fr",
  t: (key: MessageKey, vars?: Record<string, string | number>) => string,
): string {
  if (b === "DE") return t("bench.de");
  if (b === "FR") return t("bench.fr");
  if (b === "IT") return t("bench.it");
  if (b === "ES") return t("bench.es");
  if (b === "AVG") return t("bench.avg");
  return `${COUNTRY_BY_CODE[b].flag} ${displayCountryName(b, locale)}`;
}

function fmtSignedBp(n: number): string {
  const r = Math.round(n);
  if (r > 0) return `+${r}`;
  return `${r}`;
}

function MovesTable({
  rows,
  valueKey,
  df,
  t,
}: {
  rows: DayOverDayRecord[];
  valueKey: "yieldDeltaBps" | "spreadDeltaBps";
  df: ReturnType<typeof useDf>;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border/70 bg-card/50">
      <table className="w-full min-w-[300px] text-[11px] sm:text-[12px]">
        <thead>
          <tr className="border-b border-border bg-muted/25">
            <th className="text-left py-1.5 pl-2 sm:pl-2.5 pr-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground w-8">
              {t("funStats.colRank")}
            </th>
            <th className="text-left py-1.5 px-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("funStats.colEndDate")}
            </th>
            <th className="text-right py-1.5 px-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground whitespace-nowrap">
              {t("funStats.colDelta")}
            </th>
            <th className="text-left py-1.5 px-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("funStats.colPrevPrint")}
            </th>
            <th className="text-left py-1.5 pr-2 sm:pr-2.5 pl-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground min-w-[140px]">
              {t("funStats.colCalendar")}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={`${r.date}-${r.prevDate}-${valueKey}-${i}`} className="border-b border-border/40 last:border-0">
              <td className="py-1.5 pl-2 sm:pl-2.5 pr-1 tabular-nums text-muted-foreground">{i + 1}</td>
              <td className="py-1.5 px-1 tabular-nums whitespace-nowrap">{df(r.date, "d MMM yyyy")}</td>
              <td className="py-1.5 px-1 text-right tabular-nums font-medium">{fmtSignedBp(r[valueKey])}</td>
              <td className="py-1.5 px-1 tabular-nums text-muted-foreground whitespace-nowrap">
                {df(r.prevDate, "d MMM yyyy")}
              </td>
              <td className="py-1.5 pr-2 sm:pr-2.5 pl-1 text-muted-foreground leading-snug">
                {r.calendarGapDays <= 1 ? (
                  <span className="text-[10px] sm:text-[11px]">{t("funStats.gapConsecutive")}</span>
                ) : (
                  <span className="text-[10px] sm:text-[11px]">{t("funStats.gapMulti", { n: r.calendarGapDays })}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function NiceFiguresPage() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const benchmark = useAppStore((s) => s.benchmark);

  const byCountry = useMemo(() => rankedDayMovesByCountry(benchmark, TOP_K), [benchmark]);
  const benchName = benchLabel(benchmark, locale, t);

  return (
    <div className="flex flex-col rounded-xl border border-border bg-card shadow-soft overflow-hidden">
      <div className="px-4 py-3 border-b border-border/70 bg-paper-deep/20">
        <div className="flex items-start gap-2.5">
          <div className="shrink-0 mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg border border-highlight/25 bg-gradient-to-br from-amber-100/70 to-transparent">
            <Sparkles className="h-4 w-4 text-amber-800/80" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-0.5">{t("funStats.tiny")}</p>
            <h3 className="font-serif text-lg md:text-xl leading-tight">{t("funStats.title")}</h3>
            <p className="text-[12px] text-muted-foreground mt-1 max-w-3xl leading-relaxed">{t("funStats.subtitle")}</p>
            <p className="text-[11px] text-muted-foreground mt-2 max-w-3xl leading-relaxed border-l-2 border-border pl-3">
              {t("funStats.method")}
            </p>
            <p className="text-[11px] text-foreground/85 mt-2 font-medium">{t("funStats.benchHint", { bench: benchName })}</p>
            <p className="text-[10px] text-muted-foreground mt-1">{t("funStats.rankingNote")}</p>
          </div>
        </div>
      </div>

      <div className="px-3 sm:px-4 py-4 space-y-8">
        {COUNTRIES.map((c) => {
          const { yieldTop, spreadTop } = byCountry[c.code];
          const isSelfBench = benchmark !== "AVG" && benchmark === c.code;
          return (
            <section key={c.code} className="rounded-xl border border-border/60 bg-paper-deep/15 p-3 sm:p-4">
              <h4 className="font-serif text-base sm:text-lg mb-3 flex items-center gap-2">
                <span aria-hidden>{c.flag}</span>
                {displayCountryName(c.code, locale)}
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-2">
                    {t("funStats.yieldSection")}
                  </p>
                  <MovesTable rows={yieldTop} valueKey="yieldDeltaBps" df={df} t={t} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-2">
                    {t("funStats.spreadSection", { bench: benchName })}
                  </p>
                  {isSelfBench ? (
                    <p className="text-[12px] text-muted-foreground italic border border-dashed border-border/80 rounded-lg px-3 py-4 bg-card/40">
                      {t("funStats.spreadNA")}
                    </p>
                  ) : (
                    <MovesTable rows={spreadTop} valueKey="spreadDeltaBps" df={df} t={t} />
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
