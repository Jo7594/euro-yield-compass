import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { DATES, FIRST_DATE, LAST_DATE, nearestDate } from "@/data/yields";
import { EVENTS, eventThatDay, eventTitle } from "@/data/events";
import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { timelineEpisodeContextForDate } from "@/lib/timelineEpisodeContext";
import { cn } from "@/lib/utils";
import { Slider } from "@/components/ui/slider";

const PRESET_KEYS: { labelKey: MessageKey; start: string; end: string }[] = [
  { labelKey: "timeline.preset.euroCrisis", start: "2010-04-01", end: "2012-12-31" },
  { labelKey: "timeline.preset.draghi", start: "2012-07-26", end: "2019-10-31" },
  { labelKey: "timeline.preset.covid", start: "2020-02-15", end: "2020-12-31" },
  { labelKey: "timeline.preset.tightening", start: "2022-01-01", end: "2023-12-31" },
  { labelKey: "timeline.preset.today", start: FIRST_DATE, end: LAST_DATE },
];

const CATEGORY_DOT: Record<string, string> = {
  crisis: "bg-[hsl(var(--negative))]",
  policy: "bg-[hsl(var(--primary))]",
  political: "bg-foreground",
  shock: "bg-[hsl(var(--highlight))]",
};

export function Timeline() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const date = useAppStore((s) => s.date);
  const setDate = useAppStore((s) => s.setDate);
  const playing = useAppStore((s) => s.playing);
  const setPlaying = useAppStore((s) => s.setPlaying);
  const speed = useAppStore((s) => s.speed);
  const setSpeed = useAppStore((s) => s.setSpeed);
  const [pinnedTip, setPinnedTip] = useState<string | null>(null);
  /** Compact “lowered” bar: slimmer footer so it hides less of the page (page 1). */
  const [footerCompact, setFooterCompact] = useState(false);

  useEffect(() => {
    setPinnedTip(null);
  }, [date]);

  const episodeCtx = useMemo(() => timelineEpisodeContextForDate(date), [date]);

  const presets = useMemo(
    () => PRESET_KEYS.map((p) => ({ ...p, label: t(p.labelKey) })),
    [t],
  );

  const idx = useMemo(() => DATES.indexOf(date), [date]);
  const progress = (idx / Math.max(1, DATES.length - 1)) * 100;

  const eventMarkers = useMemo(() => {
    return EVENTS.map((e) => {
      const i = DATES.indexOf(nearestDate(e.date));
      return { ...e, pct: (i / (DATES.length - 1)) * 100 };
    });
  }, []);

  // Year tick marks for visual rhythm
  const yearTicks = useMemo(() => {
    const ticks: { year: number; pct: number }[] = [];
    const startYear = parseInt(FIRST_DATE.slice(0, 4));
    const endYear = parseInt(LAST_DATE.slice(0, 4));
    for (let y = startYear; y <= endYear; y++) {
      const target = `${y}-01-02`;
      const i = DATES.indexOf(nearestDate(target));
      if (i >= 0) ticks.push({ year: y, pct: (i / (DATES.length - 1)) * 100 });
    }
    return ticks;
  }, []);

  return (
    <footer className="border-t border-border bg-card/85 backdrop-blur-md sticky bottom-0 z-20 shadow-[0_-8px_24px_-12px_hsl(220_15%_9%/0.08)]">
      <div className={cn("px-4 md:px-8 pt-3", footerCompact ? "pb-2" : "pb-4")}>
        {/* Top control row */}
        <div className={cn("flex items-center gap-3", footerCompact ? "mb-2" : "mb-3")}>
          <button
            onClick={() => setPlaying(!playing)}
            className="h-9 w-9 rounded-full bg-foreground text-background flex items-center justify-center hover:opacity-90 transition-opacity shadow-soft"
            aria-label={playing ? t("timeline.pause") : t("timeline.play")}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
          </button>
          <button
            onClick={() => {
              setDate(FIRST_DATE);
              setPlaying(false);
            }}
            aria-label={t("timeline.reset")}
            className="h-9 w-9 rounded-full border border-border hover:border-border-strong text-muted-foreground hover:text-foreground transition-colors flex items-center justify-center"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <div className="flex items-center control-surface h-8 p-0.5 ml-1">
            {[
              { label: "1d", days: 1 },
              { label: "0.5×", days: 3 },
              { label: "1×", days: 5 },
              { label: "2×", days: 10 },
              { label: "4×", days: 20 },
            ].map(({ label, days }) => {
              const active = speed === days;
              return (
                <button
                  key={label}
                  onClick={() => setSpeed(days)}
                  className={`px-2.5 h-7 text-[10.5px] tabular font-medium rounded-[3px] transition-colors ${
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {!footerCompact && (
            <div className="hidden md:flex items-center gap-1.5 ml-2 flex-wrap">
              {presets.map((p) => (
                <button
                  key={p.labelKey}
                  onClick={() => {
                    setPlaying(false);
                    setDate(nearestDate(p.end));
                  }}
                  className="px-2.5 h-7 text-[10.5px] uppercase tracking-[0.12em] rounded-[3px] border border-border text-muted-foreground hover:text-foreground hover:border-border-strong transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFooterCompact((c) => !c)}
              className="h-9 w-9 shrink-0 rounded-full border border-border text-muted-foreground hover:text-foreground hover:border-border-strong flex items-center justify-center transition-colors"
              aria-expanded={!footerCompact}
              aria-label={footerCompact ? t("timeline.expandFooter") : t("timeline.collapseFooter")}
            >
              {footerCompact ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            <div className="flex items-baseline gap-2">
              <span className="text-tiny hidden md:inline">{t("timeline.asOf")}</span>
              <span className="font-serif text-[18px] leading-none tabular">
                {df(date, "d MMM yyyy")}
              </span>
            </div>
          </div>
        </div>

        {!footerCompact && episodeCtx && (
          <div className="mb-3 rounded-lg border border-border bg-muted/55 px-3 py-2.5 shadow-soft">
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-1">
              {episodeCtx.mode === "onDate"
                ? t("timeline.episodeOnDate")
                : t("timeline.episodeNearest")}
            </p>
            <p className="text-[13px] font-medium text-foreground leading-snug">
              {eventTitle(episodeCtx.event, locale)}
            </p>
            <p className="text-[12px] text-foreground/95 mt-1.5 leading-relaxed">
              {eventThatDay(episodeCtx.event, locale)}
            </p>
            {episodeCtx.mode === "nearest" && episodeCtx.tradingDaysAway > 0 && (
              <p className="text-[10.5px] text-muted-foreground mt-1.5 tabular-nums">
                {t("timeline.episodeDistance", { n: episodeCtx.tradingDaysAway })}
              </p>
            )}
          </div>
        )}

        {!footerCompact && (
          <p className="text-[10px] text-muted-foreground mb-2">{t("timeline.markerHint")}</p>
        )}

        {/* Track */}
        <div className={cn("relative", footerCompact ? "pt-3 pb-4" : "pt-5 pb-5")}>
          {/* Event markers above the track */}
          <div className="absolute inset-x-0 top-0 h-5 pointer-events-none">
            {eventMarkers.map((e) => (
              <button
                key={e.date + eventTitle(e, locale)}
                type="button"
                className={cn(
                  "absolute -translate-x-1/2 top-0 group touch-manipulation bg-transparent border-0 p-0 cursor-pointer pointer-events-auto flex flex-col items-center min-w-[28px] min-h-[28px] justify-start pt-0.5",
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
                  className={`h-1.5 w-1.5 rounded-full shrink-0 ${CATEGORY_DOT[e.category]} opacity-80 group-hover:opacity-100 transition-opacity ${
                    pinnedTip === e.date ? "opacity-100 ring-2 ring-offset-2 ring-offset-background ring-foreground/25" : ""
                  }`}
                />
                <span className="block w-px h-2.5 bg-border group-hover:bg-foreground/60 transition-colors" />
                <span
                  className={cn(
                    "absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-popover text-popover-foreground text-[11px] px-2.5 py-2 rounded-md shadow-elevated max-w-[min(20rem,calc(100vw-2rem))] w-max text-left border border-border z-40 pointer-events-none",
                    pinnedTip === e.date ? "block" : "hidden md:group-hover:block",
                  )}
                >
                  <div className="tabular text-muted-foreground mb-1">{df(e.date, "d MMM yyyy")}</div>
                  <div className="font-medium leading-snug text-foreground">{eventTitle(e, locale)}</div>
                  <div className="text-[10.5px] text-muted-foreground mt-1.5 leading-snug border-t border-border/60 pt-1.5">
                    {eventThatDay(e, locale)}
                  </div>
                </span>
              </button>
            ))}
          </div>

          <Slider
            min={0}
            max={DATES.length - 1}
            step={1}
            value={[Math.max(0, idx)]}
            onValueChange={([v]) => {
              setPlaying(false);
              setDate(DATES[v]);
            }}
          />

          {/* Year ticks below the track */}
          <div className="absolute inset-x-0 bottom-0 h-5 pointer-events-none">
            {yearTicks.map((tick) => {
              const firstY = yearTicks[0]?.year;
              const lastY = yearTicks[yearTicks.length - 1]?.year;
              const major =
                tick.year % 4 === 0 ||
                (firstY != null && tick.year === firstY) ||
                (lastY != null && tick.year === lastY);
              return (
                <div
                  key={tick.year}
                  className="absolute -translate-x-1/2 flex flex-col items-center"
                  style={{ left: `${tick.pct}%` }}
                >
                  <span
                    className="block w-px bg-border"
                    style={{ height: major ? 6 : 3 }}
                  />
                  {major && (
                    <span className="text-[9.5px] tabular text-muted-foreground mt-1 leading-none">
                      {tick.year}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Subtle progress label centered above the thumb */}
          {!footerCompact && (
            <div
              className="absolute -top-0.5 -translate-x-1/2 hidden lg:block pointer-events-none"
              style={{ left: `${progress}%` }}
            >
              <span className="text-[9.5px] tabular text-foreground/60">
                {Math.round(progress)}%
              </span>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
