import { useEffect, useMemo, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid, Area, AreaChart,
  Brush,
} from "recharts";
import { useAppStore } from "@/store/useAppStore";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { BY_COUNTRY } from "@/data/yields";
import { EVENTS, eventDescription, eventThatDay, eventTitle } from "@/data/events";
import { eventCategoryMessageKey } from "@/i18n/eventCategory";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { formatBps, getBenchmarkYield } from "@/lib/finance";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";
import {
  buildNiceBpTicks,
  buildYieldPctTicks,
  collectNumericFromRows,
  paddedDomain,
  resolveBrushIndices,
  type BrushIndexRange,
} from "@/lib/chartBrush";
import {
  adaptiveTickLabel,
  adaptiveTickTargetCount,
  buildAdaptiveXTickDates,
  daySpanUtc,
} from "@/lib/chartTimeAxis";

function StatCard({
  label,
  value,
  unit,
  sub,
}: {
  label: string;
  value: string;
  unit?: string;
  sub?: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 shadow-soft">
      <p className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className="font-serif text-[26px] tabular leading-none mt-2">
        {value}
        {unit && (
          <span className="text-muted-foreground text-[14px] ml-0.5">{unit}</span>
        )}
      </p>
      {sub && (
        <p className="text-[11px] text-muted-foreground mt-1.5">{sub}</p>
      )}
    </div>
  );
}

