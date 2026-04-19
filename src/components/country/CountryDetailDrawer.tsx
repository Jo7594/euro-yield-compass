import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid,
} from "recharts";
import { useAppStore } from "@/store/useAppStore";
import { COUNTRY_BY_CODE } from "@/data/countries";
import { BY_COUNTRY } from "@/data/yields";
import { EVENTS } from "@/data/events";
import { formatPct, formatBps, getBenchmarkYield } from "@/lib/finance";
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from "@/components/ui/sheet";

export function CountryDetailDrawer() {
  const code = useAppStore((s) => s.selectedCountry);
  const select = useAppStore((s) => s.selectCountry);
  const benchmark = useAppStore((s) => s.benchmark);
  const date = useAppStore((s) => s.date);

  const country = code ? COUNTRY_BY_CODE[code] : null;

  const series = useMemo(() => {
    if (!code) return [];
    // Down-sample to monthly for performance.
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
  const last = series[series.length - 1];

  return (
    <Sheet open={!!code} onOpenChange={(o) => !o && select(null)}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader className="mb-4">
          <SheetTitle className="flex items-center gap-3">
            <span className="text-3xl">{country.flag}</span>
            <div>
              <div className="font-serif text-3xl leading-none">{country.name}</div>
              <div className="text-xs text-muted-foreground tabular mt-1">
                10-year sovereign · {country.code}
              </div>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="rounded-md border border-border p-3">
            <p className="text-tiny">As of {format(parseISO(date), "d MMM yyyy")}</p>
            <p className="font-serif text-2xl tabular mt-1">{last ? formatPct(last.y) : "—"}</p>
            <p className="text-[11px] text-muted-foreground">10Y yield</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-tiny">Spread vs {benchmark === "AVG" ? "Avg" : benchmark}</p>
            <p className="font-serif text-2xl tabular mt-1">{last ? formatBps(last.spread) : "—"}</p>
            <p className="text-[11px] text-muted-foreground">basis points</p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-tiny">Sample range</p>
            <p className="font-serif text-2xl tabular mt-1">
              {Math.min(...series.map((s) => s.y)).toFixed(1)}–{Math.max(...series.map((s) => s.y)).toFixed(1)}%
            </p>
            <p className="text-[11px] text-muted-foreground">since 2010</p>
          </div>
        </div>

        <section className="mb-6">
          <h4 className="text-tiny mb-2">Yield vs benchmark</h4>
          <div className="h-56 rounded-md border border-border p-2 bg-card">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(d) => d.slice(0, 4)} stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} width={36} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }}
                  labelFormatter={(d) => format(parseISO(d as string), "d MMM yyyy")}
                  formatter={(v: number, name) => [`${v.toFixed(2)}%`, name === "y" ? country.name : "Benchmark"]}
                />
                <ReferenceLine x={date.slice(0, 7) + "-01"} stroke="hsl(var(--foreground))" strokeDasharray="2 2" />
                <Line type="monotone" dataKey="bench" stroke="hsl(var(--muted-foreground))" strokeWidth={1} dot={false} strokeDasharray="3 3" />
                <Line type="monotone" dataKey="y" stroke="hsl(var(--primary))" strokeWidth={1.6} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="mb-6">
          <h4 className="text-tiny mb-2">Spread over time (bps)</h4>
          <div className="h-40 rounded-md border border-border p-2 bg-card">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ top: 8, right: 8, bottom: 4, left: -12 }}>
                <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="2 4" vertical={false} />
                <XAxis dataKey="date" tickFormatter={(d) => d.slice(0, 4)} stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} tickLine={false} width={36} />
                <Tooltip
                  contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: 6, fontSize: 12 }}
                  labelFormatter={(d) => format(parseISO(d as string), "d MMM yyyy")}
                  formatter={(v: number) => [`${(v as number).toFixed(0)} bp`, "Spread"]}
                />
                <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" />
                <Line type="monotone" dataKey="spread" stroke="hsl(var(--primary))" strokeWidth={1.4} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {events.length > 0 && (
          <section>
            <h4 className="text-tiny mb-2">Country events</h4>
            <ul className="space-y-2">
              {events.map((e) => (
                <li key={e.title} className="rounded-md border border-border p-3">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-[11px] tabular text-muted-foreground">{format(parseISO(e.date), "d MMM yyyy")}</span>
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{e.category}</span>
                  </div>
                  <p className="text-sm font-medium">{e.title}</p>
                  <p className="text-[12px] text-muted-foreground mt-0.5">{e.description}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </SheetContent>
    </Sheet>
  );
}
