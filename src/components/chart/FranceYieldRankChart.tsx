import { useMemo, useState } from "react";
import type { TooltipProps } from "recharts";
import {
  Brush,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  brushRangeForDates,
  resolveBrushIndices,
  type BrushIndexRange,
} from "@/lib/chartBrush";
import {
  adaptiveTickLabel,
  adaptiveTickTargetCount,
  buildAdaptiveXTickDates,
  daySpanUtc,
} from "@/lib/chartTimeAxis";
import { COUNTRIES, COUNTRY_BY_CODE, type CountryCode } from "@/data/countries";
import { FIRST_DATE, LAST_DATE } from "@/data/yields";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useDf } from "@/i18n/useDf";
import { useT } from "@/i18n/useT";
import type { MessageKey } from "@/i18n/messages";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import { COUNTRY_CHART_COLOR } from "@/lib/countryChartStyles";
import {
  buildMultiCountryRankChartData,
  FRANCE_RANK_PANEL_SIZE,
  orderedUniverse,
  plotRankDataKey,
  type FranceRankCadence,
} from "@/lib/franceYieldRankSeries";

const CADENCES: FranceRankCadence[] = ["daily", "weekly", "monthly", "quarterly", "semester"];

function cadenceLabelKey(c: FranceRankCadence): MessageKey {
  switch (c) {
    case "daily":
      return "chart.franceRank.cadenceDaily";
    case "weekly":
      return "chart.franceRank.cadenceWeekly";
    case "monthly":
      return "chart.franceRank.cadenceMonthly";
    case "quarterly":
      return "chart.franceRank.cadenceQuarterly";
    case "semester":
      return "chart.franceRank.cadenceSemester";
    default:
      return "chart.franceRank.cadenceDaily";
  }
}

function countryFromPlotDataKey(dataKey: unknown): CountryCode | null {
  if (typeof dataKey !== "string" || !dataKey.startsWith("plotRank_")) return null;
  const code = dataKey.slice("plotRank_".length);
  if (code in COUNTRY_BY_CODE) return code as CountryCode;
  return null;
}

type RankTooltipExtra = { panelSize: number };

