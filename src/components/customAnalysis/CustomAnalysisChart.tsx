import { useEffect, useMemo, useState } from "react";
import type { TooltipProps } from "recharts";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { COUNTRIES } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { useAppStore } from "@/store/useAppStore";
import { useCustomAnalysisStore } from "@/store/useCustomAnalysisStore";
import { COUNTRY_CHART_COLOR } from "@/lib/countryChartStyles";
import type { AnalysisMode, AnalysisScale } from "@/lib/customAnalysis";
import {
  buildAdaptiveNumericTicks,
  buildNiceBpTicks,
  buildYieldPctTicks,
  collectNumericFromRows,
  paddedDomain,
  type BrushIndexRange,
} from "@/lib/chartBrush";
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

const CHART_MAX_POINTS = 900;

type Props = {
  fullSeries: Array<Record<string, string | number | null>>;
  chartSeries: Array<Record<string, string | number | null>>;
  /** Row count before downsampling (for metadata). */
  fullPointCount: number;
};

function invSignedLog(z: number): number {
  return z >= 0 ? Math.expm1(z) : -Math.expm1(-z);
}

/** Map stored chart value to a human-readable primary magnitude (before % / bp suffix). */
function storedToLinear(stored: number, scale: AnalysisScale): number {
  if (scale === "log") return 10 ** stored;
  if (scale === "signedLog") return invSignedLog(stored);
  return stored;
}

function formatTooltipValue(
  stored: number,
  mode: AnalysisMode,
  scale: AnalysisScale,
  t: (key: MessageKey, vars?: Record<string, string | number>) => string,
): string {
  if (!Number.isFinite(stored)) return "—";
  if (scale === "index") return t("labPage.tooltipIndex", { v: stored.toFixed(2) });

  const linear = storedToLinear(stored, scale);

  if (mode === "yield") {
    // Dataset yields are already in % (e.g. 2.2 for 2.2%), not decimals.
    const pct = scale === "linear" ? stored : linear;
    return t("labPage.tooltipYield", { v: pct.toFixed(2) });
  }
  if (mode === "spread" || mode === "change") {
    const bp = scale === "linear" ? stored : linear;
    return t("labPage.tooltipSpread", { v: Math.round(bp) });
  }
  return t("labPage.tooltipZ", { v: linear.toFixed(2) });
}

function formatYAxisTick(v: number, mode: AnalysisMode, scale: AnalysisScale): string {
  const n = Number(v);
  if (!Number.isFinite(n)) return "";
  if (scale === "index") return n.toFixed(0);

  // Y-axis values match stored series: yield in %, spread/change in bp (see customAnalysis.ts).
  if (mode === "yield" && scale === "linear") return `${n.toFixed(2)}%`;

  if (scale === "log") {
    const x = 10 ** n;
    if (mode === "yield") return `${x.toFixed(1)}%`;
    if (mode === "spread" || mode === "change") return `${Math.round(x)}`;
    return n.toFixed(2);
  }
  if (scale === "signedLog") {
    const x = invSignedLog(n);
    if (mode === "yield") return `${x.toFixed(1)}%`;
    if (mode === "spread" || mode === "change") return `${Math.round(x)}`;
    return x.toFixed(2);
  }

  if (mode === "yield") return `${n.toFixed(1)}%`;
  if (mode === "spread" || mode === "change") return `${Math.round(n)}`;
  return n.toFixed(1);
}

