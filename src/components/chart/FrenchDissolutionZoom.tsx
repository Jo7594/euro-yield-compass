import { useMemo, useState } from "react";
import type { TooltipProps } from "recharts";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildNiceBpTicks,
  buildYieldPctTicks,
  brushRangeForDates,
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
import { downsampleRows, nearestSampledDate } from "@/lib/chartSampling";
import { COUNTRIES } from "@/data/countries";
import { BY_DATE, DATES, nearestDate } from "@/data/yields";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { useAppStore } from "@/store/useAppStore";
import { COUNTRY_CHART_COLOR } from "@/lib/countryChartStyles";
import {
  ChartPanelSettings,
  resolveAxisDomain,
  type AxisDomainOverride,
} from "@/components/chart/ChartPanelSettings";

const DISSOL_NAV_POINTS = 650;

/** Sunday evening news; daily series has no weekend print — marker = last close ≤ this date. */
const EVENT_ANNOUNCEMENT_DATE = "2024-06-09";
function addDays(date: string, delta: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

function SpreadZoomTooltip({
  active,
  label,
  payload,
  suffix,
}: TooltipProps<number, string> & { suffix: string }) {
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
        {suffix}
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

function YieldZoomTooltip({ active, label, payload }: TooltipProps<number, string>) {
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
        {t("chart.dissol.tooltipYield")}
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

export function FrenchDissolutionZoom() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const countryKeys = useMemo(() => COUNTRIES.map((c) => c.code), []);
  const [spreadBrushRange, setSpreadBrushRange] = useState<BrushIndexRange>(null);
  const [spreadVsFranceBrushRange, setSpreadVsFranceBrushRange] = useState<BrushIndexRange>(null);
  const [spreadVsFranceBaseBrushRange, setSpreadVsFranceBaseBrushRange] = useState<BrushIndexRange>(null);
  const [yieldBrushRange, setYieldBrushRange] = useState<BrushIndexRange>(null);
  const [spreadAxis, setSpreadAxis] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [spreadVsFranceAxis, setSpreadVsFranceAxis] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [spreadVsFranceBaseAxis, setSpreadVsFranceBaseAxis] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [yieldAxis, setYieldAxis] = useState<AxisDomainOverride>({ min: "", max: "" });

  // nearestDate(target) = last trading day in DATES with date <= target.
  // Announcement was Sunday night; first observable daily move is from Monday’s close onward,
  // but the last *pre-shock* print in the chart is Friday’s close — align the marker there.
  const eventDate = nearestDate(EVENT_ANNOUNCEMENT_DATE);
  const startDate = nearestDate(addDays(eventDate, -31));
  const endDate = nearestDate(addDays(eventDate, 31));

  const series = useMemo(() => {
    const rows: Array<Record<string, string | number | null>> = [];
    for (const d of DATES) {
      const m = BY_DATE.get(d);
      if (!m) continue;
      const de = m.get("DE");
      if (de == null) continue;
      const row: Record<string, string | number | null> = { date: d };
      for (const c of COUNTRIES) {
        const y = m.get(c.code);
        row[c.code] = y == null ? null : (y - de) * 100;
      }
      rows.push(row);
    }
    return rows;
  }, []);

  const spreadVsFranceSeries = useMemo(() => {
    const rows: Array<Record<string, string | number | null>> = [];
    for (const d of DATES) {
      const m = BY_DATE.get(d);
      if (!m) continue;
      const fr = m.get("FR");
      if (fr == null) continue;
      const row: Record<string, string | number | null> = { date: d };
      for (const c of COUNTRIES) {
        const y = m.get(c.code);
        row[c.code] = y == null ? null : (y - fr) * 100;
      }
      rows.push(row);
    }
    return rows;
  }, []);

  const spreadVsFranceBaseSeries = useMemo(() => {
    const base = BY_DATE.get(eventDate);
    const baseFr = base?.get("FR");
    if (!base || baseFr == null) return [];

    const baseSpreads = new Map(
      COUNTRIES.map((c) => {
        const y = base.get(c.code);
        return [c.code, y == null ? null : (y - baseFr) * 100] as const;
      }),
    );

    const rows: Array<Record<string, string | number | null>> = [];
    for (const d of DATES) {
      const m = BY_DATE.get(d);
      if (!m) continue;
      const fr = m.get("FR");
      if (fr == null) continue;
      const row: Record<string, string | number | null> = { date: d };
      for (const c of COUNTRIES) {
        const y = m.get(c.code);
        const baseSpread = baseSpreads.get(c.code);
        row[c.code] =
          y == null || baseSpread == null
            ? null
            : (y - fr) * 100 - baseSpread;
      }
      rows.push(row);
    }
    return rows;
  }, [eventDate]);

  const yieldSeries = useMemo(() => {
    const rows: Array<Record<string, string | number | null>> = [];
    for (const d of DATES) {
      const m = BY_DATE.get(d);
      if (!m) continue;
      const row: Record<string, string | number | null> = { date: d };
      for (const c of COUNTRIES) {
        row[c.code] = m.get(c.code) ?? null;
      }
      rows.push(row);
    }
    return rows;
  }, []);

  const seriesCoarse = useMemo(() => downsampleRows(series, DISSOL_NAV_POINTS), [series]);
  const spreadVsFranceCoarse = useMemo(
    () => downsampleRows(spreadVsFranceSeries, DISSOL_NAV_POINTS),
    [spreadVsFranceSeries],
  );
  const spreadVsFranceBaseCoarse = useMemo(
    () => downsampleRows(spreadVsFranceBaseSeries, DISSOL_NAV_POINTS),
    [spreadVsFranceBaseSeries],
  );
  const yieldCoarse = useMemo(() => downsampleRows(yieldSeries, DISSOL_NAV_POINTS), [yieldSeries]);

  /** Brush indices must be on the same coarse series as `CoarseBrushNavigator` / `rowsForBrushWindow`. */
  const initialSpreadBrushRange = useMemo(
    () => brushRangeForDates(seriesCoarse as unknown as Array<Record<string, unknown>>, startDate, endDate),
    [seriesCoarse, startDate, endDate],
  );
  const initialSpreadVsFranceBrushRange = useMemo(
    () =>
      brushRangeForDates(
        spreadVsFranceCoarse as unknown as Array<Record<string, unknown>>,
        startDate,
        endDate,
      ),
    [spreadVsFranceCoarse, startDate, endDate],
  );
  const initialSpreadVsFranceBaseBrushRange = useMemo(
    () =>
      brushRangeForDates(
        spreadVsFranceBaseCoarse as unknown as Array<Record<string, unknown>>,
        startDate,
        endDate,
      ),
    [spreadVsFranceBaseCoarse, startDate, endDate],
  );
  const initialYieldBrushRange = useMemo(
    () => brushRangeForDates(yieldCoarse as unknown as Array<Record<string, unknown>>, startDate, endDate),
    [yieldCoarse, startDate, endDate],
  );

  const effSpreadBrush = spreadBrushRange ?? initialSpreadBrushRange;
  const mainSpread = useMemo(
    () => rowsForBrushWindow(series, seriesCoarse, effSpreadBrush, DISSOL_NAV_POINTS),
    [series, seriesCoarse, effSpreadBrush],
  );
  const visibleSpreadDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, mainSpread.length - 1);
    const values = collectNumericFromRows(
      mainSpread as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!values.length) return [0, 200];
    return paddedDomain(values, 0.12);
  }, [mainSpread, countryKeys]);
  const spreadDisplayDomain = useMemo(
    () => resolveAxisDomain(visibleSpreadDomain, spreadAxis),
    [visibleSpreadDomain, spreadAxis],
  );
  const visibleSpreadTicks = useMemo(
    () => buildNiceBpTicks(spreadDisplayDomain[0], spreadDisplayDomain[1]),
    [spreadDisplayDomain],
  );

  const effSpreadVsFr = spreadVsFranceBrushRange ?? initialSpreadVsFranceBrushRange;
  const mainSpreadVsFrance = useMemo(
    () =>
      rowsForBrushWindow(spreadVsFranceSeries, spreadVsFranceCoarse, effSpreadVsFr, DISSOL_NAV_POINTS),
    [spreadVsFranceSeries, spreadVsFranceCoarse, effSpreadVsFr],
  );
  const visibleSpreadVsFranceDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, mainSpreadVsFrance.length - 1);
    const values = collectNumericFromRows(
      mainSpreadVsFrance as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!values.length) return [-200, 200];
    return paddedDomain(values, 0.12);
  }, [mainSpreadVsFrance, countryKeys]);
  const spreadVsFranceDisplayDomain = useMemo(
    () => resolveAxisDomain(visibleSpreadVsFranceDomain, spreadVsFranceAxis),
    [visibleSpreadVsFranceDomain, spreadVsFranceAxis],
  );
  const visibleSpreadVsFranceTicks = useMemo(
    () => buildNiceBpTicks(spreadVsFranceDisplayDomain[0], spreadVsFranceDisplayDomain[1]),
    [spreadVsFranceDisplayDomain],
  );

  const effSpreadVsFrBase = spreadVsFranceBaseBrushRange ?? initialSpreadVsFranceBaseBrushRange;
  const mainSpreadVsFranceBase = useMemo(
    () =>
      rowsForBrushWindow(
        spreadVsFranceBaseSeries,
        spreadVsFranceBaseCoarse,
        effSpreadVsFrBase,
        DISSOL_NAV_POINTS,
      ),
    [spreadVsFranceBaseSeries, spreadVsFranceBaseCoarse, effSpreadVsFrBase],
  );
  const visibleSpreadVsFranceBaseDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, mainSpreadVsFranceBase.length - 1);
    const values = collectNumericFromRows(
      mainSpreadVsFranceBase as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!values.length) return [-60, 60];
    return paddedDomain(values, 0.12);
  }, [mainSpreadVsFranceBase, countryKeys]);
  const spreadVsFranceBaseDisplayDomain = useMemo(
    () => resolveAxisDomain(visibleSpreadVsFranceBaseDomain, spreadVsFranceBaseAxis),
    [visibleSpreadVsFranceBaseDomain, spreadVsFranceBaseAxis],
  );
  const visibleSpreadVsFranceBaseTicks = useMemo(
    () => buildNiceBpTicks(spreadVsFranceBaseDisplayDomain[0], spreadVsFranceBaseDisplayDomain[1]),
    [spreadVsFranceBaseDisplayDomain],
  );

  const effYieldBrush = yieldBrushRange ?? initialYieldBrushRange;
  const mainYield = useMemo(
    () => rowsForBrushWindow(yieldSeries, yieldCoarse, effYieldBrush, DISSOL_NAV_POINTS),
    [yieldSeries, yieldCoarse, effYieldBrush],
  );
  const visibleYieldDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, mainYield.length - 1);
    const values = collectNumericFromRows(
      mainYield as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      countryKeys,
    );
    if (!values.length) return [2, 5];
    const [lo, hi2] = paddedDomain(values, 0.12);
    return [+lo.toFixed(4), +hi2.toFixed(4)];
  }, [mainYield, countryKeys]);

  const yieldDisplayDomain = useMemo(
    () => resolveAxisDomain(visibleYieldDomain, yieldAxis),
    [visibleYieldDomain, yieldAxis],
  );
  const visibleYieldTicks = useMemo(
    () => buildYieldPctTicks(yieldDisplayDomain[0], yieldDisplayDomain[1]),
    [yieldDisplayDomain],
  );

  const xSpread = useMemo(() => {
    const vis = mainSpread.map((r) => String(r.date));
    const span = vis.length < 2 ? 0 : daySpanUtc(vis[0], vis[vis.length - 1]);
    const x0 = vis[0] ?? "";
    const x1 = vis[vis.length - 1] ?? "";
    const ticks = buildAdaptiveXTickDates(vis, adaptiveTickTargetCount(span), span, x0, x1, df);
    return { ticks, span, x0, x1 };
  }, [mainSpread, df]);
  const xSpreadVsFr = useMemo(() => {
    const vis = mainSpreadVsFrance.map((r) => String(r.date));
    const span = vis.length < 2 ? 0 : daySpanUtc(vis[0], vis[vis.length - 1]);
    const x0 = vis[0] ?? "";
    const x1 = vis[vis.length - 1] ?? "";
    const ticks = buildAdaptiveXTickDates(vis, adaptiveTickTargetCount(span), span, x0, x1, df);
    return { ticks, span, x0, x1 };
  }, [mainSpreadVsFrance, df]);
  const xSpreadVsFrBase = useMemo(() => {
    const vis = mainSpreadVsFranceBase.map((r) => String(r.date));
    const span = vis.length < 2 ? 0 : daySpanUtc(vis[0], vis[vis.length - 1]);
    const x0 = vis[0] ?? "";
    const x1 = vis[vis.length - 1] ?? "";
    const ticks = buildAdaptiveXTickDates(vis, adaptiveTickTargetCount(span), span, x0, x1, df);
    return { ticks, span, x0, x1 };
  }, [mainSpreadVsFranceBase, df]);
  const xYield = useMemo(() => {
    const vis = mainYield.map((r) => String(r.date));
    const span = vis.length < 2 ? 0 : daySpanUtc(vis[0], vis[vis.length - 1]);
    const x0 = vis[0] ?? "";
    const x1 = vis[vis.length - 1] ?? "";
    const ticks = buildAdaptiveXTickDates(vis, adaptiveTickTargetCount(span), span, x0, x1, df);
    return { ticks, span, x0, x1 };
  }, [mainYield, df]);

  const eventXSpread = useMemo(() => nearestSampledDate(mainSpread, eventDate), [mainSpread, eventDate]);
  const eventXSpreadVsFr = useMemo(
    () => nearestSampledDate(mainSpreadVsFrance, eventDate),
    [mainSpreadVsFrance, eventDate],
  );
  const eventXSpreadVsFrBase = useMemo(
    () => nearestSampledDate(mainSpreadVsFranceBase, eventDate),
    [mainSpreadVsFranceBase, eventDate],
  );
  const eventXYield = useMemo(() => nearestSampledDate(mainYield, eventDate), [mainYield, eventDate]);

  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-border bg-card shadow-soft overflow-x-clip">
      <div className="px-4 py-3 border-b border-border/70 bg-paper-deep/20">
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-1">
          {t("chart.dissol.eventTiny")}
        </p>
        <h3 className="font-serif text-lg md:text-xl leading-tight">{t("chart.dissol.title")}</h3>
        <p className="text-[12px] text-muted-foreground mt-1">{t("chart.dissol.subtitle")}</p>
      </div>

      <div className="px-2 pt-2 pb-1">
        <div className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.dissol.spreadPanelLinear")}
          </p>
          <ChartPanelSettings
            title={t("chart.dissol.spreadPanelLinear")}
            value={spreadAxis}
            onChange={setSpreadAxis}
            onReset={() => setSpreadAxis({ min: "", max: "" })}
          />
        </div>
      </div>

      <div className="px-2 pb-2 flex min-h-[520px] h-[max(520px,min(68vh,860px))] flex-col">
        <div className="min-h-[460px] min-w-0 w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mainSpread} margin={{ top: 6, right: 12, bottom: 30, left: 2 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="date"
              ticks={xSpread.ticks}
              tickFormatter={(d) =>
                typeof d === "string"
                  ? adaptiveTickLabel(d, xSpread.span, xSpread.x0, xSpread.x1, df)
                  : ""
              }
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              allowDataOverflow
              width={46}
              tickFormatter={(v) => `${Math.round(Number(v))}bp`}
              domain={spreadDisplayDomain}
              ticks={visibleSpreadTicks}
            />
            <Tooltip content={(props) => <SpreadZoomTooltip {...props} suffix={t("chart.dissol.tooltipSpread")} />} />
            <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.45} />
            <ReferenceLine
              x={eventXSpread}
              stroke="hsl(var(--negative))"
              strokeOpacity={0.8}
              strokeDasharray="4 3"
              label={{
                value: t("chart.dissol.marketReaction"),
                fill: "hsl(var(--negative))",
                fontSize: 10,
                position: "insideTopRight",
              }}
            />
            {COUNTRIES.map((c) => {
              const isFrance = c.code === "FR";
              const isGermany = c.code === "DE";
              return (
                <Line
                  key={`zoom-${c.code}`}
                  type="monotone"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={isFrance ? 2.2 : isGermany ? 1.2 : 1.5}
                  strokeOpacity={isFrance ? 1 : isGermany ? 0.65 : 0.85}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
        </div>
        <CoarseBrushNavigator
          navigatorData={seriesCoarse as Array<Record<string, unknown>>}
          brushRange={effSpreadBrush}
          onBrushChange={setSpreadBrushRange}
        />
      </div>

      <div className="px-2 pt-1 pb-1">
        <div className="rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {t("chart.dissol.spreadVsFrancePanel")}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">{t("chart.dissol.spreadVsFranceBody")}</p>
            </div>
            <ChartPanelSettings
              title={t("chart.dissol.spreadVsFrancePanel")}
              value={spreadVsFranceAxis}
              onChange={setSpreadVsFranceAxis}
              onReset={() => setSpreadVsFranceAxis({ min: "", max: "" })}
            />
          </div>
        </div>
      </div>

      <div className="px-2 pb-2 flex min-h-[520px] h-[max(520px,min(68vh,860px))] flex-col">
        <div className="min-h-[460px] min-w-0 w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mainSpreadVsFrance} margin={{ top: 6, right: 12, bottom: 30, left: 2 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="date"
              ticks={xSpreadVsFr.ticks}
              tickFormatter={(d) =>
                typeof d === "string"
                  ? adaptiveTickLabel(d, xSpreadVsFr.span, xSpreadVsFr.x0, xSpreadVsFr.x1, df)
                  : ""
              }
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              allowDataOverflow
              width={48}
              tickFormatter={(v) => `${Math.round(Number(v))}bp`}
              domain={spreadVsFranceDisplayDomain}
              ticks={visibleSpreadVsFranceTicks}
            />
            <Tooltip content={(props) => <SpreadZoomTooltip {...props} suffix={t("chart.dissol.tooltipSpreadVsFrance")} />} />
            <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.45} />
            <ReferenceLine
              x={eventXSpreadVsFr}
              stroke="hsl(var(--negative))"
              strokeOpacity={0.8}
              strokeDasharray="4 3"
              label={{
                value: t("chart.dissol.marketReaction"),
                fill: "hsl(var(--negative))",
                fontSize: 10,
                position: "insideTopRight",
              }}
            />
            {COUNTRIES.map((c) => {
              const isFrance = c.code === "FR";
              const isGermany = c.code === "DE";
              return (
                <Line
                  key={`zoom-vs-fr-${c.code}`}
                  type="monotone"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={isFrance ? 1.8 : isGermany ? 2.2 : 1.4}
                  strokeOpacity={isFrance ? 0.8 : isGermany ? 1 : 0.82}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
        </div>
        <CoarseBrushNavigator
          navigatorData={spreadVsFranceCoarse as Array<Record<string, unknown>>}
          brushRange={effSpreadVsFr}
          onBrushChange={setSpreadVsFranceBrushRange}
        />
      </div>

      <div className="px-2 pt-1 pb-1">
        <div className="rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {t("chart.dissol.spreadVsFranceBasePanel")}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">
                {t("chart.dissol.spreadVsFranceBaseBody")}
              </p>
            </div>
            <ChartPanelSettings
              title={t("chart.dissol.spreadVsFranceBasePanel")}
              value={spreadVsFranceBaseAxis}
              onChange={setSpreadVsFranceBaseAxis}
              onReset={() => setSpreadVsFranceBaseAxis({ min: "", max: "" })}
            />
          </div>
        </div>
      </div>

      <div className="px-2 pb-2 flex min-h-[520px] h-[max(520px,min(68vh,860px))] flex-col">
        <div className="min-h-[460px] min-w-0 w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mainSpreadVsFranceBase} margin={{ top: 6, right: 12, bottom: 30, left: 2 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="date"
              ticks={xSpreadVsFrBase.ticks}
              tickFormatter={(d) =>
                typeof d === "string"
                  ? adaptiveTickLabel(d, xSpreadVsFrBase.span, xSpreadVsFrBase.x0, xSpreadVsFrBase.x1, df)
                  : ""
              }
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              allowDataOverflow
              width={48}
              tickFormatter={(v) => `${Math.round(Number(v))}bp`}
              domain={spreadVsFranceBaseDisplayDomain}
              ticks={visibleSpreadVsFranceBaseTicks}
            />
            <Tooltip
              content={(props) => (
                <SpreadZoomTooltip {...props} suffix={t("chart.dissol.tooltipSpreadVsFranceBase")} />
              )}
            />
            <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.45} />
            <ReferenceLine
              x={eventXSpreadVsFrBase}
              stroke="hsl(var(--negative))"
              strokeOpacity={0.8}
              strokeDasharray="4 3"
              label={{
                value: t("chart.dissol.marketReaction"),
                fill: "hsl(var(--negative))",
                fontSize: 10,
                position: "insideTopRight",
              }}
            />
            {COUNTRIES.map((c) => {
              const isFrance = c.code === "FR";
              const isGermany = c.code === "DE";
              return (
                <Line
                  key={`zoom-vs-fr-base-${c.code}`}
                  type="monotone"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={isFrance ? 1.8 : isGermany ? 2.2 : 1.4}
                  strokeOpacity={isFrance ? 0.75 : isGermany ? 1 : 0.82}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
        </div>
        <CoarseBrushNavigator
          navigatorData={spreadVsFranceBaseCoarse as Array<Record<string, unknown>>}
          brushRange={effSpreadVsFrBase}
          onBrushChange={setSpreadVsFranceBaseBrushRange}
        />
      </div>

      <div className="px-2 pt-1 pb-1">
        <div className="rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {t("chart.dissol.yieldPanel")}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1">{t("chart.dissol.yieldBody")}</p>
            </div>
            <ChartPanelSettings
              title={t("chart.dissol.yieldPanel")}
              value={yieldAxis}
              onChange={setYieldAxis}
              onReset={() => setYieldAxis({ min: "", max: "" })}
            />
          </div>
        </div>
      </div>

      <div className="px-2 pb-2 flex min-h-[520px] h-[max(520px,min(68vh,860px))] flex-col">
        <div className="min-h-[460px] min-w-0 w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
          <LineChart data={mainYield} margin={{ top: 6, right: 12, bottom: 30, left: 2 }}>
            <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
            <XAxis
              dataKey="date"
              ticks={xYield.ticks}
              tickFormatter={(d) =>
                typeof d === "string"
                  ? adaptiveTickLabel(d, xYield.span, xYield.x0, xYield.x1, df)
                  : ""
              }
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              minTickGap={24}
            />
            <YAxis
              stroke="hsl(var(--muted-foreground))"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              allowDataOverflow
              width={42}
              tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
              domain={yieldDisplayDomain}
              ticks={visibleYieldTicks.length >= 3 ? visibleYieldTicks : undefined}
            />
            <Tooltip content={YieldZoomTooltip} />
            <ReferenceLine
              x={eventXYield}
              stroke="hsl(var(--negative))"
              strokeOpacity={0.8}
              strokeDasharray="4 3"
              label={{
                value: t("chart.dissol.marketReaction"),
                fill: "hsl(var(--negative))",
                fontSize: 10,
                position: "insideTopRight",
              }}
            />
            {COUNTRIES.map((c) => {
              const isFrance = c.code === "FR";
              const isGermany = c.code === "DE";
              return (
                <Line
                  key={`yield-zoom-${c.code}`}
                  type="monotone"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={isFrance ? 2.2 : isGermany ? 1.8 : 1.3}
                  strokeOpacity={isFrance || isGermany ? 1 : 0.8}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
        </div>
        <CoarseBrushNavigator
          navigatorData={yieldCoarse as Array<Record<string, unknown>>}
          brushRange={effYieldBrush}
          onBrushChange={setYieldBrushRange}
        />
      </div>

      <div className="px-2 pb-below-chart-ui">
        <div className="relative z-[1] max-w-4xl rounded-xl border border-border/70 bg-paper-deep/25 px-3.5 py-3 text-left shadow-soft">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {t("chart.dissol.spreadReadTitle")}
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/80">
            {t("chart.dissol.spreadReadBody")}
          </p>
        </div>
      </div>
    </div>
  );
}
