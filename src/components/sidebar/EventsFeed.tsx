import { useMemo } from "react";
import { format, parseISO, differenceInDays } from "date-fns";
import { useAppStore } from "@/store/useAppStore";
import { EVENTS } from "@/data/events";

const CATEGORY_COLORS: Record<string, string> = {
  crisis: "bg-negative",
  policy: "bg-primary",
  political: "bg-foreground",
  shock: "bg-negative",
};

export function EventsFeed() {
  const date = useAppStore((s) => s.date);

  const sorted = useMemo(() => {
    return [...EVENTS]
      .map((e) => ({ ...e, dist: Math.abs(differenceInDays(parseISO(e.date), parseISO(date))) }))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 6);
  }, [date]);

  return (
    <section>
      <header className="flex items-baseline justify-between mb-3">
        <h3 className="font-serif text-xl">Historical context</h3>
        <span className="text-tiny">Nearest events</span>
      </header>
      <ol className="rounded-lg border border-border bg-card divide-y divide-border shadow-soft">
        {sorted.map((e) => (
          <li key={e.date + e.title} className="px-4 py-3 flex gap-3">
            <span className={`mt-1.5 inline-block h-2 w-2 rounded-full shrink-0 ${CATEGORY_COLORS[e.category]}`} />
            <div className="min-w-0">
              <div className="flex items-baseline gap-2 flex-wrap">
                <span className="text-[11px] tabular text-muted-foreground">
                  {format(parseISO(e.date), "d MMM yyyy")}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{e.category}</span>
              </div>
              <p className="text-sm font-medium leading-tight mt-0.5">{e.title}</p>
              <p className="text-[12px] text-muted-foreground mt-1 leading-snug">{e.description}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
