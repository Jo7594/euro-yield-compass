import { useMemo, useState } from "react";
import { format, parseISO, subYears } from "date-fns";
import type { TooltipProps } from "recharts";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  collectNumericFromRows,
  paddedDomain,
  type BrushIndexRange,
} from "@/lib/chartBrush";
import { CoarseBrushNavigator } from "@/components/chart/CoarseBrushNavigator";
import {
  adaptiveTickLabel,
  adaptiveTickTargetCount,
  buildAdaptiveXTickDates,
  daySpanUtc,
} from "@/lib/chartTimeAxis";
import { rowsForBrushWindow } from "@/lib/chartWindowResample";
import { useAppStore } from "@/store/useAppStore";
import type { CountryCode } from "@/data/countries";
import { COUNTRIES } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { BY_DATE, DATES, FIRST_DATE, nearestDate } from "@/data/yields";
import { downsampleRows, nearestSampledDate } from "@/lib/chartSampling";
import { COUNTRY_CHART_COLOR } from "@/lib/countryChartStyles";
import { cn } from "@/lib/utils";
import {
  ChartPanelSettings,
  resolveAxisDomain,
  type AxisDomainOverride,
} from "@/components/chart/ChartPanelSettings";
import { OneYearHallOfFame } from "@/components/chart/OneYearHallOfFame";

const MAX_OVERVIEW_POINTS = 750;

const ONE_YEAR_CHANGE_TICKS_BP = [
  -2000, -1000, -500, -200, -100, -50, -20, -10, 0, 10, 20, 50, 100, 200, 500, 1000, 2000,
];

function toSignedLogBp(v: number): number {
  if (!Number.isFinite(v) || v === 0) return 0;
  return Math.sign(v) * Math.log10(1 + Math.abs(v));
}

function fromSignedLogBp(v: number): number {
  if (!Number.isFinite(v) || v === 0) return 0;
  return Math.sign(v) * (10 ** Math.abs(v) - 1);
}

