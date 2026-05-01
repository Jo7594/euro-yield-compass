import { useMemo, useState } from "react";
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
import { useAppStore } from "@/store/useAppStore";
import { COUNTRIES } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { buildMultiCountryDailySeries } from "@/data/yields";
import { downsampleRows, nearestSampledDate } from "@/lib/chartSampling";
import { COUNTRY_CHART_COLOR } from "@/lib/countryChartStyles";
import { rankCountriesByYieldAtDate } from "@/lib/finance";
import {
  buildNiceBpTicks,
  buildYieldPctTicks,
  collectNumericFromRows,
  paddedDomain,
  type BrushIndexRange,
} from "@/lib/chartBrush";
import { CompactTimelineStrip } from "@/components/timeline/CompactTimelineStrip";
import {
  ChartPanelSettings,
  resolveAxisDomain,
  type AxisDomainOverride,
} from "@/components/chart/ChartPanelSettings";
import { CoarseBrushNavigator } from "@/components/chart/CoarseBrushNavigator";
import {
  adaptiveTickLabel,
  adaptiveTickTargetCount,
  buildAdaptiveXTickDates,
  daySpanUtc,
} from "@/lib/chartTimeAxis";
import { rowsForBrushWindow } from "@/lib/chartWindowResample";

const MAX_OVERVIEW_POINTS = 650;

