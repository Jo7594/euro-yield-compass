import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid, Area, AreaChart,
} from "recharts";
import { useAppStore } from "@/store/useAppStore";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { BY_COUNTRY } from "@/data/yields";
import { EVENTS } from "@/data/events";
import { formatPct, formatBps, getBenchmarkYield } from "@/lib/finance";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";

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
  const code = useAppStore((s) => s.selectedCountry);
  const select = useAppStore((s) => s.selectCountry);
  const benchmark = useAppStore((s) => s.benchmark);
  const date = useAppStore((s) => s.date);

  const country = code ? COUNTRY_BY_CODE[code] : null;

  const series = useMemo(() => {
    if (!code) return [];
    const all = BY_COUNTRY[code];
    const out: { date: string; y: number; bench: number; spread: number }[] = [];
    let lastMonth = "";
    for (const r of all) {
      const m = r.date.slice(0, 7);
      if (m === lastMonth) continue;
      lastMonth = m;
      const b = getBenchmarkYield(r.date, benchmark) ?? 0;
      out.push({ date: r.date, y: r.yield_10y, bench: b, spread: (r.yield_10y - b) * 100 });
    }
    return out;
  }, [code, benchmark]);

  const events = useMemo(() => {
    if (!code) return [];
    return EVENTS.filter((e) => !e.countries || e.countries.includes(code));
  }, [code]);

  if (!code || !country) return null;

  // Find the data point closest to the active date
  const activePoint = (() => {
    if (!series.length) return null;
    const target = date.slice(0, 7);
    return series.find((s) => s.date.slice(0, 7) === target) ?? series[series.length - 1];
  })();
  const last = series[series.length - 1];
  const minY = Math.min(...series.map((s) => s.y));
  const maxY = Math.max(...series.map((s) => s.y));

  const benchLabel = benchmark === "AVG" ? "Avg" : benchmark;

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
                <p className="text-tiny mb-1">Country detail</p>
                <div className="font-serif text-[32px] leading-none tracking-tight">
                  {country.name}
                </div>
                <div className="text-[11px] text-muted-foreground tabular mt-1.5 uppercase tracking-[0.12em]">
                  10-year sovereign · {country.code}
                </div>
              </div>
            </SheetTitle>
          </SheetHeader>
        </div>

        <div className="px-6 py-5 space-y-6">
          {/* Stat cards */}
          <div className="grid grid-cols-3 gap-3">
            <StatCard
              label={`As of ${format(parseISO(date), "d MMM yyyy")}`}
              value={activePoint ? activePoint.y.toFixed(2) : "—"}
              unit="%"
              sub="10Y yield"
            />
            <StatCard
              label={`Spread vs ${benchLabel}`}
              value={activePoint ? formatBps(activePoint.spread) : "—"}
              sub="basis points"
            />
            <StatCard
              label="15-yr range"
              value={`${minY.toFixed(1)}–${maxY.toFixed(1)}`}
              unit="%"
              sub="since 2010"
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
            <div className="h-60 rounded-lg border border-border p-3 bg-card shadow-soft">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={series} margin={{ top: 6, right: 8, bottom: 0, left: -16 }}>
                  <defs>
                    <linearGradient id="yfill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(0, 4)} stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} width={36} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12, boxShadow: "var(--shadow-elevated)" }}
                    labelFormatter={(d) => format(parseISO(d as string), "d MMM yyyy")}
                    formatter={(v: number, name) => [`${v.toFixed(2)}%`, name === "y" ? country.name : "Benchmark"]}
                  />
                  <ReferenceLine x={date.slice(0, 7) + "-01"} stroke="hsl(var(--foreground))" strokeOpacity={0.4} strokeDasharray="2 3" />
                  <Area type="monotone" dataKey="y" stroke="hsl(var(--primary))" strokeWidth={1.6} fill="url(#yfill)" dot={false} />
                  <Line type="monotone" dataKey="bench" stroke="hsl(var(--muted-foreground))" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Spread */}
          <section>
            <div className="flex items-baseline justify-between mb-2">
              <h4 className="text-tiny">Spread over time (bp)</h4>
              <span className="text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                vs {benchLabel}
              </span>
            </div>
            <div className="h-44 rounded-lg border border-border p-3 bg-card shadow-soft">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={series} margin={{ top: 6, right: 8, bottom: 0, left: -16 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
                  <XAxis dataKey="date" tickFormatter={(d) => d.slice(0, 4)} stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} axisLine={false} width={36} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 12, boxShadow: "var(--shadow-elevated)" }}
                    labelFormatter={(d) => format(parseISO(d as string), "d MMM yyyy")}
                    formatter={(v: number) => [`${(v as number).toFixed(0)} bp`, "Spread"]}
                  />
                  <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeOpacity={0.5} />
                  <Line type="monotone" dataKey="spread" stroke="hsl(var(--primary))" strokeWidth={1.4} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Country events */}
          {events.length > 0 && (
            <section>
              <h4 className="text-tiny mb-2">Country events</h4>
              <ul className="space-y-2">
                {events.map((e) => (
                  <li
                    key={e.title}
                    className="rounded-lg border border-border p-3.5 bg-card shadow-soft"
                  >
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="text-[11px] tabular text-muted-foreground">
                        {format(parseISO(e.date), "d MMM yyyy")}
                      </span>
                      <span className="text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                        {e.category}
                      </span>
                    </div>
                    <p className="text-[13.5px] font-medium leading-tight">{e.title}</p>
                    <p className="text-[12px] text-muted-foreground mt-1 leading-snug">
                      {e.description}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="text-[10.5px] text-muted-foreground/80 pt-2">
            Active marker reflects the date set on the main timeline · Last available:{" "}
            {last && format(parseISO(last.date), "MMM yyyy")}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
