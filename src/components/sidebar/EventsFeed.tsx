import { useMemo } from "react";
import { parseISO, differenceInDays } from "date-fns";
import { useAppStore } from "@/store/useAppStore";
import { EVENTS, eventDescription, eventThatDay, eventTitle } from "@/data/events";
import { eventCategoryMessageKey } from "@/i18n/eventCategory";
import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";

const CATEGORY_DOT: Record<string, string> = {
  crisis: "bg-[hsl(var(--negative))]",
  policy: "bg-[hsl(var(--primary))]",
  political: "bg-foreground",
  shock: "bg-[hsl(var(--highlight))]",
};

export function EventsFeed() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const date = useAppStore((s) => s.date);
  const setDate = useAppStore((s) => s.setDate);
  const setPlaying = useAppStore((s) => s.setPlaying);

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
          <p className="text-tiny mb-1">{t("events.context")}</p>
          <h3 className="font-serif text-[22px] leading-none">{t("events.nearest")}</h3>
        </div>
      </header>

      <ol className="rounded-lg border border-border bg-card divide-y divide-border/60 shadow-soft overflow-hidden">
        {sorted.map((e) => {
          const dot = CATEGORY_DOT[e.category];
          const catLabel = t(eventCategoryMessageKey(e.category));
          const isPast = differenceInDays(parseISO(date), parseISO(e.date)) > 0;
          return (
            <li key={e.date + e.title}>
              <button
                onClick={() => {
                  setPlaying(false);
                  setDate(e.date);
                }}
                className="w-full text-left px-4 py-3 flex gap-3 hover:bg-accent/40 transition-colors group"
              >
                <div className="flex flex-col items-center pt-1 shrink-0">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${dot}`}
                    aria-hidden
                  />
                  <span className="block w-px flex-1 bg-border mt-1 group-last:hidden" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-[11px] tabular text-muted-foreground">
                      {df(e.date, "d MMM yyyy")}
                    </span>
                    <span className="text-[9.5px] uppercase tracking-[0.14em] text-muted-foreground">
                      {catLabel}
                    </span>
                    {!isPast && (
                      <span className="text-[9.5px] uppercase tracking-[0.14em] text-[hsl(var(--highlight))]">
                        {t("events.upcoming")}
                      </span>
                    )}
                  </div>
                  <p className="text-[13.5px] font-medium leading-snug mt-1">
                    {eventTitle(e, locale)}
                  </p>
                  <div className="mt-2 rounded-md border border-border/80 bg-muted/45 px-2.5 py-2">
                    <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                      {t("events.thatDayLabel")}
                    </p>
                    <p className="text-[13px] text-foreground leading-snug mt-1">{eventThatDay(e, locale)}</p>
                  </div>
                  <p className="text-[12px] text-muted-foreground mt-2 leading-snug">
                    {eventDescription(e, locale)}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="text-[10.5px] text-muted-foreground/80 px-1">
        {t("events.clickHint")}
      </p>
    </section>
  );
}
