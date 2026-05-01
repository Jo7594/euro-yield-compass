import { useMemo } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { DATES, FIRST_DATE, LAST_DATE, nearestDate } from "@/data/yields";
import { EVENTS, eventTitle } from "@/data/events";
import type { MessageKey } from "@/i18n/messages";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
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
      <div className="px-4 md:px-8 pt-3 pb-4">
        {/* Top control row */}
        <div className="flex items-center gap-3 mb-3">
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

          <div className="hidden md:flex items-center gap-1.5 ml-2 flex-wrap">
            {presets.map((p) => (
              <button
                key={p.labelKey}
                onClick={() => setDate(nearestDate(p.end))}
                className="px-2.5 h-7 text-[10.5px] uppercase tracking-[0.12em] rounded-[3px] border border-border text-muted-foreground hover:text-foreground hover:border-border-strong transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-baseline gap-2">
            <span className="text-tiny hidden md:inline">{t("timeline.asOf")}</span>
            <span className="font-serif text-[18px] leading-none tabular">
              {df(date, "d MMM yyyy")}
            </span>
          </div>
        </div>

        {/* Track */}
        <div className="relative pt-5 pb-5">
          {/* Event markers above the track */}
          <div className="absolute inset-x-0 top-0 h-5 pointer-events-none">
            {eventMarkers.map((e) => (
              <div
                key={e.date + eventTitle(e, locale)}
                className="absolute -translate-x-1/2 group pointer-events-auto"
                style={{ left: `${e.pct}%` }}
              >
                <div className="flex flex-col items-center">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${CATEGORY_DOT[e.category]} opacity-70 group-hover:opacity-100 transition-opacity`}
                  />
                  <span className="block w-px h-2.5 bg-border group-hover:bg-foreground/60 transition-colors" />
                </div>
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover:block bg-popover text-popover-foreground text-[11px] px-2.5 py-1.5 rounded-md shadow-elevated whitespace-nowrap border border-border z-10 pointer-events-none">
                  <span className="tabular text-muted-foreground mr-1.5">
                    {df(e.date, "MMM yyyy")}
                  </span>
                  <span className="font-medium">{eventTitle(e, locale)}</span>
                </div>
              </div>
            ))}
          </div>

          <Slider
            min={0}
            max={DATES.length - 1}
            step={1}
            value={[Math.max(0, idx)]}
            onValueChange={([v]) => setDate(DATES[v])}
          />

          {/* Year ticks below the track */}
          <div className="absolute inset-x-0 bottom-0 h-5 pointer-events-none">
            {yearTicks.map((tick) => {
              const major =
                tick.year % 4 === 0 ||
                tick.year === yearTicks[0].year ||
                tick.year === yearTicks[yearTicks.length - 1].year;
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
          <div
            className="absolute -top-0.5 -translate-x-1/2 hidden lg:block pointer-events-none"
            style={{ left: `${progress}%` }}
          >
            <span className="text-[9.5px] tabular text-foreground/60">
              {Math.round(progress)}%
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
