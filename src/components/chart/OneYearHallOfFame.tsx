import { useMemo } from "react";
import { Award, TrendingDown, TrendingUp } from "lucide-react";
import { COUNTRIES, COUNTRY_BY_CODE } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useDf } from "@/i18n/useDf";
import { useT } from "@/i18n/useT";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import { COUNTRY_CHART_COLOR } from "@/lib/countryChartStyles";
import { buildOneYearYieldHallOfFame } from "@/lib/oneYearYieldHallOfFame";

function fmtBp(bp: number, withPlus: boolean): string {
  const n = Math.round(bp);
  if (withPlus && n > 0) return `+${n}`;
  return `${n}`;
}

export function OneYearHallOfFame() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const hof = useMemo(() => buildOneYearYieldHallOfFame(), []);

  const { globalMaxRise, globalMaxFall, byCountry, lastDate } = hof;

  const countriesByMaxRiseDesc = useMemo(
    () =>
      [...COUNTRIES].sort(
        (a, b) => byCountry[b.code].maxRise.bp - byCountry[a.code].maxRise.bp,
      ),
    [byCountry],
  );

  return (
    <div className="mx-3 mb-3 rounded-2xl border border-border/80 bg-gradient-to-br from-[hsl(var(--paper-deep))] via-card to-[hsl(200_18%_96%)] shadow-soft overflow-hidden">
      <div className="px-3 sm:px-4 py-3 border-b border-border/60 bg-paper-deep/40">
        <div className="flex items-start gap-2.5">
          <div className="shrink-0 mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg border border-amber-700/20 bg-gradient-to-br from-amber-100/80 to-amber-50/40">
            <Award className="h-4 w-4 text-amber-800/85" strokeWidth={1.75} />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground font-medium">
              {t("chart.oneYear.hofTiny")}
            </p>
            <h4 className="font-serif text-base sm:text-lg leading-tight mt-0.5">{t("chart.oneYear.hofTitle")}</h4>
            <p className="text-[11px] text-muted-foreground mt-1 leading-snug max-w-3xl">
              {t("chart.oneYear.hofSubtitle")}
            </p>
          </div>
        </div>
      </div>

      <div className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <div
          className={cn(
            "rounded-xl border px-3 py-3 sm:px-4",
            "border-[hsl(var(--negative))]/25 bg-gradient-to-br from-[hsl(var(--negative-soft))]/50 to-transparent",
          )}
        >
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-semibold">
            <TrendingUp className="h-3.5 w-3.5 text-[hsl(var(--negative))]" aria-hidden />
            {t("chart.oneYear.hofMaxRise")}
          </div>
          <p className="mt-2 font-serif text-[26px] sm:text-[30px] leading-none tabular-nums text-[hsl(var(--negative))]">
            {fmtBp(globalMaxRise.bp, true)} {t("chart.oneYear.hofBp")}
          </p>
          <p className="mt-2 text-[12px] font-medium text-foreground flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span style={{ color: COUNTRY_CHART_COLOR[globalMaxRise.code] }} className="inline-flex items-center gap-1">
              <span aria-hidden>{COUNTRY_BY_CODE[globalMaxRise.code].flag}</span>
              {displayCountryName(globalMaxRise.code, locale)}
            </span>
          </p>
          <p className="mt-1.5 text-[11px] text-muted-foreground leading-relaxed">
            {t("chart.oneYear.hofAsOfEnd", { date: df(globalMaxRise.endDate, "d MMM yyyy") })}
            <span className="text-border-strong mx-1">·</span>
            {t("chart.oneYear.hofVsOneYearAgo", { date: df(globalMaxRise.baseDate, "d MMM yyyy") })}
          </p>
        </div>

        <div
          className={cn(
            "rounded-xl border px-3 py-3 sm:px-4",
            "border-[hsl(var(--positive))]/30 bg-gradient-to-br from-[hsl(var(--positive-soft))]/45 to-transparent",
          )}
        >
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-semibold">
            <TrendingDown className="h-3.5 w-3.5 text-[hsl(var(--positive))]" aria-hidden />
            {t("chart.oneYear.hofMaxFall")}
          </div>
          <p className="mt-2 font-serif text-[26px] sm:text-[30px] leading-none tabular-nums text-[hsl(var(--positive))]">
            {fmtBp(globalMaxFall.bp, false)} {t("chart.oneYear.hofBp")}
          </p>
          <p className="mt-2 text-[12px] font-medium text-foreground flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span style={{ color: COUNTRY_CHART_COLOR[globalMaxFall.code] }} className="inline-flex items-center gap-1">
              <span aria-hidden>{COUNTRY_BY_CODE[globalMaxFall.code].flag}</span>
              {displayCountryName(globalMaxFall.code, locale)}
            </span>
          </p>
          <p className="mt-1.5 text-[11px] text-muted-foreground leading-relaxed">
            {t("chart.oneYear.hofAsOfEnd", { date: df(globalMaxFall.endDate, "d MMM yyyy") })}
            <span className="text-border-strong mx-1">·</span>
            {t("chart.oneYear.hofVsOneYearAgo", { date: df(globalMaxFall.baseDate, "d MMM yyyy") })}
          </p>
        </div>
      </div>

      <div className="px-3 sm:px-4 pb-3">
        <div className="mb-2 space-y-1">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-medium">
            {t("chart.oneYear.hofPerCountry")}
          </p>
          <p className="text-[11px] text-muted-foreground leading-snug max-w-3xl">
            {t("chart.oneYear.hofPerCountryNote")}
          </p>
        </div>
        <div className="overflow-x-auto rounded-lg border border-border/70 bg-card/60">
          <table className="w-full min-w-[360px] text-[11px] sm:text-[12px]">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left py-2 pl-2 sm:pl-3 pr-2 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("chart.oneYear.hofColCountry")}
                </th>
                <th className="text-right py-2 px-2 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                  {t("chart.oneYear.hofColBestRise")}
                </th>
                <th className="text-right py-2 pr-2 sm:pr-3 pl-2 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground whitespace-nowrap">
                  {t("chart.oneYear.hofColBestFall")}
                </th>
              </tr>
            </thead>
            <tbody>
              {countriesByMaxRiseDesc.map((c) => {
                const r = byCountry[c.code];
                return (
                  <tr key={c.code} className="border-b border-border/50 last:border-0 hover:bg-muted/15 transition-colors">
                    <td className="py-2 pl-2 sm:pl-3 pr-2 font-medium">
                      <span className="mr-1" aria-hidden>
                        {c.flag}
                      </span>
                      {displayCountryName(c.code, locale)}
                    </td>
                    <td className="py-2 px-2 text-right tabular-nums text-[hsl(var(--negative))]">
                      {fmtBp(r.maxRise.bp, true)}
                      <span className="text-muted-foreground font-normal text-[10px] block sm:inline sm:ml-1">
                        ({df(r.maxRise.endDate, "MMM yy")})
                      </span>
                    </td>
                    <td className="py-2 pr-2 sm:pr-3 pl-2 text-right tabular-nums text-[hsl(var(--positive))]">
                      {fmtBp(r.maxFall.bp, false)}
                      <span className="text-muted-foreground font-normal text-[10px] block sm:inline sm:ml-1">
                        ({df(r.maxFall.endDate, "MMM yy")})
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="text-[10px] text-muted-foreground mt-2.5 leading-relaxed px-0.5">
          {t("chart.oneYear.hofFootnote", { date: df(lastDate, "d MMM yyyy") })}
        </p>
      </div>
    </div>
  );
}
