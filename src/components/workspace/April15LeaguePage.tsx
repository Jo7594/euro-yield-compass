import { useMemo, useState } from "react";
import { Trophy } from "lucide-react";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useDf } from "@/i18n/useDf";
import { useT } from "@/i18n/useT";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import { buildApril15Seasons } from "@/lib/april15League";

function fmtSignedInt(n: number): string {
  if (n === 0) return "0";
  return n > 0 ? `+${n}` : `${n}`;
}

function deltaParen(delta: number | null, suffix: string): string {
  if (delta === null) return "";
  return `\u202f(\u202f${fmtSignedInt(delta)}${suffix}\u202f)`;
}

export function April15LeaguePage() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const seasons = useMemo(() => buildApril15Seasons(), []);
  const [year, setYear] = useState(() => seasons.at(-1)?.year ?? new Date().getFullYear());

  const season = seasons.find((s) => s.year === year) ?? seasons.at(-1);
  if (!season || seasons.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center text-muted-foreground text-sm">
        {t("aprilLeague.empty")}
      </div>
    );
  }

  const asOfLabel = df(season.asOfDate, "d MMM yyyy");

  return (
    <div className="flex flex-col gap-0 rounded-2xl border border-border/90 bg-card shadow-elevated overflow-hidden">
      <div className="relative px-4 sm:px-6 pt-6 pb-5 border-b border-border/60 bg-gradient-to-br from-[hsl(36_38%_91%)] via-[hsl(var(--card))] to-[hsl(200_28%_93%)]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: `repeating-linear-gradient(
              -12deg,
              hsl(var(--foreground)) 0px,
              hsl(var(--foreground)) 1px,
              transparent 1px,
              transparent 10px
            )`,
          }}
        />
        <div className="relative flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="flex gap-3 min-w-0">
            <div className="shrink-0 mt-0.5 flex h-11 w-11 items-center justify-center rounded-xl border border-amber-700/25 bg-gradient-to-br from-amber-100/90 to-amber-50/50 shadow-sm">
              <Trophy className="h-5 w-5 text-amber-800/90" strokeWidth={1.75} />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground font-medium">
                {t("aprilLeague.tiny")}
              </p>
              <h2 className="font-serif text-[1.65rem] sm:text-[2rem] leading-tight tracking-tight text-foreground mt-1">
                {t("aprilLeague.title")}
              </h2>
              <p className="text-[12px] sm:text-[13px] text-muted-foreground mt-2 max-w-2xl leading-relaxed">
                {t("aprilLeague.subtitle")}
              </p>
            </div>
          </div>
        </div>

        <div className="relative mt-5 flex flex-col gap-2">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{t("aprilLeague.pickYear")}</p>
          <div className="flex flex-wrap gap-1.5 max-h-[7.5rem] sm:max-h-none overflow-y-auto sm:overflow-visible pr-1 -mr-1">
            {seasons.map((s) => {
              const on = s.year === season.year;
              return (
                <button
                  key={s.year}
                  type="button"
                  onClick={() => setYear(s.year)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-semibold tabular-nums transition-all border",
                    on
                      ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-transparent shadow-soft"
                      : "bg-background/70 text-muted-foreground border-border/80 hover:border-foreground/25 hover:text-foreground",
                  )}
                >
                  {s.year}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-3 sm:px-5 py-3 bg-paper-deep/30 border-b border-border/50">
        <p className="text-center text-[11px] sm:text-[12px] text-muted-foreground">
          <span className="font-semibold text-foreground tabular-nums">{t("aprilLeague.season", { year: season.year })}</span>
          <span className="mx-2 text-border-strong">·</span>
          {t("aprilLeague.asOf", { date: asOfLabel })}
        </p>
        <p className="text-center text-[10px] text-muted-foreground/85 mt-1">{t("aprilLeague.rankHelp")}</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse text-[12px] sm:text-[13px]">
          <thead>
            <tr className="border-b border-border bg-muted/25">
              <th className="py-3 pl-3 sm:pl-5 pr-2 text-left font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">
                {t("aprilLeague.colRank")}
              </th>
              <th className="py-3 px-2 text-left font-semibold uppercase tracking-wider text-[10px] text-muted-foreground">
                {t("aprilLeague.colCountry")}
              </th>
              <th className="py-3 px-2 text-right font-semibold uppercase tracking-wider text-[10px] text-muted-foreground whitespace-nowrap">
                {t("aprilLeague.colSpread")}
              </th>
              <th className="py-3 pr-4 sm:pr-5 pl-2 text-right font-semibold uppercase tracking-wider text-[10px] text-muted-foreground whitespace-nowrap">
                {t("aprilLeague.colYield")}
              </th>
            </tr>
          </thead>
          <tbody>
            {season.rows.map((r) => {
              const meta = COUNTRY_BY_CODE[r.code];
              const rankDelta = r.rankPrev != null ? r.rankPrev - r.rank : null;
              const spreadDelta =
                r.spreadPrevBp != null ? r.spreadBp - r.spreadPrevBp : null;
              const pos = r.rank;
              const podium =
                pos === 1
                  ? "bg-gradient-to-r from-amber-200/35 via-amber-100/20 to-transparent border-l-[3px] border-amber-600/70"
                  : pos === 2
                    ? "bg-gradient-to-r from-slate-300/25 via-slate-200/12 to-transparent border-l-[3px] border-slate-500/55"
                    : pos === 3
                      ? "bg-gradient-to-r from-orange-200/30 via-orange-100/15 to-transparent border-l-[3px] border-orange-700/50"
                      : "border-l-[3px] border-transparent hover:bg-muted/20";

              const medal =
                pos === 1 ? "🥇" : pos === 2 ? "🥈" : pos === 3 ? "🥉" : null;

              return (
                <tr key={r.code} className={cn("transition-colors border-b border-border/40", podium)}>
                  <td className="py-2.5 pl-3 sm:pl-5 pr-2 tabular-nums whitespace-nowrap">
                    <span className="inline-flex items-baseline gap-1.5">
                      {medal ? <span className="text-base leading-none shrink-0">{medal}</span> : null}
                      <span className="font-bold text-foreground/95">{r.rank}</span>
                      <span className="text-muted-foreground font-medium text-[11px] sm:text-[12px]">
                        {deltaParen(rankDelta, "")}
                      </span>
                    </span>
                  </td>
                  <td className="py-2.5 px-2 font-medium text-foreground">
                    <span className="mr-1.5" aria-hidden>
                      {meta.flag}
                    </span>
                    {displayCountryName(r.code, locale)}
                  </td>
                  <td className="py-2.5 px-2 text-right tabular-nums">
                    <span className="font-semibold text-foreground">{r.spreadBp}</span>
                    <span className="text-muted-foreground font-normal">{deltaParen(spreadDelta, `\u00a0${t("aprilLeague.bp")}`)}</span>
                  </td>
                  <td className="py-2.5 pr-4 sm:pr-5 pl-2 text-right tabular-nums text-foreground/90">
                    {r.yieldPct.toFixed(2)}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="px-4 sm:px-6 py-4 bg-gradient-to-t from-paper-deep/40 to-transparent border-t border-border/60">
        <p className="text-[11px] font-medium text-foreground">{t("aprilLeague.readTitle")}</p>
        <p className="text-[11px] text-muted-foreground mt-1.5 leading-relaxed">{t("aprilLeague.readBody")}</p>
      </div>
    </div>
  );
}
