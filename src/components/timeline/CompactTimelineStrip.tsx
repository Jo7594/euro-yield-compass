import { useEffect, useMemo, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { DATES, FIRST_DATE, LAST_DATE, nearestDate } from "@/data/yields";
import { EVENTS, eventThatDay, eventTitle } from "@/data/events";
import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { timelineEpisodeContextForDate } from "@/lib/timelineEpisodeContext";
import { cn } from "@/lib/utils";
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
  const playing = useAppStore((s) => s.playing);
  const setPlaying = useAppStore((s) => s.setPlaying);
  const [pinnedTip, setPinnedTip] = useState<string | null>(null);

  useEffect(() => {
    setPinnedTip(null);
  }, [date]);

  const episodeCtx = useMemo(() => timelineEpisodeContextForDate(date), [date]);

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

      {episodeCtx && (
        <div className="mb-2 rounded-md border border-border/80 bg-muted/50 px-2.5 py-2">
          <p className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-0.5">
            {episodeCtx.mode === "onDate" ? t("timeline.episodeOnDate") : t("timeline.episodeNearest")}
          </p>
          <p className="text-[12px] font-medium text-foreground leading-snug">{eventTitle(episodeCtx.event, locale)}</p>
          <p className="text-[11px] text-foreground/95 mt-1 leading-snug">{eventThatDay(episodeCtx.event, locale)}</p>
          {episodeCtx.mode === "nearest" && episodeCtx.tradingDaysAway > 0 && (
            <p className="text-[9.5px] text-muted-foreground mt-1 tabular-nums">
              {t("timeline.episodeDistance", { n: episodeCtx.tradingDaysAway })}
            </p>
          )}
        </div>
      )}

      <p className="text-[9px] text-muted-foreground mb-1.5 px-0.5">{t("timeline.markerHint")}</p>

      <div className="flex items-stretch gap-2">
        <button
          type="button"
          onClick={() => setPlaying(!playing)}
          className="mt-1 h-8 w-8 shrink-0 self-center rounded-full bg-foreground text-background flex items-center justify-center shadow-soft hover:opacity-90 transition-opacity"
          aria-label={playing ? t("timeline.pause") : t("timeline.play")}
        >
          {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
        </button>
        <div className="relative min-w-0 flex-1 pt-4 pb-4">
        <div className="absolute inset-x-0 top-0 h-4 pointer-events-none">
          {eventMarkers.map((e) => (
            <button
              key={e.date + eventTitle(e, locale)}
              type="button"
              className={cn(
                "absolute -translate-x-1/2 top-0 group touch-manipulation bg-transparent border-0 p-0 cursor-pointer pointer-events-auto flex flex-col items-center min-w-[26px] min-h-[26px] justify-start",
                pinnedTip === e.date && "z-30",
              )}
              style={{ left: `${e.pct}%` }}
              aria-expanded={pinnedTip === e.date}
              aria-label={`${df(e.date, "d MMM yyyy")} — ${eventTitle(e, locale)}`}
              onClick={(ev) => {
                ev.stopPropagation();
                setPinnedTip((p) => (p === e.date ? null : e.date));
              }}
            >
              <span
                className={`h-1 w-1 rounded-full shrink-0 ${CATEGORY_DOT[e.category]} opacity-80 group-hover:opacity-100 transition-opacity ${
                  pinnedTip === e.date ? "opacity-100 ring-1 ring-offset-1 ring-offset-background ring-foreground/30" : ""
                }`}
              />
              <span className="block w-px h-2 bg-border group-hover:bg-foreground/50 transition-colors" />
              <span
                className={cn(
                  "absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[10px] px-2 py-1.5 rounded-md shadow-elevated max-w-[min(18rem,calc(100vw-2rem))] w-max text-left border border-border z-40 pointer-events-none",
                  pinnedTip === e.date ? "block" : "hidden md:group-hover:block",
                )}
              >
                <span className="block tabular text-muted-foreground mb-0.5">{df(e.date, "d MMM yyyy")}</span>
                <span className="block font-medium leading-snug text-foreground">{eventTitle(e, locale)}</span>
                <span className="block text-muted-foreground mt-1 leading-snug border-t border-border/60 pt-1">
                  {eventThatDay(e, locale)}
                </span>
              </span>
            </button>
          ))}
        </div>

        <Slider
          aria-label={t("chart.all.compactTimelineAria" satisfies MessageKey)}
          min={0}
          max={DATES.length - 1}
          step={1}
          value={[Math.max(0, idx)]}
          onValueChange={([v]) => {
            setPlaying(false);
            setDate(DATES[v]);
          }}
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
    </div>
  );
}
