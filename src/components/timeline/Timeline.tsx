import { useMemo } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { format, parseISO } from "date-fns";
import { useAppStore } from "@/store/useAppStore";
import { DATES, FIRST_DATE, LAST_DATE, nearestDate } from "@/data/yields";
import { EVENTS } from "@/data/events";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

const PRESETS: { label: string; start: string; end: string }[] = [
  { label: "Euro Crisis",   start: "2010-04-01", end: "2012-12-31" },
  { label: "Draghi Era",    start: "2012-07-26", end: "2019-10-31" },
  { label: "COVID",         start: "2020-02-15", end: "2020-12-31" },
  { label: "Tightening",    start: "2022-01-01", end: "2023-12-31" },
  { label: "Full sample",   start: FIRST_DATE,   end: LAST_DATE   },
];

export function Timeline() {
  const date = useAppStore((s) => s.date);
  const setDate = useAppStore((s) => s.setDate);
  const playing = useAppStore((s) => s.playing);
  const setPlaying = useAppStore((s) => s.setPlaying);
  const speed = useAppStore((s) => s.speed);
  const setSpeed = useAppStore((s) => s.setSpeed);

  const idx = useMemo(() => DATES.indexOf(date), [date]);

  const eventMarkers = useMemo(() => {
    return EVENTS.map((e) => {
      const i = DATES.indexOf(nearestDate(e.date));
      return { ...e, pct: (i / (DATES.length - 1)) * 100 };
    });
  }, []);

  return (
    <footer className="border-t border-border bg-card/60 backdrop-blur sticky bottom-0 z-20">
      <div className="px-4 md:px-8 py-3">
        <div className="flex items-center gap-3 mb-2">
          <Button
            variant="default"
            size="icon"
            onClick={() => setPlaying(!playing)}
            className="h-9 w-9 rounded-full"
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => { setDate(FIRST_DATE); setPlaying(false); }}
            aria-label="Reset"
            className="h-9 w-9"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>

          <div className="flex items-center gap-1 ml-1">
            {[0.5, 1, 2, 4].map((s) => {
              const days = Math.round(5 * s);
              return (
                <button
                  key={s}
                  onClick={() => setSpeed(days)}
                  className={`px-2 h-7 text-[11px] tabular rounded-sm transition-colors ${
                    speed === days
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {s}×
                </button>
              );
            })}
          </div>

          <div className="flex-1 hidden md:flex items-center gap-1.5 justify-center flex-wrap">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => setDate(nearestDate(p.end))}
                className="px-2.5 h-7 text-[11px] uppercase tracking-wider rounded-sm border border-border text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3 tabular text-xs text-muted-foreground">
            <span className="font-serif text-base text-foreground">{format(parseISO(date), "d MMM yyyy")}</span>
          </div>
        </div>

        <div className="relative pt-4">
          {/* Event markers */}
          <div className="absolute inset-x-0 top-0 h-3 pointer-events-none">
            {eventMarkers.map((e) => (
              <div
                key={e.date + e.title}
                className="absolute -translate-x-1/2 group pointer-events-auto"
                style={{ left: `${e.pct}%` }}
              >
                <div className="h-2 w-px bg-muted-foreground/40 group-hover:bg-foreground transition-colors" />
                <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 hidden group-hover:block bg-popover text-popover-foreground text-[11px] px-2 py-1 rounded shadow-elevated whitespace-nowrap border border-border z-10">
                  {format(parseISO(e.date), "MMM yyyy")} — {e.title}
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
            className="mt-1"
          />

          <div className="flex justify-between text-[10px] tabular text-muted-foreground mt-1.5">
            <span>{format(parseISO(FIRST_DATE), "yyyy")}</span>
            <span>2014</span>
            <span>2018</span>
            <span>2022</span>
            <span>{format(parseISO(LAST_DATE), "yyyy")}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