export function CountryDetailDrawer() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const code = useAppStore((s) => s.selectedCountry);
  const select = useAppStore((s) => s.selectCountry);
  const benchmark = useAppStore((s) => s.benchmark);
  const date = useAppStore((s) => s.date);

  const country = code ? COUNTRY_BY_CODE[code] : null;
  const name = code ? displayCountryName(code, locale) : "";

  const series = useMemo(() => {
    if (!code) return [];
    const all = BY_COUNTRY[code];
    const out: { date: string; y: number; bench: number; spread: number }[] = [];
    for (const r of all) {
      const b = getBenchmarkYield(r.date, benchmark) ?? 0;
      out.push({ date: r.date, y: r.yield_10y, bench: b, spread: (r.yield_10y - b) * 100 });
    }
    return out;
  }, [code, benchmark]);

  const events = useMemo(() => {
    if (!code) return [];
    return EVENTS.filter((e) => !e.countries || e.countries.includes(code));
  }, [code]);

  const [yieldBrushRange, setYieldBrushRange] = useState<BrushIndexRange>(null);
  const [spreadBrushRange, setSpreadBrushRange] = useState<BrushIndexRange>(null);
  useEffect(() => {
    setYieldBrushRange(null);
    setSpreadBrushRange(null);
  }, [code, benchmark]);

  const { start: yBs, end: yBe } = resolveBrushIndices(yieldBrushRange, series.length);
  const visibleYieldDomain = useMemo<[number, number]>(() => {
    const vals = collectNumericFromRows(
      series as unknown as Array<Record<string, unknown>>,
      yBs,
      yBe,
      ["y", "bench"],
    );
    if (!vals.length) return [0, 5];
    const [lo, hi] = paddedDomain(vals, 0.12);
    return [+lo.toFixed(4), +hi.toFixed(4)];
  }, [series, yBs, yBe]);
  const yieldTicks = useMemo(
    () => buildYieldPctTicks(visibleYieldDomain[0], visibleYieldDomain[1]),
    [visibleYieldDomain],
  );

  const { start: spBs, end: spBe } = resolveBrushIndices(spreadBrushRange, series.length);
  const visibleSpreadDomain = useMemo<[number, number]>(() => {
    const vals = collectNumericFromRows(
      series as unknown as Array<Record<string, unknown>>,
      spBs,
      spBe,
      ["spread"],
    );
    if (!vals.length) return [-50, 50];
    return paddedDomain(vals, 0.12);
  }, [series, spBs, spBe]);
  const spreadTicks = useMemo(
    () => buildNiceBpTicks(visibleSpreadDomain[0], visibleSpreadDomain[1]),
    [visibleSpreadDomain],
  );

  const yieldVisibleDates = useMemo(
    () => series.slice(yBs, yBe + 1).map((r) => String(r.date)),
    [series, yBs, yBe],
  );
  const yieldSpanDays = useMemo(() => {
    if (yieldVisibleDates.length < 2) return 0;
    return daySpanUtc(yieldVisibleDates[0], yieldVisibleDates[yieldVisibleDates.length - 1]);
  }, [yieldVisibleDates]);
  const yieldXStart = yieldVisibleDates[0] ?? "";
  const yieldXEnd = yieldVisibleDates[yieldVisibleDates.length - 1] ?? "";
  const yieldXTicks = useMemo(
    () =>
      buildAdaptiveXTickDates(
        yieldVisibleDates,
        adaptiveTickTargetCount(yieldSpanDays),
        yieldSpanDays,
        yieldXStart,
        yieldXEnd,
        df,
      ),
    [yieldVisibleDates, yieldSpanDays, yieldXStart, yieldXEnd, df],
  );

  const spreadVisibleDates = useMemo(
    () => series.slice(spBs, spBe + 1).map((r) => String(r.date)),
    [series, spBs, spBe],
  );
  const spreadSpanDays = useMemo(() => {
    if (spreadVisibleDates.length < 2) return 0;
    return daySpanUtc(spreadVisibleDates[0], spreadVisibleDates[spreadVisibleDates.length - 1]);
  }, [spreadVisibleDates]);
  const spreadXStart = spreadVisibleDates[0] ?? "";
  const spreadXEnd = spreadVisibleDates[spreadVisibleDates.length - 1] ?? "";
  const spreadXTicks = useMemo(
    () =>
      buildAdaptiveXTickDates(
        spreadVisibleDates,
        adaptiveTickTargetCount(spreadSpanDays),
        spreadSpanDays,
        spreadXStart,
        spreadXEnd,
        df,
      ),
    [spreadVisibleDates, spreadSpanDays, spreadXStart, spreadXEnd, df],
  );

  if (!code || !country) return null;

  // Find the data point closest to the active date
  const activePoint = (() => {
    if (!series.length) return null;
    let best = series[0];
    for (const s of series) {
      if (s.date <= date) best = s;
      else break;
    }
    return best;
  })();
  const last = series[series.length - 1];
  const minY = Math.min(...series.map((s) => s.y));
  const maxY = Math.max(...series.map((s) => s.y));

  const benchLabel = benchmark === "AVG" ? t("avg.short") : benchmark;

  return (
    <Sheet open={!!code} onOpenChange={(o) => !o && select(null)}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-2xl overflow-y-auto bg-background border-l border-border p-0"
      >
        <div className="px-6 py-5 border-b border-border bg-paper-deep/40">
          <SheetHeader className="text-left">
            <SheetTitle className="flex items-center gap-4">
              <span
                className="text-[36px] leading-none"
                style={{ fontFamily: '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif' }}
              >
                {country.flag}
              </span>
              <div>
                <p className="text-tiny mb-1">{t("drawer.detail")}</p>
                <div className="font-serif text-[32px] leading-none tracking-tight">
                  {name}
                </div>
                <div className="text-[11px] text-muted-foreground tabular mt-1.5 uppercase tracking-[0.12em]">
                  {t("drawer.sub", { code: country.code })}
                </div>
              </div>
            </SheetTitle>
          </SheetHeader>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-3">
            <StatCard
              label={t("drawer.asOf", { date: df(date, "d MMM yyyy") })}
              value={activePoint ? activePoint.y.toFixed(2) : "—"}
              unit="%"
              sub={t("drawer.yield10")}
            />
            <StatCard
              label={t("drawer.spreadVs", { b: benchLabel })}
              value={activePoint ? formatBps(activePoint.spread) : "—"}
              sub={t("drawer.bpsSub")}
            />
            <StatCard
              label={t("drawer.range15")}
              value={`${minY.toFixed(1)}–${maxY.toFixed(1)}`}
              unit="%"
              sub={t("drawer.rangeSub")}
            />
          </div>

          {/* Yield vs benchmark */}
          <section>
            <div className="flex items-baseline justify-between mb-2">
              <h4 className="text-tiny">Yield vs benchmark</h4>
              <div className="flex items-center gap-3 text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-[2px] w-3 bg-[hsl(var(--primary))]" />
                  {country.code}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="inline-block h-[2px] w-3 border-t border-dashed border-muted-foreground" />
                  {benchLabel}
                </span>
              </div>
            </div>
            <div
              className="rounded-lg border border-border p-3 bg-card shadow-soft"
              style={{ height: "max(480px, min(50dvh, 600px))" }}
            >
              <ResponsiveContainer width="100%" height="100%" minHeight={480}>
                <AreaChart data={series} margin={{ top: 6, right: 8, bottom: 30, left: -16 }}>
                  <defs>
                    <linearGradient id="yfill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
                  <XAxis
                    dataKey="date"
                    ticks={yieldXTicks}
                    tickFormatter={(d) =>
                      typeof d === "string"
                        ? adaptiveTickLabel(d, yieldSpanDays, yieldXStart, yieldXEnd, df)
                        : ""
                    }
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                    domain={visibleYieldDomain}
                    ticks={yieldTicks.length >= 3 ? yieldTicks : undefined}
                    tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
                  />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12, boxShadow: "var(--shadow-elevated)" }}
                    labelFormatter={(d) => df(String(d), "d MMM yyyy")}
                    formatter={(v: number, seriesName) => [
                      `${v.toFixed(2)}%`,
                      seriesName === "y" ? name : t("drawer.benchmark"),
                    ]}
                  />
                  <ReferenceLine x={date} stroke="hsl(var(--foreground))" strokeOpacity={0.4} strokeDasharray="2 3" />
                  <Area type="monotone" dataKey="y" stroke="hsl(var(--primary))" strokeWidth={1.6} fill="url(#yfill)" dot={false} />
                  <Line type="monotone" dataKey="bench" stroke="hsl(var(--muted-foreground))" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                  <Brush
                    dataKey="date"
                    height={28}
                    stroke="hsl(var(--muted-foreground))"
                    travellerWidth={10}
                    tickFormatter={(d) => d.slice(0, 4)}
                    onChange={(range) => {
                      if (
                        range &&
                        typeof range.startIndex === "number" &&
                        typeof range.endIndex === "number"
                      ) {
                        setYieldBrushRange({ startIndex: range.startIndex, endIndex: range.endIndex });
                      }
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Spread */}
          <section>
            <div className="flex items-baseline justify-between mb-2">
              <h4 className="text-tiny">{t("drawer.spreadTime")}</h4>
              <span className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                {t("stats.vs", { b: benchLabel })}
              </span>
            </div>
            <div
              className="rounded-lg border border-border p-3 bg-card shadow-soft"
              style={{ height: "max(352px, min(40dvh, 480px))" }}
            >
              <ResponsiveContainer width="100%" height="100%" minHeight={320}>
                <LineChart data={series} margin={{ top: 6, right: 8, bottom: 30, left: -16 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
                  <XAxis
                    dataKey="date"
                    ticks={spreadXTicks}
                    tickFormatter={(d) =>
                      typeof d === "string"
                        ? adaptiveTickLabel(d, spreadSpanDays, spreadXStart, spreadXEnd, df)
                        : ""
                    }
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="hsl(var(--muted-foreground))"
                    fontSize={10}
                    tickLine={false}
                    axisLine={false}
                    width={40}
                    domain={visibleSpreadDomain}
                    ticks={spreadTicks}
                    tickFormatter={(v) => `${Math.round(Number(v))}bp`}
                  />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12, boxShadow: "var(--shadow-elevated)" }}
                    labelFormatter={(d) => df(String(d), "d MMM yyyy")}
                    formatter={(v: number) => [`${(v as number).toFixed(0)} bp`, t("drawer.spreadLabel")]}
                  />
                  <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                  <Line type="monotone" dataKey="spread" stroke="hsl(var(--primary))" strokeWidth={1.4} dot={false} />
                  <Brush
                    dataKey="date"
                    height={28}
                    stroke="hsl(var(--muted-foreground))"
                    travellerWidth={10}
                    tickFormatter={(d) => d.slice(0, 4)}
                    onChange={(range) => {
                      if (
                        range &&
                        typeof range.startIndex === "number" &&
                        typeof range.endIndex === "number"
                      ) {
                        setSpreadBrushRange({ startIndex: range.startIndex, endIndex: range.endIndex });
                      }
                    }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Country events */}
          {events.length > 0 && (
            <section>
              <h4 className="text-tiny mb-2">{t("drawer.events")}</h4>
              <ul className="space-y-2">
                {events.map((e) => (
                  <li
                    key={e.date + eventTitle(e, locale)}
                    className="rounded-lg border border-border p-3.5 bg-card shadow-soft"
                  >
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-[11px] tabular text-muted-foreground">
                        {df(e.date, "d MMM yyyy")}
                      </span>
                      <span className="text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                        {t(eventCategoryMessageKey(e.category))}
                      </span>
                    </div>
                    <p className="text-[13.5px] font-medium leading-tight">{eventTitle(e, locale)}</p>
                    <div className="mt-2 rounded-md border border-border/80 bg-muted/45 px-2.5 py-2">
                      <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        {t("events.thatDayLabel")}
                      </p>
                      <p className="text-[13px] text-foreground leading-snug mt-1">{eventThatDay(e, locale)}</p>
                    </div>
                    <p className="text-[12px] text-muted-foreground mt-2 leading-snug">
                      {eventDescription(e, locale)}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="text-[10.5px] text-muted-foreground/80 pt-2">
            {last
              ? t("drawer.footer", { last: df(last.date, "MMM yyyy") })
              : t("drawer.footer", { last: "—" })}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
