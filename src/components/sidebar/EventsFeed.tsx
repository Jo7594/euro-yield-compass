import { useMemo } from "react";
import { format, parseISO, differenceInDays } from "date-fns";
import { useAppStore } from "@/store/useAppStore";
import { EVENTS } from "@/data/events";

const CATEGORY_STYLES: Record<string, { dot: string; label: string }> = {
  crisis: { dot: "bg-[hsl(var(--negative))]", label: "Crisis" },
  policy: { dot: "bg-[hsl(var(--primary))]", label: "Policy" },
  political: { dot: "bg-foreground", label: "Political" },
  shock: { dot: "bg-[hsl(var(--highlight))]", label: "Shock" },
};

export function EventsFeed() {
  const date = useAppStore((s) => s.date);
  const setDate = useAppStore((s) => s.setDate);

  const sorted = useMemo(() => {
    return [...EVENTS]
      .map((e) => ({
        ...e,
        dist: Math.abs(differenceInDays(parseISO(e.date), parseISO(date))),
      }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 6);
  }, [date]);

  return (
    <section className="space-y-3">
      <header className="flex items-end justify-between gap-3 pb-1">
        <div>
          <p className="text-tiny mb-1">Historical context</p>
          <h3 className="font-serif text-[22px] leading-none">Nearest events</h3>
        </div>
      </header>

      <ol className="rounded-lg border border-border bg-card divide-y divide-border/60 shadow-soft overflow-hidden">
        {sorted.map((e) => {
          const tone = CATEGORY_STYLES[e.category];
          const isPast = differenceInDays(parseISO(date), parseISO(e.date)) > 0;
          return (
            <li key={e.date + e.title}>
              <button
                onClick={() => setDate(e.date)}
                className="w-full text-left px-4 py-3 flex gap-3 hover:bg-accent/40 transition-colors group"
              >
                <div className="flex flex-col items-center pt-1 shrink-0">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${tone.dot}`}
                    aria-hidden
                  />
                  <span className="block w-px flex-1 bg-border mt-1 group-last:hidden" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-[11px] tabular text-muted-foreground">
                      {format(parseISO(e.date), "d MMM yyyy")}
                    </span>
                    <span className="text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                      {tone.label}
                    </span>
                    {!isPast && (
                      <span className="text-[9.5px] uppercase tracking-[0.14em] text-[hsl(var(--highlight))]">
                        Upcoming
                      </span>
                    )}
                  </div>
                  <p className="text-[13.5px] font-medium leading-snug mt-1">
                    {e.title}
                  </p>
                  <p className="text-[12px] text-muted-foreground mt-1 leading-snug">
                    {e.description}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="text-[10.5px] text-muted-foreground/80 px-1">
        Click an event to jump the timeline to that date.
      </p>
    </section>
  );
}