function RankTooltip({
  active,
  label,
  payload,
  panelSize,
}: TooltipProps<number, string> & RankTooltipExtra) {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  if (!active || !payload?.length) return null;
  const labelStr = typeof label === "string" ? label : String(label ?? "");
  const title =
    labelStr && /^\d{4}-\d{2}-\d{2}/.test(labelStr)
      ? df(labelStr.slice(0, 10), "d MMM yyyy")
      : labelStr;

  const lines = payload
    .map((p) => {
      const code = countryFromPlotDataKey(p.dataKey);
      const v = p.value;
      if (code == null || typeof v !== "number" || !Number.isFinite(v)) return null;
      const name = `${COUNTRY_BY_CODE[code].flag} ${displayCountryName(code, locale)}`;
      return { code, name, rank: Math.round(v) };
    })
    .filter((x): x is NonNullable<typeof x> => x != null)
    .sort((a, b) => a.code.localeCompare(b.code));

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-elevated text-[11px] max-w-[280px]">
      <p className="font-medium tabular-nums text-foreground mb-1.5 pb-1.5 border-b border-border">
        {title}
      </p>
      <ul className="m-0 p-0 list-none space-y-1">
        {lines.map(({ code, name, rank }) => (
          <li key={code} className="tabular-nums text-foreground flex justify-between gap-3">
            <span className="min-w-0 truncate">{name}</span>
            <span className="shrink-0 font-medium">
              {t("chart.franceRank.tooltipRank", { rank, n: panelSize })}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FranceYieldRankChart() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const [cadence, setCadence] = useState<FranceRankCadence>("monthly");
  const [brushRange, setBrushRange] = useState<BrushIndexRange>(null);
  const [selectedCodes, setSelectedCodes] = useState<CountryCode[]>(() => orderedUniverse(new Set(["FR"])));

  /** Countries whose lines are drawn; ranks always use all {FRANCE_RANK_PANEL_SIZE} peers. */
  const visibleCountries = selectedCodes;

  const chartData = useMemo(
    () => buildMultiCountryRankChartData(cadence, visibleCountries),
    [cadence, visibleCountries],
  );

  const initialBrush = useMemo(
    () =>
      brushRangeForDates(
        chartData as unknown as Array<Record<string, unknown>>,
        FIRST_DATE,
        LAST_DATE,
      ),
    [chartData],
  );

  const mapBrushPreservingDates = (
    nextRows: typeof chartData,
    prevRows: typeof chartData,
    prevBrush: BrushIndexRange,
    prevInitial: typeof initialBrush,
  ) => {
    const { start, end } = resolveBrushIndices(prevBrush ?? prevInitial, prevRows.length);
    const startDate = String(prevRows[start]?.date ?? "");
    const endDate = String(prevRows[end]?.date ?? "");
    return brushRangeForDates(
      nextRows as unknown as Array<Record<string, unknown>>,
      startDate,
      endDate,
    );
  };

  const toggleCountry = (code: CountryCode) => {
    const nextSet = new Set(selectedCodes);
    if (nextSet.has(code)) {
      if (nextSet.size <= 1) return;
      nextSet.delete(code);
    } else {
      nextSet.add(code);
    }
    const nextVisible = orderedUniverse(nextSet);
    const nextData = buildMultiCountryRankChartData(cadence, nextVisible);
    setBrushRange(mapBrushPreservingDates(nextData, chartData, brushRange, initialBrush));
    setSelectedCodes(nextVisible);
  };

  const selectAllCountries = () => {
    const nextVisible = orderedUniverse(new Set(COUNTRIES.map((c) => c.code)));
    const nextData = buildMultiCountryRankChartData(cadence, nextVisible);
    setBrushRange(mapBrushPreservingDates(nextData, chartData, brushRange, initialBrush));
    setSelectedCodes(nextVisible);
  };

  const rankAxisTicks = useMemo(
    () => Array.from({ length: FRANCE_RANK_PANEL_SIZE }, (_, i) => i + 1),
    [],
  );

  const { start: rankBs, end: rankBe } = resolveBrushIndices(brushRange ?? initialBrush, chartData.length);
  const rankVisibleDates = useMemo(
    () => chartData.slice(rankBs, rankBe + 1).map((r) => String(r.date)),
    [chartData, rankBs, rankBe],
  );
  const rankSpanDays = useMemo(() => {
    if (rankVisibleDates.length < 2) return 0;
    return daySpanUtc(rankVisibleDates[0], rankVisibleDates[rankVisibleDates.length - 1]);
  }, [rankVisibleDates]);
  const rankXStart = rankVisibleDates[0] ?? "";
  const rankXEnd = rankVisibleDates[rankVisibleDates.length - 1] ?? "";
  const rankXTicks = useMemo(
    () =>
      buildAdaptiveXTickDates(
        rankVisibleDates,
        adaptiveTickTargetCount(rankSpanDays),
        rankSpanDays,
        rankXStart,
        rankXEnd,
        df,
      ),
    [rankVisibleDates, rankSpanDays, rankXStart, rankXEnd, df],
  );

  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-border bg-card shadow-soft overflow-x-clip">
      <div className="px-4 py-4 border-b border-border/70 bg-gradient-to-r from-[hsl(var(--paper-deep))] to-[hsl(var(--accent)/0.08)]">
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-1">
          {t("chart.franceRank.tiny")}
        </p>
        <h3 className="font-serif text-lg md:text-xl leading-tight">{t("chart.franceRank.title")}</h3>
        <p className="text-[12px] text-muted-foreground mt-1.5 max-w-3xl leading-snug">
          {t("chart.franceRank.subtitle")}
        </p>

        <div className="mt-3 space-y-3">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground shrink-0">
                {t("chart.franceRank.countriesLabel")}
              </p>
              <button
                type="button"
                onClick={selectAllCountries}
                className="h-7 px-2 rounded-md border border-border/80 bg-background/60 text-[10px] font-medium text-muted-foreground hover:bg-accent/40 hover:text-foreground"
              >
                {t("chart.franceRank.selectAllCountries")}
              </button>
            </div>
            <div
              className="flex flex-wrap gap-1"
              role="group"
              aria-label={t("chart.franceRank.countriesLabel")}
            >
              {COUNTRIES.map((c) => {
                const on = visibleCountries.includes(c.code);
                return (
                  <button
                    key={c.code}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleCountry(c.code)}
                    className={cn(
                      "h-8 px-2 rounded-md border text-[11px] font-medium transition-colors inline-flex items-center gap-1",
                      on
                        ? "border-foreground/40 bg-foreground/10 text-foreground"
                        : "border-border/80 bg-background/60 text-muted-foreground hover:bg-accent/40 hover:text-foreground",
                    )}
                  >
                    <span aria-hidden>{c.flag}</span>
                    <span>{displayCountryName(c.code, locale)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-1 border-t border-border/50">
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground shrink-0">
              {t("chart.franceRank.cadenceLabel")}
            </p>
            <div
              className="flex flex-wrap gap-1"
              role="group"
              aria-label={t("chart.franceRank.cadenceLabel")}
            >
              {CADENCES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cadence === c}
                  onClick={() => {
                    const nextSeries = buildMultiCountryRankChartData(c, visibleCountries);
                    const mapped = mapBrushPreservingDates(nextSeries, chartData, brushRange, initialBrush);
                    setCadence(c);
                    setBrushRange(mapped);
                  }}
                  className={cn(
                    "h-8 px-2.5 rounded-md border text-[11px] font-medium transition-colors",
                    cadence === c
                      ? "border-foreground/40 bg-foreground/10 text-foreground"
                      : "border-border/80 bg-background/60 text-muted-foreground hover:bg-accent/40 hover:text-foreground",
                  )}
                >
                  {t(cadenceLabelKey(c))}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="px-3 pt-2 pb-1">
        <p className="text-[11px] text-muted-foreground leading-snug">{t("chart.franceRank.note")}</p>
      </div>

      <div className="px-2 pb-3" style={{ height: "max(480px, min(70dvh, 820px))" }}>
        <ResponsiveContainer width="100%" height="100%" minHeight={480}>
          <LineChart data={chartData} margin={{ top: 8, right: 14, bottom: 28, left: 4 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="date"
              ticks={rankXTicks}
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              tickFormatter={(d) =>
                typeof d === "string"
                  ? adaptiveTickLabel(d, rankSpanDays, rankXStart, rankXEnd, df)
                  : String(d)
              }
              minTickGap={28}
            />
            <YAxis
              domain={[1, Math.max(1, FRANCE_RANK_PANEL_SIZE)]}
              ticks={rankAxisTicks}
              allowDecimals={false}
              tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
              label={{
                value: t("chart.franceRank.yLabel"),
                angle: -90,
                position: "insideLeft",
                offset: 8,
                style: { fill: "hsl(var(--muted-foreground))", fontSize: 10 },
              }}
            />
            <Tooltip
              content={<RankTooltip panelSize={FRANCE_RANK_PANEL_SIZE} />}
              wrapperStyle={{ outline: "none" }}
            />
            <Legend
              wrapperStyle={{ fontSize: 11, paddingTop: 4 }}
              formatter={(value) => <span className="text-muted-foreground">{value}</span>}
            />
            {visibleCountries.map((code) => (
              <Line
                key={code}
                type="stepAfter"
                dataKey={plotRankDataKey(code)}
                name={`${COUNTRY_BY_CODE[code].flag} ${displayCountryName(code, locale)}`}
                stroke={COUNTRY_CHART_COLOR[code]}
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />
            ))}
            <Brush
              dataKey="date"
              height={24}
              stroke="hsl(var(--muted-foreground))"
              travellerWidth={8}
              tickFormatter={(d) => df(String(d), "d MMM yy")}
              startIndex={(brushRange ?? initialBrush).startIndex}
              endIndex={(brushRange ?? initialBrush).endIndex}
              onChange={(r) => {
                if (
                  r &&
                  typeof r.startIndex === "number" &&
                  typeof r.endIndex === "number" &&
                  Number.isFinite(r.startIndex) &&
                  Number.isFinite(r.endIndex)
                ) {
                  setBrushRange({ startIndex: r.startIndex, endIndex: r.endIndex });
                }
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="relative z-[1] px-4 pt-3 pb-below-chart-ui border-t border-border/70 bg-paper-deep/15">
        <p className="text-[11px] text-muted-foreground leading-relaxed">{t("chart.franceRank.readBody")}</p>
      </div>
    </div>
  );
}
