import { useMemo } from "react";
import { useAppStore } from "@/store/useAppStore";
import { DATES, FIRST_DATE, LAST_DATE, nearestDate } from "@/data/yields";
import { EVENTS, eventTitle } from "@/data/events";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { Slider } from "@/components/ui/slider";

const CATEGORY_DOT: Record<string, string> = {
  crisis: "bg-[hsl(var(--negative))]",
  policy: "bg-[hsl(var(--primary))]",
  political: "bg-foreground",
  shock: "bg-[hsl(var(--highlight))]",
};

/**
 * Compact date rail (slider + year ticks + event dots), same store binding as the main workspace footer.
 */
export function CompactTimelineStrip() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const date = useAppStore((s) => s.date);
  const setDate = useAppStore((s) => s.setDate);

  const idx = useMemo(() => DATES.indexOf(date), [date]);

  const eventMarkers = useMemo(() => {
    return EVENTS.map((e) => {
      const i = DATES.indexOf(nearestDate(e.date));
      return { ...e, pct: (i / Math.max(1, DATES.length - 1)) * 100 };
    });
  }, []);

  const yearTicks = useMemo(() => {
    const ticks: { year: number; pct: number }[] = [];
    const startYear = parseInt(FIRST_DATE.slice(0, 4), 10);
    const endYear = parseInt(LAST_DATE.slice(0, 4), 10);
    for (let y = startYear; y <= endYear; y++) {
      const target = `${y}-01-02`;
      const i = DATES.indexOf(nearestDate(target));
      if (i >= 0) ticks.push({ year: y, pct: (i / Math.max(1, DATES.length - 1)) * 100 });
    }
    return ticks;
  }, []);

  const ariaLabel = t("chart.all.compactTimelineAria" as MessageKey);

  return (
    <div className="mt-2.5 pt-2.5 border-t border-border/70">
      <div className="flex items-baseline justify-between gap-2 mb-2 px-0.5">
        <span className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
          {t("timeline.asOf")}
        </span>
        <span className="font-serif text-[15px] sm:text-[16px] leading-none tabular text-foreground">
          {df(date, "d MMM yyyy")}
        </span>
      </div>

      <div className="relative pt-4 pb-4">
        <div className="absolute inset-x-0 top-0 h-4 pointer-events-none">
          {eventMarkers.map((e) => (
            <div
              key={e.date + eventTitle(e, locale)}
              className="absolute -translate-x-1/2 group pointer-events-auto"
              style={{ left: `${e.pct}%` }}
            >
              <div className="flex flex-col items-center">
                <span
                  className={`h-1 w-1 rounded-full ${CATEGORY_DOT[e.category]} opacity-70 group-hover:opacity-100 transition-opacity`}
                />
                <span className="block w-px h-2 bg-border group-hover:bg-foreground/50 transition-colors" />
              </div>
              <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 hidden group-hover:block bg-popover text-popover-foreground text-[10px] px-2 py-1 rounded-md shadow-elevated whitespace-nowrap border border-border z-10 pointer-events-none">
                <span className="tabular text-muted-foreground mr-1">{df(e.date, "MMM yyyy")}</span>
                <span className="font-medium">{eventTitle(e, locale)}</span>
              </div>
            </div>
          ))}
        </div>

        <Slider
          aria-label={t("chart.all.compactTimelineAria")}
          min={0}
          max={DATES.length - 1}
          step={1}
          value={[Math.max(0, idx)]}
          onValueChange={([v]) => setDate(DATES[v])}
          className="[&_[role=slider]]:h-4 [&_[role=slider]]:w-4"
        />

        <div className="absolute inset-x-0 bottom-0 h-4 pointer-events-none">
          {yearTicks.map((tick) => {
            const major =
              tick.year % 4 === 0 ||
              tick.year === yearTicks[0]?.year ||
              tick.year === yearTicks[yearTicks.length - 1]?.year;
            return (
              <div
                key={tick.year}
                className="absolute -translate-x-1/2 flex flex-col items-center"
                style={{ left: `${tick.pct}%` }}
              >
                <span className="block w-px bg-border" style={{ height: major ? 5 : 3 }} />
                {major && (
                  <span className="text-[9px] tabular text-muted-foreground mt-0.5 leading-none">
                    {tick.year}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