function LabTooltip({
  active,
  label,
  payload,
  mode,
  scale,
}: TooltipProps<number, string> & { mode: AnalysisMode; scale: AnalysisScale }) {
  const t = useT();
  const df = useDf();
  if (!active || !payload?.length) return null;

  const labelStr = typeof label === "string" ? label : String(label ?? "");
  const title =
    labelStr && /^\d{4}-\d{2}-\d{2}/.test(labelStr)
      ? df(labelStr.slice(0, 10), "d MMM yyyy")
      : labelStr;

  const rows = [...payload]
    .filter((p) => p.value != null && p.dataKey != null && p.dataKey !== "date")
    .sort((a, b) => Number(b.value) - Number(a.value));

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2.5 shadow-elevated text-[11px] max-w-[280px]">
      <p className="font-medium tabular-nums text-foreground mb-2 pb-2 border-b border-border">{title}</p>
      <ul className="space-y-1.5 m-0 p-0 list-none">
        {rows.map((p) => {
          const color = typeof p.color === "string" ? p.color : "hsl(var(--foreground))";
          const txt = formatTooltipValue(Number(p.value), mode, scale, t);
          return (
            <li key={String(p.dataKey)} className="flex items-baseline justify-between gap-3 min-w-0">
              <span style={{ color }} className="truncate min-w-0">
                {p.name}
              </span>
              <span className="tabular-nums font-medium shrink-0" style={{ color }}>
                {txt}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function CustomAnalysisChart({ fullSeries, chartSeries, fullPointCount }: Props) {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const selected = useCustomAnalysisStore((s) => s.selectedCountries);
  const mode = useCustomAnalysisStore((s) => s.mode);
  const scale = useCustomAnalysisStore((s) => s.scale);
  const [brushRange, setBrushRange] = useState<BrushIndexRange>(null);
  const [axisOverride, setAxisOverride] = useState<AxisDomainOverride>({ min: "", max: "" });

  const lineKeys = useMemo(() => [...selected], [selected]);
  const selectedKey = useMemo(() => selected.join(","), [selected]);

  useEffect(() => {
    setBrushRange(null);
  }, [mode, scale, selectedKey, chartSeries.length]);

  const mainData = useMemo(
    () => rowsForBrushWindow(fullSeries, chartSeries, brushRange, CHART_MAX_POINTS),
    [fullSeries, chartSeries, brushRange],
  );

  const yDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, mainData.length - 1);
    const vals = collectNumericFromRows(
      mainData as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      lineKeys,
    );
    if (!vals.length) return [0, 1];
    return paddedDomain(vals, 0.12);
  }, [mainData, lineKeys]);
  const yDisplayDomain = useMemo(
    () => resolveAxisDomain(yDomain, axisOverride),
    [yDomain, axisOverride],
  );

  const yTicks = useMemo(() => {
    const [lo, hi] = yDisplayDomain;
    if (scale === "log" || scale === "signedLog") return buildAdaptiveNumericTicks(lo, hi);
    if (mode === "yield" && scale === "linear") return buildYieldPctTicks(lo, hi);
    if (mode === "yield") return buildAdaptiveNumericTicks(lo, hi);
    if (mode === "spread" || mode === "change") return buildNiceBpTicks(lo, hi);
    return buildAdaptiveNumericTicks(lo, hi);
  }, [mode, scale, yDisplayDomain]);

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

  const isEmpty = !chartSeries.length || !selected.length;

  return (
    <div className="flex min-h-0 flex-1 min-w-0 flex-col gap-2 px-3 pt-3 sm:px-4 sm:pt-4 pb-below-chart-ui">
      {!isEmpty && (
        <div className="flex items-center justify-between gap-3 px-1">
          <p className="text-[11px] text-muted-foreground">
            {t("labPage.chartMeta", { points: fullPointCount })}
          </p>
          <ChartPanelSettings
            title={t("labPage.title")}
            value={axisOverride}
            onChange={setAxisOverride}
            onReset={() => setAxisOverride({ min: "", max: "" })}
          />
        </div>
      )}
      <div
        className="flex-1 rounded-xl border border-border bg-card p-2 sm:p-3 shadow-soft min-h-0"
        style={{ minHeight: "max(520px, min(72dvh, 960px))" }}
      >
        {isEmpty ? (
          <div className="h-full min-h-[320px] flex items-center justify-center px-6 text-center text-[13px] text-muted-foreground">
            {t("labPage.chartEmpty")}
          </div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height="100%" minHeight={520}>
              <LineChart data={mainData} margin={{ top: 8, right: 12, bottom: 30, left: 8 }}>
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
                  minTickGap={22}
                />
                <YAxis
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                  allowDataOverflow
                  width={56}
                  domain={yDisplayDomain}
                  ticks={yTicks.length >= 3 ? yTicks : undefined}
                  tickFormatter={(v) => formatYAxisTick(Number(v), mode, scale)}
                />
                <Tooltip content={<LabTooltip mode={mode} scale={scale} />} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                {COUNTRIES.filter((c) => selected.includes(c.code)).map((c) => (
                  <Line
                    key={c.code}
                    type="monotone"
                    dataKey={c.code}
                    name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                    stroke={COUNTRY_CHART_COLOR[c.code]}
                    strokeWidth={1.8}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
            <CoarseBrushNavigator
              navigatorData={chartSeries as Array<Record<string, unknown>>}
              brushRange={brushRange}
              onBrushChange={setBrushRange}
            />
          </>
        )}
      </div>
    </div>
  );
}