function OneYearChangeTooltip({
  active,
  label,
  payload,
  focusCode,
}: TooltipProps<number, string> & { focusCode: CountryCode | null }) {
  const t = useT();
  const df = useDf();
  if (!active || !payload?.length) return null;

  const rows = [...payload]
    .filter((p) => p.value != null && p.dataKey != null)
    .map((p) => ({ ...p, actualBp: fromSignedLogBp(Number(p.value)) }))
    .sort((a, b) => {
      if (focusCode) {
        const ak = String(a.dataKey);
        const bk = String(b.dataKey);
        if (ak === focusCode && bk !== focusCode) return -1;
        if (bk === focusCode && ak !== focusCode) return 1;
      }
      return b.actualBp - a.actualBp;
    });

  const labelStr = typeof label === "string" ? label : String(label ?? "");
  const title =
    labelStr && /^\d{4}-\d{2}-\d{2}/.test(labelStr)
      ? df(labelStr.slice(0, 10), "d MMM yyyy")
      : labelStr;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-elevated text-[11px] max-w-[300px]">
      <p className="font-medium tabular-nums text-foreground mb-2 pb-2 border-b border-border">
        {title}
        {t("chart.oneYear.tooltipSuffix")}
      </p>
      <ul className="space-y-1.5 m-0 p-0 list-none">
        {rows.map((p) => {
          const color = typeof p.color === "string" ? p.color : "hsl(var(--foreground))";
          const prefix = p.actualBp > 0 ? "+" : "";
          return (
            <li key={String(p.dataKey)} className="flex items-baseline justify-between gap-3 min-w-0">
              <span style={{ color }} className="truncate min-w-0">
                {p.name}
              </span>
              <span className="tabular-nums font-medium shrink-0" style={{ color }}>
                {prefix}
                {p.actualBp.toFixed(0)} bp
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function OneYearYieldChangeSignedLog() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const cursorDate = useAppStore((s) => s.date);
  const [focusCode, setFocusCode] = useState<CountryCode | null>(null);
  const [brushRange, setBrushRange] = useState<BrushIndexRange>(null);
  const [axisOverride, setAxisOverride] = useState<AxisDomainOverride>({ min: "", max: "" });
  const countryKeys = useMemo(() => COUNTRIES.map((c) => c.code), []);

  const { series, maxAbsBp } = useMemo(() => {
    const rows: Array<Record<string, string | number | null>> = [];
    let maxAbs = 0;

    for (const date of DATES) {
      const oneYearBefore = format(subYears(parseISO(date), 1), "yyyy-MM-dd");
      if (oneYearBefore < FIRST_DATE) continue;

      const baseDate = nearestDate(oneYearBefore);
      const current = BY_DATE.get(date);
      const base = BY_DATE.get(baseDate);
      if (!current || !base) continue;

      const row: Record<string, string | number | null> = { date };
      for (const c of COUNTRIES) {
        const currentYield = current.get(c.code);
        const baseYield = base.get(c.code);
        if (currentYield == null || baseYield == null) {
          row[c.code] = null;
          continue;
        }

        const changeBp = (currentYield - baseYield) * 100;
        maxAbs = Math.max(maxAbs, Math.abs(changeBp));
        row[c.code] = toSignedLogBp(changeBp);
      }
      rows.push(row);
    }

    return { series: rows, maxAbsBp: Math.max(100, Math.ceil(maxAbs / 100) * 100) };
  }, []);
  const chartSeries = useMemo(() => downsampleRows(series, MAX_OVERVIEW_POINTS), [series]);
  const mainData = useMemo(
    () => rowsForBrushWindow(series, chartSeries, brushRange, MAX_OVERVIEW_POINTS),
    [series, chartSeries, brushRange],
  );

  const fullSymlogDomain = useMemo<[number, number]>(
    () => [toSignedLogBp(-maxAbsBp), toSignedLogBp(maxAbsBp)],
    [maxAbsBp],
  );

  const yDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, mainData.length - 1);
    const vals = collectNumericFromRows(
      mainData as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!vals.length) return fullSymlogDomain;
    return paddedDomain(vals, 0.12);
  }, [mainData, countryKeys, fullSymlogDomain]);
  const yDisplayDomain = useMemo(
    () => resolveAxisDomain(yDomain, axisOverride),
    [yDomain, axisOverride],
  );

  const yTicks = useMemo(() => {
    const [lo, hi] = yDisplayDomain;
    return ONE_YEAR_CHANGE_TICKS_BP.map((tick) => toSignedLogBp(tick)).filter(
      (t) => t >= lo && t <= hi,
    );
  }, [yDisplayDomain]);

  const cursorX = useMemo(
    () => nearestSampledDate(mainData, nearestDate(cursorDate)),
    [mainData, cursorDate],
  );

  const visibleDates = useMemo(() => mainData.map((r) => String(r.date)), [mainData]);
  const spanDays = useMemo(() => {
    if (visibleDates.length < 2) return 0;
    return daySpanUtc(visibleDates[0], visibleDates[visibleDates.length - 1]);
  }, [visibleDates]);
  const xViewStart = visibleDates[0] ?? "";
  const xViewEnd = visibleDates[visibleDates.length - 1] ?? "";
  const mainXTicks = useMemo(
    () =>
      buildAdaptiveXTickDates(
        visibleDates,
        adaptiveTickTargetCount(spanDays),
        spanDays,
        xViewStart,
        xViewEnd,
        df,
      ),
    [visibleDates, spanDays, xViewStart, xViewEnd, df],
  );

  const orderedCountries = useMemo(() => {
    if (!focusCode) return COUNTRIES;
    const hit = COUNTRIES.find((c) => c.code === focusCode);
    if (!hit) return COUNTRIES;
    return [...COUNTRIES.filter((c) => c.code !== focusCode), hit];
  }, [focusCode]);

  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-border bg-card shadow-soft overflow-x-clip">
      <div className="px-4 py-3 border-b border-border/70 bg-paper-deep/20">
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-1">
          {t("chart.oneYear.tiny")}
        </p>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-serif text-lg md:text-xl leading-tight">{t("chart.oneYear.title")}</h3>
            <p className="text-[12px] text-muted-foreground mt-1">{t("chart.oneYear.subtitle")}</p>
          </div>
          <ChartPanelSettings
            title={t("chart.oneYear.title")}
            value={axisOverride}
            onChange={setAxisOverride}
            onReset={() => setAxisOverride({ min: "", max: "" })}
          />
        </div>
      </div>

      <div className="px-2 pt-2 pb-1">
        <div className="rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.oneYear.noteTitle")}
          </p>
          <p className="text-[11px] text-muted-foreground mt-1">{t("chart.oneYear.noteBody")}</p>
        </div>
      </div>

      <div className="px-3 pb-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:flex-wrap">
        <span className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground shrink-0">
          {t("chart.oneYear.highlightLabel")}
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setFocusCode(null)}
            aria-pressed={focusCode === null}
            className={cn(
              "h-8 px-2.5 rounded-md border text-[11px] font-medium transition-colors",
              focusCode === null
                ? "border-foreground bg-foreground text-background shadow-soft"
                : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-border-strong",
            )}
          >
            {t("chart.oneYear.allLines")}
          </button>
          {COUNTRIES.map((c) => {
            const active = focusCode === c.code;
            return (
              <button
                key={c.code}
                type="button"
                onClick={() => setFocusCode(active ? null : c.code)}
                aria-pressed={active}
                className={cn(
                  "h-8 inline-flex items-center gap-1.5 px-2 rounded-md border text-[11px] font-medium transition-colors",
                  active
                    ? "border-foreground bg-foreground/10 text-foreground ring-2 ring-foreground/25 shadow-soft"
                    : "border-border bg-card text-muted-foreground hover:text-foreground hover:border-border-strong",
                )}
              >
                <span className="text-[14px] leading-none" aria-hidden>
                  {c.flag}
                </span>
                <span className="truncate max-w-[7rem] sm:max-w-[9rem]">
                  {displayCountryName(c.code, locale)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-2 pb-3" style={{ height: "max(560px, min(76dvh, 1000px))" }}>
        <ResponsiveContainer width="100%" height="100%" minHeight={560}>
          <LineChart data={mainData} margin={{ top: 8, right: 12, bottom: 30, left: 2 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="date"
              ticks={mainXTicks}
              tickFormatter={(d) =>
                typeof d === "string"
                  ? adaptiveTickLabel(d, spanDays, xViewStart, xViewEnd, df)
                  : ""
              }
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              minTickGap={28}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={9}
              tickLine={false}
              axisLine={false}
              allowDataOverflow
              width={50}
              domain={yDisplayDomain}
              ticks={yTicks.length >= 3 ? yTicks : undefined}
              tickFormatter={(v) => `${Math.round(fromSignedLogBp(Number(v)))}bp`}
            />
            <Tooltip content={(props) => <OneYearChangeTooltip {...props} focusCode={focusCode} />} />
            <Legend wrapperStyle={{ fontSize: 9, paddingTop: 2 }} />
            <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.55} />
            <ReferenceLine
              x={cursorX}
              stroke="hsl(var(--foreground))"
              strokeOpacity={0.35}
              strokeDasharray="3 3"
            />
            {orderedCountries.map((c) => {
              const isFocus = focusCode === c.code;
              const isDimmed = focusCode != null && !isFocus;
              return (
                <Line
                  key={`one-year-change-${c.code}`}
                  type="linear"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={isFocus ? 3.2 : isDimmed ? 1.1 : 1.45}
                  strokeOpacity={isFocus ? 1 : isDimmed ? 0.28 : 0.88}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
        <CoarseBrushNavigator
          navigatorData={chartSeries as Array<Record<string, unknown>>}
          brushRange={brushRange}
          onBrushChange={setBrushRange}
        />
      </div>

      <OneYearHallOfFame />

      <div className="px-3 pb-below-chart-ui">
        <div className="relative z-[1] max-w-4xl rounded-xl border border-border/70 bg-paper-deep/25 px-3.5 py-3 text-left shadow-soft">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {t("chart.oneYear.readTitle")}
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/80">
            {t("chart.oneYear.readBody")}
          </p>
        </div>
      </div>
    </div>
  );
}