function SortedYieldTooltip({ active, label, payload }: TooltipProps<number, string>) {
  const df = useDf();
  if (!active || !payload?.length) return null;

  const rows = [...payload]
    .filter((p) => p.value != null && p.dataKey != null)
    .sort((a, b) => Number(b.value) - Number(a.value));

  const labelStr = typeof label === "string" ? label : String(label ?? "");
  const title =
    labelStr && /^\d{4}-\d{2}-\d{2}/.test(labelStr)
      ? df(labelStr.slice(0, 10), "d MMM yyyy")
      : labelStr;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-elevated text-[11px] max-w-[280px]">
      <p className="font-medium tabular-nums text-foreground mb-2 pb-2 border-b border-border">
        {title}
      </p>
      <ul className="space-y-1.5 m-0 p-0 list-none">
        {rows.map((p) => {
          const v = Number(p.value);
          const pct = Number.isFinite(v) ? `${v.toFixed(2)}%` : "—";
          const color = typeof p.color === "string" ? p.color : "hsl(var(--foreground))";
          return (
            <li key={String(p.dataKey)} className="flex items-baseline justify-between gap-3 min-w-0">
              <span style={{ color }} className="truncate min-w-0">
                {p.name}
              </span>
              <span className="tabular-nums font-medium shrink-0" style={{ color }}>
                {pct}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SortedSpreadTooltip({ active, label, payload }: TooltipProps<number, string>) {
  const t = useT();
  const df = useDf();
  if (!active || !payload?.length) return null;

  const rows = [...payload]
    .filter((p) => p.value != null && p.dataKey != null)
    .sort((a, b) => Number(b.value) - Number(a.value));

  const labelStr = typeof label === "string" ? label : String(label ?? "");
  const title =
    labelStr && /^\d{4}-\d{2}-\d{2}/.test(labelStr)
      ? df(labelStr.slice(0, 10), "d MMM yyyy")
      : labelStr;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-elevated text-[11px] max-w-[280px]">
      <p className="font-medium tabular-nums text-foreground mb-2 pb-2 border-b border-border">
        {title}
        {t("chart.tooltip.spreadVsDE")}
      </p>
      <ul className="space-y-1.5 m-0 p-0 list-none">
        {rows.map((p) => {
          const v = Number(p.value);
          const bps = Number.isFinite(v) ? `${v.toFixed(0)} bp` : "—";
          const color = typeof p.color === "string" ? p.color : "hsl(var(--foreground))";
          return (
            <li key={String(p.dataKey)} className="flex items-baseline justify-between gap-3 min-w-0">
              <span style={{ color }} className="truncate min-w-0">
                {p.name}
              </span>
              <span className="tabular-nums font-medium shrink-0" style={{ color }}>
                {bps}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const YIELD_SIGNED_LOG_TICKS_PCT = [-1, -0.5, -0.2, -0.1, 0, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 40];
const SPREAD_LOG_TICKS_BP = [-2000, -1000, -500, -200, -100, -50, -20, -10, 0, 10, 20, 50, 100, 200, 500, 1000, 2000];

function toSignedLogPct(v: number): number {
  if (!Number.isFinite(v) || v === 0) return 0;
  return Math.sign(v) * Math.log10(1 + Math.abs(v));
}

function fromSignedLogPct(v: number): number {
  if (!Number.isFinite(v) || v === 0) return 0;
  return Math.sign(v) * (10 ** Math.abs(v) - 1);
}

function toSignedLogBp(v: number): number {
  if (!Number.isFinite(v) || v === 0) return 0;
  return Math.sign(v) * Math.log10(1 + Math.abs(v));
}

function fromSignedLogBp(v: number): number {
  if (!Number.isFinite(v) || v === 0) return 0;
  return Math.sign(v) * (10 ** Math.abs(v) - 1);
}

function SortedSpreadLogTooltip({ active, label, payload }: TooltipProps<number, string>) {
  const t = useT();
  const df = useDf();
  if (!active || !payload?.length) return null;

  const rows = [...payload]
    .filter((p) => p.value != null && p.dataKey != null)
    .map((p) => ({ ...p, actualBp: fromSignedLogBp(Number(p.value)) }))
    .sort((a, b) => b.actualBp - a.actualBp);

  const labelStr = typeof label === "string" ? label : String(label ?? "");
  const title =
    labelStr && /^\d{4}-\d{2}-\d{2}/.test(labelStr)
      ? df(labelStr.slice(0, 10), "d MMM yyyy")
      : labelStr;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-elevated text-[11px] max-w-[280px]">
      <p className="font-medium tabular-nums text-foreground mb-2 pb-2 border-b border-border">
        {title}
        {t("chart.tooltip.spreadVsDELog")}
      </p>
      <ul className="space-y-1.5 m-0 p-0 list-none">
        {rows.map((p) => {
          const bps = Number.isFinite(p.actualBp) ? `${p.actualBp.toFixed(0)} bp` : "—";
          const color = typeof p.color === "string" ? p.color : "hsl(var(--foreground))";
          return (
            <li key={String(p.dataKey)} className="flex items-baseline justify-between gap-3 min-w-0">
              <span style={{ color }} className="truncate min-w-0">
                {p.name}
              </span>
              <span className="tabular-nums font-medium shrink-0" style={{ color }}>
                {bps}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SortedYieldSignedLogTooltip({ active, label, payload }: TooltipProps<number, string>) {
  const t = useT();
  const df = useDf();
  if (!active || !payload?.length) return null;

  const rows = [...payload]
    .filter((p) => p.value != null && p.dataKey != null)
    .map((p) => ({ ...p, actualPct: fromSignedLogPct(Number(p.value)) }))
    .sort((a, b) => b.actualPct - a.actualPct);

  const labelStr = typeof label === "string" ? label : String(label ?? "");
  const title =
    labelStr && /^\d{4}-\d{2}-\d{2}/.test(labelStr)
      ? df(labelStr.slice(0, 10), "d MMM yyyy")
      : labelStr;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-elevated text-[11px] max-w-[280px]">
      <p className="font-medium tabular-nums text-foreground mb-2 pb-2 border-b border-border">
        {title}
        {t("chart.tooltip.yieldSymlog")}
      </p>
      <ul className="space-y-1.5 m-0 p-0 list-none">
        {rows.map((p) => {
          const pct = Number.isFinite(p.actualPct) ? `${p.actualPct.toFixed(2)}%` : "—";
          const color = typeof p.color === "string" ? p.color : "hsl(var(--foreground))";
          return (
            <li key={String(p.dataKey)} className="flex items-baseline justify-between gap-3 min-w-0">
              <span style={{ color }} className="truncate min-w-0">
                {p.name}
              </span>
              <span className="tabular-nums font-medium shrink-0" style={{ color }}>
                {pct}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function AllCountriesYieldChart() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const date = useAppStore((s) => s.date);
  const countryKeys = useMemo(() => COUNTRIES.map((c) => c.code), []);
  const [yieldBrushRange, setYieldBrushRange] = useState<BrushIndexRange>(null);
  const [logBrushRange, setLogBrushRange] = useState<BrushIndexRange>(null);
  const [spreadBrushRange, setSpreadBrushRange] = useState<BrushIndexRange>(null);
  const [spreadLogBrushRange, setSpreadLogBrushRange] = useState<BrushIndexRange>(null);
  const [yieldAxis, setYieldAxis] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [logAxis, setLogAxis] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [spreadAxis, setSpreadAxis] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [spreadLogAxis, setSpreadLogAxis] = useState<AxisDomainOverride>({ min: "", max: "" });

  const yieldRanking = useMemo(() => rankCountriesByYieldAtDate(date), [date]);

  const series = useMemo(() => buildMultiCountryDailySeries(), []);
  const chartSeries = useMemo(() => downsampleRows(series, MAX_OVERVIEW_POINTS), [series]);

  const yieldMainData = useMemo(
    () => rowsForBrushWindow(series, chartSeries, yieldBrushRange, MAX_OVERVIEW_POINTS),
    [series, chartSeries, yieldBrushRange],
  );
  const logMainData = useMemo(() => {
    const base = rowsForBrushWindow(series, chartSeries, logBrushRange, MAX_OVERVIEW_POINTS);
    return base.map((r) => {
      const out: Record<string, number | string | null> = { date: r.date };
      for (const c of COUNTRIES) {
        const v = r[c.code];
        out[c.code] = typeof v === "number" ? toSignedLogPct(v) : null;
      }
      return out;
    });
  }, [series, chartSeries, logBrushRange]);
  const spreadMainData = useMemo(() => {
    const base = rowsForBrushWindow(series, chartSeries, spreadBrushRange, MAX_OVERVIEW_POINTS);
    return base.map((r) => {
      const bund = typeof r.DE === "number" ? r.DE : null;
      const out: Record<string, number | string | null> = { date: r.date };
      for (const c of COUNTRIES) {
        const y = r[c.code];
        out[c.code] = typeof y === "number" && bund != null ? (y - bund) * 100 : null;
      }
      return out;
    });
  }, [series, chartSeries, spreadBrushRange]);
  const spreadLogMainData = useMemo(() => {
    const base = rowsForBrushWindow(series, chartSeries, spreadLogBrushRange, MAX_OVERVIEW_POINTS);
    return base.map((r) => {
      const bund = typeof r.DE === "number" ? r.DE : null;
      const out: Record<string, number | string | null> = { date: r.date };
      for (const c of COUNTRIES) {
        const y = r[c.code];
        const bp = typeof y === "number" && bund != null ? (y - bund) * 100 : null;
        out[c.code] = typeof bp === "number" ? toSignedLogBp(bp) : null;
      }
      return out;
    });
  }, [series, chartSeries, spreadLogBrushRange]);

  const visibleYieldDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, yieldMainData.length - 1);
    const values = collectNumericFromRows(
      yieldMainData as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!values.length) return [-1, 40];
    return paddedDomain(values, 0.12);
  }, [yieldMainData, countryKeys]);
  const visibleYieldDisplayDomain = useMemo(
    () => resolveAxisDomain(visibleYieldDomain, yieldAxis),
    [visibleYieldDomain, yieldAxis],
  );
  const visibleYieldTicks = useMemo(
    () => buildYieldPctTicks(visibleYieldDisplayDomain[0], visibleYieldDisplayDomain[1]),
    [visibleYieldDisplayDomain],
  );

  const yieldVisibleDates = useMemo(
    () => yieldMainData.map((r) => String(r.date)),
    [yieldMainData],
  );
  const yieldSpanDays = useMemo(() => {
    if (yieldVisibleDates.length < 2) return 0;
    return daySpanUtc(yieldVisibleDates[0], yieldVisibleDates[yieldVisibleDates.length - 1]);
  }, [yieldVisibleDates]);
  const yieldXViewStart = yieldVisibleDates[0] ?? "";
  const yieldXViewEnd = yieldVisibleDates[yieldVisibleDates.length - 1] ?? "";
  const yieldMainXTicks = useMemo(
    () =>
      buildAdaptiveXTickDates(
        yieldVisibleDates,
        adaptiveTickTargetCount(yieldSpanDays),
        yieldSpanDays,
        yieldXViewStart,
        yieldXViewEnd,
        df,
      ),
    [yieldVisibleDates, yieldSpanDays, yieldXViewStart, yieldXViewEnd, df],
  );

  const visibleLogDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, logMainData.length - 1);
    const values = collectNumericFromRows(
      logMainData as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!values.length) return [toSignedLogPct(-1), toSignedLogPct(40)];
    return paddedDomain(values, 0.12);
  }, [logMainData, countryKeys]);
  const visibleLogDisplayDomain = useMemo(
    () => resolveAxisDomain(visibleLogDomain, logAxis),
    [visibleLogDomain, logAxis],
  );
  const visibleLogTicks = useMemo(() => {
    const [min, max] = visibleLogDisplayDomain;
    return YIELD_SIGNED_LOG_TICKS_PCT
      .map((tick) => toSignedLogPct(tick))
      .filter((tick) => tick >= min && tick <= max);
  }, [visibleLogDisplayDomain]);

  const logVisibleDates = useMemo(
    () => logMainData.map((r) => String(r.date)),
    [logMainData],
  );
  const logSpanDays = useMemo(() => {
    if (logVisibleDates.length < 2) return 0;
    return daySpanUtc(logVisibleDates[0], logVisibleDates[logVisibleDates.length - 1]);
  }, [logVisibleDates]);
  const logXViewStart = logVisibleDates[0] ?? "";
  const logXViewEnd = logVisibleDates[logVisibleDates.length - 1] ?? "";
  const logMainXTicks = useMemo(
    () =>
      buildAdaptiveXTickDates(
        logVisibleDates,
        adaptiveTickTargetCount(logSpanDays),
        logSpanDays,
        logXViewStart,
        logXViewEnd,
        df,
      ),
    [logVisibleDates, logSpanDays, logXViewStart, logXViewEnd, df],
  );

  const visibleSpreadDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, spreadMainData.length - 1);
    const values = collectNumericFromRows(
      spreadMainData as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!values.length) return [-200, 200];
    return paddedDomain(values, 0.12);
  }, [spreadMainData, countryKeys]);
  const visibleSpreadDisplayDomain = useMemo(
    () => resolveAxisDomain(visibleSpreadDomain, spreadAxis),
    [visibleSpreadDomain, spreadAxis],
  );
  const visibleSpreadTicks = useMemo(
    () => buildNiceBpTicks(visibleSpreadDisplayDomain[0], visibleSpreadDisplayDomain[1]),
    [visibleSpreadDisplayDomain],
  );

  const spreadVisibleDates = useMemo(
    () => spreadMainData.map((r) => String(r.date)),
    [spreadMainData],
  );
  const spreadSpanDays = useMemo(() => {
    if (spreadVisibleDates.length < 2) return 0;
    return daySpanUtc(spreadVisibleDates[0], spreadVisibleDates[spreadVisibleDates.length - 1]);
  }, [spreadVisibleDates]);
  const spreadXViewStart = spreadVisibleDates[0] ?? "";
  const spreadXViewEnd = spreadVisibleDates[spreadVisibleDates.length - 1] ?? "";
  const spreadMainXTicks = useMemo(
    () =>
      buildAdaptiveXTickDates(
        spreadVisibleDates,
        adaptiveTickTargetCount(spreadSpanDays),
        spreadSpanDays,
        spreadXViewStart,
        spreadXViewEnd,
        df,
      ),
    [spreadVisibleDates, spreadSpanDays, spreadXViewStart, spreadXViewEnd, df],
  );

  const visibleSpreadLogDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, spreadLogMainData.length - 1);
    const values = collectNumericFromRows(
      spreadLogMainData as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!values.length) return [toSignedLogBp(-2000), toSignedLogBp(2000)];
    return paddedDomain(values, 0.12);
  }, [spreadLogMainData, countryKeys]);
  const visibleSpreadLogDisplayDomain = useMemo(
    () => resolveAxisDomain(visibleSpreadLogDomain, spreadLogAxis),
    [visibleSpreadLogDomain, spreadLogAxis],
  );
  const visibleSpreadLogTicks = useMemo(() => {
    const [lo, hi] = visibleSpreadLogDisplayDomain;
    return SPREAD_LOG_TICKS_BP.map((tick) => toSignedLogBp(tick)).filter((t) => t >= lo && t <= hi);
  }, [visibleSpreadLogDisplayDomain]);

  const spreadLogVisibleDates = useMemo(
    () => spreadLogMainData.map((r) => String(r.date)),
    [spreadLogMainData],
  );
  const spreadLogSpanDays = useMemo(() => {
    if (spreadLogVisibleDates.length < 2) return 0;
    return daySpanUtc(
      spreadLogVisibleDates[0],
      spreadLogVisibleDates[spreadLogVisibleDates.length - 1],
    );
  }, [spreadLogVisibleDates]);
  const spreadLogXViewStart = spreadLogVisibleDates[0] ?? "";
  const spreadLogXViewEnd = spreadLogVisibleDates[spreadLogVisibleDates.length - 1] ?? "";
  const spreadLogMainXTicks = useMemo(
    () =>
      buildAdaptiveXTickDates(
        spreadLogVisibleDates,
        adaptiveTickTargetCount(spreadLogSpanDays),
        spreadLogSpanDays,
        spreadLogXViewStart,
        spreadLogXViewEnd,
        df,
      ),
    [spreadLogVisibleDates, spreadLogSpanDays, spreadLogXViewStart, spreadLogXViewEnd, df],
  );

  const yieldCursorX = useMemo(() => nearestSampledDate(yieldMainData, date), [yieldMainData, date]);
  const logCursorX = useMemo(() => nearestSampledDate(logMainData, date), [logMainData, date]);
  const spreadCursorX = useMemo(
    () => nearestSampledDate(spreadMainData, date),
    [spreadMainData, date],
  );
  const spreadLogCursorX = useMemo(
    () => nearestSampledDate(spreadLogMainData, date),
    [spreadLogMainData, date],
  );

  /* Pas d'overflow-hidden : Recharts 3 dessine via un inner « zero-size + overflow visible » ; hidden ferait disparaître le graphique. */
  return (
    <div className="flex w-full min-w-0 flex-col rounded-xl border border-border bg-card shadow-soft overflow-x-clip">
      <div className="px-3 sm:px-4 pt-3 pb-2 shrink-0">
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-0.5">
          {t("chart.all.titleTiny")}
        </p>
        <h2 className="font-serif text-lg sm:text-xl md:text-2xl leading-tight tracking-tight">
          {t("chart.all.title")}
        </h2>
        <p className="mt-1 text-[11px] sm:text-[12px] text-muted-foreground max-w-2xl leading-snug">
          {t("chart.all.subtitle")}
        </p>

        <div className="mt-2 pt-2 border-t border-border/80">
          <p className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-1.5">
            {t("chart.all.rankHeader", { date: df(date, "d MMM yyyy") })}
          </p>
          <ul
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-1 m-0 p-0 list-none"
            role="list"
          >
            {yieldRanking.map((r) => (
              <li
                key={r.code}
                className="flex items-baseline gap-1 min-w-0 rounded border border-border/60 bg-paper-deep/30 px-1.5 py-1"
              >
                <span
                  className="tabular-nums text-[10px] font-medium text-muted-foreground w-3.5 shrink-0"
                  aria-hidden
                >
                  {r.rank}.
                </span>
                <span
                  className="text-[12px] leading-none shrink-0"
                  style={{ fontFamily: '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif' }}
                >
                  {r.flag}
                </span>
                <span className="font-medium text-[11px] truncate min-w-0">
                  {displayCountryName(r.code, locale)}
                </span>
                <span
                  className="tabular-nums text-[11px] font-semibold ml-auto shrink-0"
                  style={{ color: COUNTRY_CHART_COLOR[r.code] }}
                >
                  {r.yield.toFixed(2)}%
                </span>
              </li>
            ))}
          </ul>
          <CompactTimelineStrip />
        </div>
      </div>
      {/* Hauteur explicite : évite 0px + complète le mode overflow de Recharts 3 */}
      <div className="px-2 pt-2">
        <div className="flex items-center justify-end">
          <ChartPanelSettings
            title={t("chart.all.title")}
            value={yieldAxis}
            onChange={setYieldAxis}
            onReset={() => setYieldAxis({ min: "", max: "" })}
          />
        </div>
      </div>
      <div
        className="w-full shrink-0 px-2 pb-2 pt-0"
        style={{ height: "max(560px, min(76dvh, 1000px))" }}
      >
        <ResponsiveContainer width="100%" height="100%" minHeight={560}>
          <LineChart data={yieldMainData} margin={{ top: 4, right: 8, bottom: 30, left: 0 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="date"
              ticks={yieldMainXTicks}
              tickFormatter={(d) =>
                typeof d === "string"
                  ? adaptiveTickLabel(d, yieldSpanDays, yieldXViewStart, yieldXViewEnd, df)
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
              width={36}
              tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
              domain={visibleYieldDisplayDomain}
              ticks={visibleYieldTicks.length >= 3 ? visibleYieldTicks : undefined}
            />
            <Tooltip content={SortedYieldTooltip} />
            <Legend wrapperStyle={{ fontSize: 9, paddingTop: 2 }} />
            <ReferenceLine
              x={yieldCursorX}
              stroke="hsl(var(--foreground))"
              strokeOpacity={0.35}
              strokeDasharray="3 3"
            />
            {COUNTRIES.map((c) => (
              <Line
                key={c.code}
                type="linear"
                dataKey={c.code}
                name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                stroke={COUNTRY_CHART_COLOR[c.code]}
                strokeWidth={1.35}
                dot={false}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
        <CoarseBrushNavigator
          navigatorData={chartSeries as Array<Record<string, unknown>>}
          brushRange={yieldBrushRange}
          onBrushChange={setYieldBrushRange}
        />
      </div>

      <div className="px-2 pb-2">
        <div className="rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2 mb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {t("chart.all.symlogTitle")}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {t("chart.all.symlogBody")}
              </p>
            </div>
            <ChartPanelSettings
              title={t("chart.all.symlogTitle")}
              value={logAxis}
              onChange={setLogAxis}
              onReset={() => setLogAxis({ min: "", max: "" })}
            />
          </div>
        </div>
        <div style={{ height: "max(540px, min(72dvh, 920px))" }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={540}>
            <LineChart data={logMainData} margin={{ top: 4, right: 8, bottom: 30, left: 0 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="date"
                ticks={logMainXTicks}
                tickFormatter={(d) =>
                  typeof d === "string"
                    ? adaptiveTickLabel(d, logSpanDays, logXViewStart, logXViewEnd, df)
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
                width={42}
                domain={visibleLogDisplayDomain}
                ticks={visibleLogTicks.length >= 3 ? visibleLogTicks : undefined}
                tickFormatter={(v) => `${fromSignedLogPct(Number(v)).toFixed(1)}%`}
              />
              <Tooltip content={SortedYieldSignedLogTooltip} />
              <ReferenceLine
                x={logCursorX}
                stroke="hsl(var(--foreground))"
                strokeOpacity={0.35}
                strokeDasharray="3 3"
              />
              {COUNTRIES.map((c) => (
                <Line
                  key={`log-${c.code}`}
                  type="linear"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={1.25}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <CoarseBrushNavigator
            navigatorData={chartSeries as Array<Record<string, unknown>>}
            brushRange={logBrushRange}
            onBrushChange={setLogBrushRange}
          />
        </div>
      </div>

      <div className="px-2 pb-2">
        <div className="rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2 mb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {t("chart.all.spreadTitle")}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {t("chart.all.spreadBody")}
              </p>
            </div>
            <ChartPanelSettings
              title={t("chart.all.spreadTitle")}
              value={spreadAxis}
              onChange={setSpreadAxis}
              onReset={() => setSpreadAxis({ min: "", max: "" })}
            />
          </div>
        </div>
        <div style={{ height: "max(520px, min(68dvh, 860px))" }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={520}>
            <LineChart data={spreadMainData} margin={{ top: 4, right: 8, bottom: 30, left: 0 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="date"
                ticks={spreadMainXTicks}
                tickFormatter={(d) =>
                  typeof d === "string"
                    ? adaptiveTickLabel(d, spreadSpanDays, spreadXViewStart, spreadXViewEnd, df)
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
                width={44}
                tickFormatter={(v) => `${Math.round(Number(v))}bp`}
                domain={visibleSpreadDisplayDomain}
                ticks={visibleSpreadTicks}
              />
              <Tooltip content={SortedSpreadTooltip} />
              <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
              <ReferenceLine
                x={spreadCursorX}
                stroke="hsl(var(--foreground))"
                strokeOpacity={0.35}
                strokeDasharray="3 3"
              />
              {COUNTRIES.map((c) => (
                <Line
                  key={`spread-${c.code}`}
                  type="linear"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={1.25}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <CoarseBrushNavigator
            navigatorData={chartSeries as Array<Record<string, unknown>>}
            brushRange={spreadBrushRange}
            onBrushChange={setSpreadBrushRange}
          />
        </div>
      </div>

      <div className="px-2 pb-2">
        <div className="rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2 mb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {t("chart.all.spreadLogTitle")}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {t("chart.all.spreadLogBody")}
              </p>
            </div>
            <ChartPanelSettings
              title={t("chart.all.spreadLogTitle")}
              value={spreadLogAxis}
              onChange={setSpreadLogAxis}
              onReset={() => setSpreadLogAxis({ min: "", max: "" })}
            />
          </div>
        </div>
        <div style={{ height: "max(520px, min(68dvh, 860px))" }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={520}>
            <LineChart data={spreadLogMainData} margin={{ top: 4, right: 8, bottom: 30, left: 0 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="date"
                ticks={spreadLogMainXTicks}
                tickFormatter={(d) =>
                  typeof d === "string"
                    ? adaptiveTickLabel(
                        d,
                        spreadLogSpanDays,
                        spreadLogXViewStart,
                        spreadLogXViewEnd,
                        df,
                      )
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
                width={44}
                domain={visibleSpreadLogDisplayDomain}
                ticks={visibleSpreadLogTicks.length >= 3 ? visibleSpreadLogTicks : undefined}
                tickFormatter={(v) => `${Math.round(fromSignedLogBp(Number(v)))}bp`}
              />
              <Tooltip content={SortedSpreadLogTooltip} />
              <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
              <ReferenceLine
                x={spreadLogCursorX}
                stroke="hsl(var(--foreground))"
                strokeOpacity={0.35}
                strokeDasharray="3 3"
              />
              {COUNTRIES.map((c) => (
                <Line
                  key={`spread-log-${c.code}`}
                  type="linear"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={1.25}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <CoarseBrushNavigator
            navigatorData={chartSeries as Array<Record<string, unknown>>}
            brushRange={spreadLogBrushRange}
            onBrushChange={setSpreadLogBrushRange}
          />
        </div>
      </div>

      <div className="px-3 pb-below-chart-ui">
        <div className="relative z-[1] rounded-xl border border-border/70 bg-paper-deep/25 px-3.5 py-3 shadow-soft">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {t("chart.all.convergenceTitle")}
          </p>
          <p className="mt-2 max-w-4xl text-[12.5px] leading-relaxed text-foreground/80">
            {t("chart.all.convergenceBody")}
          </p>
        </div>
      </div>
    </div>
  );
}
