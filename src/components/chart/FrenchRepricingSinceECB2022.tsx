import { useMemo, useState } from "react";
import type { TooltipProps } from "recharts";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildNiceBpTicks,
  brushRangeForDates,
  collectNumericFromRows,
  paddedDomain,
  type BrushIndexRange,
} from "@/lib/chartBrush";
import { COUNTRIES } from "@/data/countries";
import { BY_DATE, DATES, nearestDate } from "@/data/yields";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { useAppStore } from "@/store/useAppStore";
import { downsampleRows } from "@/lib/chartSampling";
import { COUNTRY_CHART_COLOR } from "@/lib/countryChartStyles";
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

const ECB_PIVOT_DATE = "2022-07-21";
const START_DATE = "2021-01-01";
const MAX_ANALYSIS_POINTS = 650;
/** Calendar days around the Governing Council meeting for the shaded emphasis band */
const PIVOT_BAND_START_OFF = -5;
const PIVOT_BAND_END_OFF = 12;

type SpreadRow = {
  date: string;
  frSpread: number;
  peerAvg: number;
  frGapVsPeers: number;
  frRank: number;
  allSpreads: Record<string, number>;
};

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function RepricingCountriesTooltip({ active, label, payload }: TooltipProps<number, string>) {
  const df = useDf();
  if (!active || !payload?.length) return null;

  const rows = [...payload]
    .filter((p) => p.value != null && p.dataKey != null && p.dataKey !== "date")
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

const PANEL1_KEYS = ["frSpread", "peerAvg", "frGapVsPeers"] as const;

export function FrenchRepricingSinceECB2022() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const eventDate = nearestDate(ECB_PIVOT_DATE);
  const [brush1, setBrush1] = useState<BrushIndexRange>(null);
  const [brush2, setBrush2] = useState<BrushIndexRange>(null);
  const [brushPivotWindow, setBrushPivotWindow] = useState<BrushIndexRange>(null);
  const [brush3, setBrush3] = useState<BrushIndexRange>(null);
  const [axis1, setAxis1] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [axis2, setAxis2] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [axis3, setAxis3] = useState<AxisDomainOverride>({ min: "", max: "" });
  const [axis4, setAxis4] = useState<AxisDomainOverride>({ min: "", max: "" });
  const repricingCountryKeys = useMemo(
    () => COUNTRIES.filter((c) => c.code !== "DE").map((c) => c.code),
    [],
  );
  const allCountryKeys = useMemo(() => COUNTRIES.map((c) => c.code), []);

  const spreadRows = useMemo<SpreadRow[]>(() => {
    const rows: SpreadRow[] = [];

    for (const date of DATES) {
      const byDate = BY_DATE.get(date);
      if (!byDate) continue;
      const de = byDate.get("DE");
      const fr = byDate.get("FR");
      if (de == null || fr == null) continue;

      const allSpreads: Record<string, number> = {};
      const nonDeSpreads: number[] = [];
      const peerSpreads: number[] = [];

      for (const c of COUNTRIES) {
        const y = byDate.get(c.code);
        if (y == null) continue;
        const spreadBp = (y - de) * 100;
        allSpreads[c.code] = spreadBp;
        if (c.code !== "DE") nonDeSpreads.push(spreadBp);
        if (!["DE", "FR"].includes(c.code)) peerSpreads.push(spreadBp);
      }

      const frSpread = (fr - de) * 100;
      const peerAvg = peerSpreads.reduce((a, b) => a + b, 0) / (peerSpreads.length || 1);
      const frRank = [...nonDeSpreads].sort((a, b) => b - a).findIndex((v) => v === frSpread) + 1;

      rows.push({
        date,
        frSpread,
        peerAvg,
        frGapVsPeers: frSpread - peerAvg,
        frRank: frRank || 1,
        allSpreads,
      });
    }

    return rows;
  }, []);

  const eventRow = useMemo(
    () => spreadRows.find((r) => r.date >= eventDate) ?? spreadRows[spreadRows.length - 1],
    [spreadRows, eventDate],
  );
  const latestRow = spreadRows[spreadRows.length - 1];

  const panel1Full = useMemo(
    () =>
      spreadRows.map((r) => ({
        date: r.date,
        frSpread: r.frSpread,
        peerAvg: r.peerAvg,
        frGapVsPeers: r.frGapVsPeers,
      })),
    [spreadRows],
  );
  const chartRows = useMemo(
    () => downsampleRows(panel1Full, MAX_ANALYSIS_POINTS),
    [panel1Full],
  );

  const repricingBaseline = eventRow?.allSpreads;

  const repricingFull = useMemo(() => {
    if (!eventRow || !repricingBaseline) return [];
    const baseline = repricingBaseline;
    return spreadRows.map((r) => {
      const out: Record<string, string | number | null> = { date: r.date };
      for (const c of COUNTRIES) {
        const cur = r.allSpreads[c.code];
        const base = baseline[c.code];
        out[c.code] = typeof cur === "number" && typeof base === "number" ? cur - base : null;
      }
      return out;
    });
  }, [eventRow, repricingBaseline, spreadRows]);

  const repricingCoarse = useMemo(
    () => downsampleRows(repricingFull, MAX_ANALYSIS_POINTS),
    [repricingFull],
  );

  const pivotBandX1 = nearestDate(addDays(ECB_PIVOT_DATE, PIVOT_BAND_START_OFF));
  const pivotBandX2 = nearestDate(addDays(ECB_PIVOT_DATE, PIVOT_BAND_END_OFF));

  const absoluteRepricingFull = useMemo(() => {
    const base = BY_DATE.get(eventDate);
    if (!base) return [];
    return DATES.map((d) => {
      const cur = BY_DATE.get(d);
      const out: Record<string, string | number | null> = { date: d };
      for (const c of COUNTRIES) {
        const curY = cur?.get(c.code);
        const baseY = base.get(c.code);
        out[c.code] =
          typeof curY === "number" && typeof baseY === "number" ? (curY - baseY) * 100 : null;
      }
      return out;
    });
  }, [eventDate]);
  const absoluteRepricingCoarse = useMemo(
    () => downsampleRows(absoluteRepricingFull, MAX_ANALYSIS_POINTS),
    [absoluteRepricingFull],
  );

  const lastDate = DATES[DATES.length - 1];
  const initialPanel1Brush = useMemo(
    () => brushRangeForDates(chartRows as unknown as Array<Record<string, unknown>>, nearestDate(START_DATE), lastDate),
    [chartRows, lastDate],
  );
  const initialPanel2Brush = useMemo(
    () => brushRangeForDates(repricingCoarse as unknown as Array<Record<string, unknown>>, eventDate, lastDate),
    [repricingCoarse, eventDate, lastDate],
  );
  const initialPivotWindowBrush = useMemo(
    () =>
      brushRangeForDates(
        repricingCoarse as unknown as Array<Record<string, unknown>>,
        nearestDate(addDays(eventDate, -365)),
        lastDate,
      ),
    [repricingCoarse, eventDate, lastDate],
  );
  const initialPanel4Brush = useMemo(
    () =>
      brushRangeForDates(
        absoluteRepricingCoarse as unknown as Array<Record<string, unknown>>,
        eventDate,
        lastDate,
      ),
    [absoluteRepricingCoarse, eventDate, lastDate],
  );

  const eff1 = brush1 ?? initialPanel1Brush;
  const main1 = useMemo(
    () => rowsForBrushWindow(panel1Full, chartRows, eff1, MAX_ANALYSIS_POINTS),
    [panel1Full, chartRows, eff1],
  );
  const spreadDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, main1.length - 1);
    const vals = collectNumericFromRows(
      main1 as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      [...PANEL1_KEYS],
    );
    if (!vals.length) return [-60, 220];
    const [lo, hi2] = paddedDomain(vals, 0.12);
    return [Math.floor(lo), Math.ceil(hi2)];
  }, [main1]);

  const eff2 = brush2 ?? initialPanel2Brush;
  const main2 = useMemo(
    () => rowsForBrushWindow(repricingFull, repricingCoarse, eff2, MAX_ANALYSIS_POINTS),
    [repricingFull, repricingCoarse, eff2],
  );
  const repricingDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, main2.length - 1);
    const vals = collectNumericFromRows(
      main2 as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      repricingCountryKeys,
    );
    if (!vals.length) return [-80, 80];
    const [lo, hi2] = paddedDomain(vals, 0.12);
    return [Math.floor(lo), Math.ceil(hi2)];
  }, [main2, repricingCountryKeys]);

  const eff4 = brush3 ?? initialPanel4Brush;
  const main4 = useMemo(
    () => rowsForBrushWindow(absoluteRepricingFull, absoluteRepricingCoarse, eff4, MAX_ANALYSIS_POINTS),
    [absoluteRepricingFull, absoluteRepricingCoarse, eff4],
  );
  const absoluteRepricingDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, main4.length - 1);
    const vals = collectNumericFromRows(
      main4 as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      allCountryKeys,
    );
    if (!vals.length) return [-120, 120];
    const [lo, hi2] = paddedDomain(vals, 0.12);
    return [Math.floor(lo), Math.ceil(hi2)];
  }, [main4, allCountryKeys]);
  const spreadDisplayDomain = useMemo(
    () => resolveAxisDomain(spreadDomain, axis1),
    [spreadDomain, axis1],
  );
  const spreadTicks = useMemo(
    () => buildNiceBpTicks(spreadDisplayDomain[0], spreadDisplayDomain[1]),
    [spreadDisplayDomain],
  );
  const repricingDisplayDomain = useMemo(
    () => resolveAxisDomain(repricingDomain, axis2),
    [repricingDomain, axis2],
  );
  const repricingTicks = useMemo(
    () => buildNiceBpTicks(repricingDisplayDomain[0], repricingDisplayDomain[1]),
    [repricingDisplayDomain],
  );
  const eff3 = brushPivotWindow ?? initialPivotWindowBrush;
  const main3 = useMemo(
    () => rowsForBrushWindow(repricingFull, repricingCoarse, eff3, MAX_ANALYSIS_POINTS),
    [repricingFull, repricingCoarse, eff3],
  );
  const pivotWindowDomain = useMemo<[number, number]>(() => {
    const hi = Math.max(0, main3.length - 1);
    const vals = collectNumericFromRows(
      main3 as unknown as Array<Record<string, unknown>>,
      0,
      hi,
      repricingCountryKeys,
    );
    if (!vals.length) return [-80, 80];
    const [lo, hi2] = paddedDomain(vals, 0.12);
    return [Math.floor(lo), Math.ceil(hi2)];
  }, [main3, repricingCountryKeys]);
  const pivotWindowDisplayDomain = useMemo(
    () => resolveAxisDomain(pivotWindowDomain, axis3),
    [pivotWindowDomain, axis3],
  );
  const pivotWindowTicks = useMemo(
    () => buildNiceBpTicks(pivotWindowDisplayDomain[0], pivotWindowDisplayDomain[1]),
    [pivotWindowDisplayDomain],
  );
  const absoluteRepricingDisplayDomain = useMemo(
    () => resolveAxisDomain(absoluteRepricingDomain, axis4),
    [absoluteRepricingDomain, axis4],
  );
  const absoluteRepricingTicks = useMemo(
    () => buildNiceBpTicks(absoluteRepricingDisplayDomain[0], absoluteRepricingDisplayDomain[1]),
    [absoluteRepricingDisplayDomain],
  );

  const p1x = useMemo(() => {
    const vis = main1.map((r) => String(r.date));
    const span = vis.length < 2 ? 0 : daySpanUtc(vis[0], vis[vis.length - 1]);
    const x0 = vis[0] ?? "";
    const x1 = vis[vis.length - 1] ?? "";
    const ticks = buildAdaptiveXTickDates(vis, adaptiveTickTargetCount(span), span, x0, x1, df);
    return { ticks, span, x0, x1 };
  }, [main1, df]);
  const p2x = useMemo(() => {
    const vis = main2.map((r) => String(r.date));
    const span = vis.length < 2 ? 0 : daySpanUtc(vis[0], vis[vis.length - 1]);
    const x0 = vis[0] ?? "";
    const x1 = vis[vis.length - 1] ?? "";
    const ticks = buildAdaptiveXTickDates(vis, adaptiveTickTargetCount(span), span, x0, x1, df);
    return { ticks, span, x0, x1 };
  }, [main2, df]);
  const p3x = useMemo(() => {
    const vis = main3.map((r) => String(r.date));
    const span = vis.length < 2 ? 0 : daySpanUtc(vis[0], vis[vis.length - 1]);
    const x0 = vis[0] ?? "";
    const x1 = vis[vis.length - 1] ?? "";
    const ticks = buildAdaptiveXTickDates(vis, adaptiveTickTargetCount(span), span, x0, x1, df);
    return { ticks, span, x0, x1 };
  }, [main3, df]);
  const p4x = useMemo(() => {
    const vis = main4.map((r) => String(r.date));
    const span = vis.length < 2 ? 0 : daySpanUtc(vis[0], vis[vis.length - 1]);
    const x0 = vis[0] ?? "";
    const x1 = vis[vis.length - 1] ?? "";
    const ticks = buildAdaptiveXTickDates(vis, adaptiveTickTargetCount(span), span, x0, x1, df);
    return { ticks, span, x0, x1 };
  }, [main4, df]);

  const eventSpread = eventRow?.frSpread ?? 0;
  const latestSpread = latestRow?.frSpread ?? 0;
  const spreadDelta = latestSpread - eventSpread;

  const eventGap = eventRow?.frGapVsPeers ?? 0;
  const latestGap = latestRow?.frGapVsPeers ?? 0;
  const gapDelta = latestGap - eventGap;

  const eventRank = eventRow?.frRank ?? 1;
  const latestRank = latestRow?.frRank ?? 1;

  return (
    <div className="flex min-w-0 flex-col rounded-xl border border-border bg-card shadow-soft overflow-x-clip">
      <div className="px-4 py-4 border-b border-border/70 bg-gradient-to-r from-[hsl(var(--negative-soft))] to-[hsl(var(--paper-deep))]">
        <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-1">
          {t("chart.repricing.titleTiny")}
        </p>
        <h3 className="font-serif text-[24px] md:text-[30px] leading-tight tracking-tight">
          {t("chart.repricing.title")}
        </h3>
        <p className="text-[12px] md:text-[13px] text-muted-foreground mt-2 max-w-4xl">
          {t("chart.repricing.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 px-3 py-3">
        <div className="rounded-md border border-border/70 bg-paper-deep/30 p-2.5">
          <p className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.repricing.kpiOatBundPivot")}
          </p>
          <p className="font-serif text-[22px] leading-none mt-1">{eventSpread.toFixed(0)} bp</p>
        </div>
        <div className="rounded-md border border-border/70 bg-paper-deep/30 p-2.5">
          <p className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.repricing.kpiOatBundToday")}
          </p>
          <p className="font-serif text-[22px] leading-none mt-1">{latestSpread.toFixed(0)} bp</p>
          <p className="text-[10px] mt-1 text-[hsl(var(--negative))]">
            {t("chart.repricing.kpiDelta", {
              v: `${spreadDelta >= 0 ? "+" : ""}${spreadDelta.toFixed(0)}`,
            })}
          </p>
        </div>
        <div className="rounded-md border border-border/70 bg-paper-deep/30 p-2.5">
          <p className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.repricing.kpiFranceVsPeers")}
          </p>
          <p className="font-serif text-[22px] leading-none mt-1">{latestGap.toFixed(0)} bp</p>
          <p className="text-[10px] mt-1 text-muted-foreground">
            {t("chart.repricing.kpiSincePivot", {
              v: `${gapDelta >= 0 ? "+" : ""}${gapDelta.toFixed(0)}`,
            })}
          </p>
        </div>
        <div className="rounded-md border border-border/70 bg-paper-deep/30 p-2.5">
          <p className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.repricing.kpiRank")}
          </p>
          <p className="font-serif text-[22px] leading-none mt-1">{latestRank} / 10</p>
          <p className="text-[10px] mt-1 text-muted-foreground">
            {t("chart.repricing.kpiRankSub", { r: eventRank })}
          </p>
        </div>
      </div>

      <div className="px-3 pb-2">
        <div className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2 mb-2">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.repricing.panel1")}
          </p>
          <ChartPanelSettings
            title={t("chart.repricing.panel1")}
            value={axis1}
            onChange={setAxis1}
            onReset={() => setAxis1({ min: "", max: "" })}
          />
        </div>
        <div style={{ height: "max(560px, min(76dvh, 1000px))" }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={560}>
            <LineChart data={main1} margin={{ top: 6, right: 10, bottom: 30, left: 2 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="date"
                ticks={p1x.ticks}
                tickFormatter={(d) =>
                  typeof d === "string"
                    ? adaptiveTickLabel(d, p1x.span, p1x.x0, p1x.x1, df)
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
                fontSize={9}
                tickLine={false}
                axisLine={false}
                allowDataOverflow
                width={46}
                tickFormatter={(v) => `${Math.round(Number(v))}bp`}
                domain={spreadDisplayDomain}
                ticks={spreadTicks}
              />
              <Tooltip
                labelFormatter={(d) => df(String(d), "d MMM yyyy")}
                formatter={(v: number, n: string) => [`${v.toFixed(0)} bp`, n]}
                contentStyle={{ borderRadius: 8, fontSize: 11 }}
              />
              <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.45} />
              <ReferenceLine x={eventDate} stroke="hsl(var(--negative))" strokeDasharray="4 3" strokeOpacity={0.8} />
              <Line type="linear" dataKey="frSpread" name={t("chart.repricing.lineFr")} stroke={COUNTRY_CHART_COLOR.FR} strokeWidth={2.2} dot={false} isAnimationActive={false} />
              <Line type="linear" dataKey="peerAvg" name={t("chart.repricing.linePeerAvg")} stroke="hsl(var(--muted-foreground))" strokeWidth={1.5} dot={false} isAnimationActive={false} />
              <Line type="linear" dataKey="frGapVsPeers" name={t("chart.repricing.lineGap")} stroke="hsl(var(--highlight))" strokeWidth={1.5} strokeDasharray="4 3" dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
          <CoarseBrushNavigator
            navigatorData={chartRows as Array<Record<string, unknown>>}
            brushRange={brush1 ?? initialPanel1Brush}
            onBrushChange={setBrush1}
          />
        </div>
      </div>

      <div className="px-3 pb-3">
        <div className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2 mb-2">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.repricing.panel2")}
          </p>
          <ChartPanelSettings
            title={t("chart.repricing.panel2")}
            value={axis2}
            onChange={setAxis2}
            onReset={() => setAxis2({ min: "", max: "" })}
          />
        </div>
        <div style={{ height: "max(560px, min(76dvh, 1000px))" }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={560}>
            <LineChart data={main2} margin={{ top: 6, right: 10, bottom: 30, left: 2 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="date"
                ticks={p2x.ticks}
                tickFormatter={(d) =>
                  typeof d === "string"
                    ? adaptiveTickLabel(d, p2x.span, p2x.x0, p2x.x1, df)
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
                fontSize={9}
                tickLine={false}
                axisLine={false}
                allowDataOverflow
                width={46}
                tickFormatter={(v) => `${Math.round(Number(v))}bp`}
                domain={repricingDisplayDomain}
                ticks={repricingTicks}
              />
              <Tooltip content={RepricingCountriesTooltip} />
              <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.45} />
              <ReferenceLine x={eventDate} stroke="hsl(var(--negative))" strokeDasharray="4 3" strokeOpacity={0.8} />
              {COUNTRIES.filter((c) => c.code !== "DE").map((c) => (
                <Line
                  key={`repricing-${c.code}`}
                  type="linear"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={c.code === "FR" ? 2.5 : 1.2}
                  strokeOpacity={c.code === "FR" ? 1 : 0.45}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <CoarseBrushNavigator
            navigatorData={repricingCoarse as Array<Record<string, unknown>>}
            brushRange={brush2 ?? initialPanel2Brush}
            onBrushChange={setBrush2}
          />
        </div>
      </div>

      <div className="px-3 pb-3">
        <div className="rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2 mb-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                {t("chart.repricing.panel3")}
              </p>
              <p className="text-[11px] text-muted-foreground mt-1.5 leading-snug">
                {t("chart.repricing.panel3Body")}
              </p>
            </div>
            <ChartPanelSettings
              title={t("chart.repricing.panel3")}
              value={axis3}
              onChange={setAxis3}
              onReset={() => setAxis3({ min: "", max: "" })}
            />
          </div>
        </div>
        <div style={{ height: "max(560px, min(76dvh, 1000px))" }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={560}>
            <LineChart data={main3} margin={{ top: 28, right: 10, bottom: 30, left: 2 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="date"
                ticks={p3x.ticks}
                tickFormatter={(d) =>
                  typeof d === "string"
                    ? adaptiveTickLabel(d, p3x.span, p3x.x0, p3x.x1, df)
                    : ""
                }
                stroke="hsl(var(--muted-foreground))"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                minTickGap={20}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={9}
                tickLine={false}
                axisLine={false}
                allowDataOverflow
                width={46}
                tickFormatter={(v) => `${Math.round(Number(v))}bp`}
                domain={pivotWindowDisplayDomain}
                ticks={pivotWindowTicks}
              />
              <Tooltip content={RepricingCountriesTooltip} />
              <ReferenceArea
                x1={pivotBandX1}
                x2={pivotBandX2}
                fill="hsl(var(--negative))"
                fillOpacity={0.09}
                strokeOpacity={0}
                ifOverflow="visible"
              />
              <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.45} />
              <ReferenceLine
                x={eventDate}
                stroke="hsl(var(--negative))"
                strokeWidth={2.5}
                strokeDasharray="4 3"
                label={{
                  value: t("chart.repricing.pivotLineLabel"),
                  position: "top",
                  fill: "hsl(var(--foreground))",
                  fontSize: 10,
                  fontWeight: 600,
                }}
              />
              {COUNTRIES.filter((c) => c.code !== "DE").map((c) => (
                <Line
                  key={`repricing-pivotwin-${c.code}`}
                  type="linear"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={c.code === "FR" ? 2.5 : 1.2}
                  strokeOpacity={c.code === "FR" ? 1 : 0.45}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <CoarseBrushNavigator
            navigatorData={repricingCoarse as Array<Record<string, unknown>>}
            brushRange={brushPivotWindow ?? initialPivotWindowBrush}
            onBrushChange={setBrushPivotWindow}
          />
        </div>
      </div>

      <div className="px-3 pb-3">
        <div className="flex items-center justify-between gap-3 rounded-md border border-border/70 bg-paper-deep/20 px-2.5 py-2 mb-2">
          <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {t("chart.repricing.panel4")}
          </p>
          <ChartPanelSettings
            title={t("chart.repricing.panel4")}
            value={axis4}
            onChange={setAxis4}
            onReset={() => setAxis4({ min: "", max: "" })}
          />
        </div>
        <div style={{ height: "max(560px, min(76dvh, 1000px))" }}>
          <ResponsiveContainer width="100%" height="100%" minHeight={560}>
            <LineChart data={main4} margin={{ top: 6, right: 10, bottom: 30, left: 2 }}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
              <XAxis
                dataKey="date"
                ticks={p4x.ticks}
                tickFormatter={(d) =>
                  typeof d === "string"
                    ? adaptiveTickLabel(d, p4x.span, p4x.x0, p4x.x1, df)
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
                fontSize={9}
                tickLine={false}
                axisLine={false}
                allowDataOverflow
                width={46}
                tickFormatter={(v) => `${Math.round(Number(v))}bp`}
                domain={absoluteRepricingDisplayDomain}
                ticks={absoluteRepricingTicks}
              />
              <Tooltip content={RepricingCountriesTooltip} />
              <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.45} />
              <ReferenceLine x={eventDate} stroke="hsl(var(--negative))" strokeDasharray="4 3" strokeOpacity={0.8} />
              {COUNTRIES.map((c) => (
                <Line
                  key={`repricing-abs-${c.code}`}
                  type="linear"
                  dataKey={c.code}
                  name={`${c.flag} ${displayCountryName(c.code, locale)}`}
                  stroke={COUNTRY_CHART_COLOR[c.code]}
                  strokeWidth={c.code === "FR" ? 2.5 : c.code === "DE" ? 1.8 : 1.2}
                  strokeOpacity={c.code === "FR" ? 1 : c.code === "DE" ? 0.9 : 0.45}
                  dot={false}
                  connectNulls
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
          <CoarseBrushNavigator
            navigatorData={absoluteRepricingCoarse as Array<Record<string, unknown>>}
            brushRange={brush3 ?? initialPanel4Brush}
            onBrushChange={setBrush3}
          />
        </div>
      </div>

      <div className="px-3 pb-below-chart-ui">
        <div className="relative z-[1] max-w-4xl rounded-xl border border-border/70 bg-paper-deep/25 px-3.5 py-3 text-left shadow-soft">
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {t("chart.repricing.bottomReadTitle")}
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-foreground/80">
            {t("chart.repricing.bottomReadBody")}
          </p>
        </div>
      </div>
    </div>
  );
}
