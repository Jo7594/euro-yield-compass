import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { COUNTRIES, COUNTRY_BY_CODE, type CountryCode } from "@/data/countries";
import { displayCountryName } from "@/i18n/countryDisplay";
import { useDf } from "@/i18n/useDf";
import { useT } from "@/i18n/useT";
import type { MessageKey } from "@/i18n/messages";
import { useAppStore } from "@/store/useAppStore";
import type { Benchmark } from "@/lib/finance";
import { cn } from "@/lib/utils";
import {
  classifyCoMovement,
  rankedDayMovesByCountry,
  spreadDeltasBpsAt,
  transitionCacheKey,
  yieldDeltasBpsAt,
  type DayOverDayRecord,
  type MoveHorizon,
} from "@/lib/dayOverDayExtremes";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { eventThatDay, eventTitle, macroEventsOnTradingDate } from "@/data/events";
import { resolveMoveDayContext } from "@/data/moveDayContext";

type FunStatsTopK = 5 | 10 | 20;

const TOP_OPTIONS: FunStatsTopK[] = [5, 10, 20];

function getScrollParent(el: HTMLElement | null): HTMLElement | null {
  let p = el?.parentElement ?? null;
  while (p) {
    const { overflowY, overflow } = getComputedStyle(p);
    if (overflowY === "auto" || overflowY === "scroll" || overflow === "auto" || overflow === "scroll") {
      return p;
    }
    p = p.parentElement;
  }
  return null;
}

/** Scroll container for workspace panels (Index main column). */
function getWorkspaceScrollContainer(from: HTMLElement | null): HTMLElement | null {
  const marked = document.querySelector<HTMLElement>("[data-workspace-scroll]");
  if (marked && from && marked.contains(from)) return marked;
  if (!from) return marked ?? null;
  return from.closest<HTMLElement>("[data-workspace-scroll]") ?? getScrollParent(from);
}

function findMostVisibleCountrySection(root: HTMLElement | null, sp: HTMLElement | null): HTMLElement | null {
  if (!root || !sp) return null;
  const sections = root.querySelectorAll<HTMLElement>("[data-nice-country]");
  if (!sections.length) return null;
  const spRect = sp.getBoundingClientRect();
  /** Horizontal band where the user is usually reading (upper-middle of the viewport). */
  const focalY = spRect.top + spRect.height * 0.35;
  let best: HTMLElement | null = null;
  let bestScore = -Infinity;
  for (const sec of sections) {
    const r = sec.getBoundingClientRect();
    const visible = Math.max(0, Math.min(r.bottom, spRect.bottom) - Math.max(r.top, spRect.top));
    const crossesFocal = r.top <= focalY && r.bottom >= focalY;
    const score = visible + (crossesFocal ? 1_000_000 : 0);
    if (score > bestScore) {
      bestScore = score;
      best = sec;
    }
  }
  if (best && bestScore > 0) return best;
  for (const sec of sections) {
    if (sec.getBoundingClientRect().bottom > spRect.top + 48) return sec;
  }
  return sections[0] ?? null;
}

type PanelDeltas = {
  y: Partial<Record<CountryCode, number>>;
  s: Partial<Record<CountryCode, number>>;
};

function benchLabel(
  b: Benchmark,
  locale: "en" | "fr",
  t: (key: MessageKey, vars?: Record<string, string | number>) => string,
): string {
  if (b === "DE") return t("bench.de");
  if (b === "FR") return t("bench.fr");
  if (b === "IT") return t("bench.it");
  if (b === "ES") return t("bench.es");
  if (b === "AVG") return t("bench.avg");
  return `${COUNTRY_BY_CODE[b].flag} ${displayCountryName(b, locale)}`;
}

function fmtSignedBp(n: number): string {
  const r = Math.round(n);
  if (r > 0) return `+${r}`;
  return `${r}`;
}

function MovesTable({
  rows,
  valueKey,
  df,
  t,
  focalCode,
  moveKind,
  panelDeltaCache,
  locale,
}: {
  rows: DayOverDayRecord[];
  valueKey: "yieldDeltaBps" | "spreadDeltaBps";
  df: ReturnType<typeof useDf>;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  focalCode: CountryCode;
  moveKind: "yield" | "spread";
  panelDeltaCache: Map<string, PanelDeltas>;
  locale: "en" | "fr";
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border/70 bg-card/50">
      <table className="w-full min-w-[420px] text-[11px] sm:text-[12px]">
        <thead>
          <tr className="border-b border-border bg-muted/25">
            <th className="text-left py-1.5 pl-2 sm:pl-2.5 pr-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground w-8">
              {t("funStats.colRank")}
            </th>
            <th className="text-left py-1.5 px-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("funStats.colEndDate")}
            </th>
            <th className="text-left py-1.5 px-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground min-w-[11rem] sm:min-w-[13rem]">
              {t("funStats.colMacroThatDay")}
            </th>
            <th className="text-right py-1.5 px-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground whitespace-nowrap">
              {t("funStats.colDelta")}
            </th>
            <th className="text-left py-1.5 px-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("funStats.colPrevPrint")}
            </th>
            <th className="text-left py-1.5 px-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground min-w-[108px]">
              {t("funStats.colShock")}
            </th>
            <th className="text-left py-1.5 pr-2 sm:pr-2.5 pl-1 font-semibold text-[10px] uppercase tracking-wider text-muted-foreground min-w-[120px]">
              {t("funStats.colCalendar")}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const macroHere = macroEventsOnTradingDate(r.date);
            const backdrop =
              macroHere.length === 0 ? resolveMoveDayContext(r.date, locale) : null;
            const k = transitionCacheKey(r.prevDate, r.date);
            const pack = panelDeltaCache.get(k);
            const focalDelta = moveKind === "yield" ? r.yieldDeltaBps : r.spreadDeltaBps;
            let shockCell: ReactNode = "—";
            if (pack) {
              const deltas = moveKind === "yield" ? pack.y : pack.s;
              const cm = classifyCoMovement(focalCode, focalDelta, deltas);
              const peerNames = cm.regionalPeers.map((code) => displayCountryName(code, locale)).join(", ");
              const title =
                cm.scope === "global"
                  ? t("funStats.scopeTooltipGlobal")
                  : cm.scope === "regional"
                    ? t("funStats.scopeTooltipRegional", { list: peerNames })
                    : t("funStats.scopeTooltipLocal");
              const label =
                cm.scope === "global"
                  ? t("funStats.scopeGlobal")
                  : cm.scope === "regional"
                    ? t("funStats.scopeRegional")
                    : t("funStats.scopeLocal");
              shockCell = (
                <span className="block leading-snug cursor-default" title={title}>
                  {cm.scope === "regional" ? (
                    <>
                      <span className="font-medium text-foreground/90">{label}</span>
                      <span className="text-muted-foreground"> · {peerNames}</span>
                    </>
                  ) : (
                    <span
                      className={
                        cm.scope === "global" ? "font-medium text-foreground/90" : "text-muted-foreground"
                      }
                    >
                      {label}
                    </span>
                  )}
                </span>
              );
            }
            return (
              <tr key={`${r.date}-${r.prevDate}-${valueKey}-${i}`} className="border-b border-border/40 last:border-0">
                <td className="py-1.5 pl-2 sm:pl-2.5 pr-1 tabular-nums text-muted-foreground">{i + 1}</td>
                <td className="py-1.5 px-1 tabular-nums whitespace-nowrap">{df(r.date, "d MMM yyyy")}</td>
                <td className="py-1.5 px-1 align-top min-w-[11rem] max-w-[min(22rem,85vw)] sm:max-w-[24rem]">
                  {macroHere.length > 0 ? (
                    <div className="space-y-2">
                      {macroHere.map((ev) => (
                        <div key={ev.date + ev.title}>
                          <div className="font-medium text-foreground leading-snug">{eventTitle(ev, locale)}</div>
                          <div className="text-[10px] sm:text-[11px] text-muted-foreground leading-snug mt-0.5">
                            {eventThatDay(ev, locale)}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : backdrop ? (
                    <div>
                      <p className="text-[9px] uppercase tracking-[0.1em] text-muted-foreground mb-1">
                        {t("funStats.colContextBackdrop")}
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-foreground/95 leading-snug">{backdrop}</p>
                    </div>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </td>
                <td className="py-1.5 px-1 text-right tabular-nums font-medium">{fmtSignedBp(r[valueKey])}</td>
                <td className="py-1.5 px-1 tabular-nums text-muted-foreground whitespace-nowrap">
                  {df(r.prevDate, "d MMM yyyy")}
                </td>
                <td className="py-1.5 px-1 text-[10px] sm:text-[11px] align-top">{shockCell}</td>
                <td className="py-1.5 pr-2 sm:pr-2.5 pl-1 text-muted-foreground leading-snug">
                  {r.calendarGapDays <= 1 ? (
                    <span className="text-[10px] sm:text-[11px]">{t("funStats.gapConsecutive")}</span>
                  ) : (
                    <span className="text-[10px] sm:text-[11px]">{t("funStats.gapMulti", { n: r.calendarGapDays })}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function NiceFiguresPage() {
  const t = useT();
  const df = useDf();
  const locale = useAppStore((s) => s.locale);
  const benchmark = useAppStore((s) => s.benchmark);
  const [topK, setTopK] = useState<FunStatsTopK>(5);
  const [horizon, setHorizon] = useState<MoveHorizon>("session");

  const byCountry = useMemo(
    () => rankedDayMovesByCountry(benchmark, topK, horizon),
    [benchmark, topK, horizon],
  );

  const panelDeltaCache = useMemo(() => {
    const m = new Map<string, PanelDeltas>();
    const ensure = (prevDate: string, date: string) => {
      const k = transitionCacheKey(prevDate, date);
      if (!m.has(k)) {
        m.set(k, {
          y: yieldDeltasBpsAt(prevDate, date),
          s: spreadDeltasBpsAt(prevDate, date, benchmark),
        });
      }
    };
    for (const c of COUNTRIES) {
      const { yieldTop, spreadTop } = byCountry[c.code];
      for (const r of yieldTop) ensure(r.prevDate, r.date);
      for (const r of spreadTop) ensure(r.prevDate, r.date);
    }
    return m;
  }, [byCountry, benchmark]);

  const countriesSortedAlpha = useMemo(() => {
    const collator = new Intl.Collator(locale === "fr" ? "fr" : "en", { sensitivity: "base" });
    return [...COUNTRIES].sort((a, b) =>
      collator.compare(displayCountryName(a.code, locale), displayCountryName(b.code, locale)),
    );
  }, [locale]);

  const benchName = benchLabel(benchmark, locale, t);

  const rootRef = useRef<HTMLDivElement>(null);
  const pinSentinelRef = useRef<HTMLDivElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const scrollRestoreRef = useRef<{ sp: HTMLElement; yInView: number; anchorId: string } | null>(null);

  const [dockTopPx, setDockTopPx] = useState(64);
  const dockTopRef = useRef(dockTopPx);
  dockTopRef.current = dockTopPx;

  const [toolbarReservePx, setToolbarReservePx] = useState(52);
  const [toolbarPinned, setToolbarPinned] = useState(false);

  useLayoutEffect(() => {
    const header = document.querySelector("header");
    const read = () => {
      const bottom = header?.getBoundingClientRect().bottom;
      if (bottom != null && bottom > 0) setDockTopPx(bottom);
      const h = toolbarRef.current?.offsetHeight;
      if (h != null && h > 0) setToolbarReservePx(h);
    };
    read();
    const ro = new ResizeObserver(read);
    if (header) ro.observe(header);
    if (toolbarRef.current) ro.observe(toolbarRef.current);
    window.addEventListener("resize", read);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", read);
    };
  }, [horizon, topK, locale]);

  /** Pin/unpin toolbar from workspace scroll (layout phase; stable listener via dockTopRef). */
  useLayoutEffect(() => {
    const root = rootRef.current;
    const sentinel = pinSentinelRef.current;
    const sp = getWorkspaceScrollContainer(root);
    if (!sp || !sentinel) return;

    const tick = () => {
      const top = sentinel.getBoundingClientRect().top;
      setToolbarPinned(top < dockTopRef.current);
    };

    tick();
    const raf = requestAnimationFrame(tick);
    sp.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    window.addEventListener("scroll", tick, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      sp.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
      window.removeEventListener("scroll", tick);
    };
  }, []);

  useLayoutEffect(() => {
    const p = scrollRestoreRef.current;
    if (!p) return;
    const { sp, anchorId, yInView } = p;
    scrollRestoreRef.current = null;

    const adjust = () => {
      const el = document.getElementById(anchorId);
      if (!el || !sp.isConnected) return;
      const spRect = sp.getBoundingClientRect();
      const yAfter = el.getBoundingClientRect().top - spRect.top;
      sp.scrollTop += yAfter - yInView;
    };

    adjust();
    requestAnimationFrame(() => {
      adjust();
      requestAnimationFrame(adjust);
    });
  }, [topK, byCountry]);

  const applyTopK = (k: FunStatsTopK) => {
    if (k === topK) return;
    const root = rootRef.current;
    const sp = getWorkspaceScrollContainer(root);
    const anchor = findMostVisibleCountrySection(root, sp);
    if (sp && anchor?.id) {
      const spRect = sp.getBoundingClientRect();
      const yInView = anchor.getBoundingClientRect().top - spRect.top;
      scrollRestoreRef.current = { sp, yInView, anchorId: anchor.id };
    } else {
      scrollRestoreRef.current = null;
    }
    setTopK(k);
  };

  const toolbarInner = (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-3 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4 sm:gap-y-2 md:pl-10 md:pr-8">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {t("funStats.horizonLabel")}
        </span>
        <ToggleGroup
          type="single"
          value={horizon}
          onValueChange={(v) => {
            if (v === "session" || v === "week" || v === "month") setHorizon(v);
          }}
          variant="outline"
          size="sm"
          className="flex-wrap justify-start"
          aria-label={t("funStats.horizonLabel")}
        >
          <ToggleGroupItem value="session" className="h-8 px-2 text-[10px] sm:px-2.5 sm:text-[11px]">
            {t("funStats.horizonSession")}
          </ToggleGroupItem>
          <ToggleGroupItem value="week" className="h-8 px-2 text-[10px] sm:px-2.5 sm:text-[11px] tabular-nums">
            {t("funStats.horizonWeek")}
          </ToggleGroupItem>
          <ToggleGroupItem value="month" className="h-8 px-2 text-[10px] sm:px-2.5 sm:text-[11px] tabular-nums">
            {t("funStats.horizonMonth")}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <span className="shrink-0 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
          {t("funStats.topLabel")}
        </span>
        <ToggleGroup
          type="single"
          value={String(topK)}
          onValueChange={(v) => {
            if (v === "5" || v === "10" || v === "20") applyTopK(Number(v) as FunStatsTopK);
          }}
          variant="outline"
          size="sm"
          className="justify-start"
          aria-label={t("funStats.topLabel")}
        >
          {TOP_OPTIONS.map((k) => (
            <ToggleGroupItem key={k} value={String(k)} className="h-8 px-2.5 text-[11px] tabular-nums">
              {k}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </div>
  );

  return (
    <div ref={rootRef} className="min-w-0">
      <div className="flex flex-col rounded-xl border border-border bg-card shadow-soft">
        <div className="rounded-t-xl px-4 py-3 border-b border-border/70 bg-paper-deep/20">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground mb-0.5">{t("funStats.tiny")}</p>
            <h3 className="font-serif text-lg md:text-xl leading-tight">{t("funStats.title")}</h3>
            <p className="text-[12px] text-muted-foreground mt-1 max-w-3xl leading-relaxed">{t("funStats.subtitle")}</p>
            <p className="text-[11px] text-muted-foreground mt-2 max-w-3xl leading-relaxed border-l-2 border-border pl-3">
              {t("funStats.method")}
            </p>
            <p className="text-[11px] text-muted-foreground mt-2 max-w-3xl leading-relaxed border-l-2 border-border pl-3">
              {t("funStats.methodScope")}
            </p>
            <p className="text-[11px] text-muted-foreground mt-2 max-w-3xl leading-relaxed border-l-2 border-border pl-3">
              {t("funStats.methodHorizon")}
            </p>
            <p className="text-[11px] text-muted-foreground mt-2 max-w-3xl leading-relaxed border-l-2 border-border pl-3">
              {t("funStats.moveContextNote")}
            </p>
            <p className="text-[11px] text-foreground/85 mt-2 font-medium">{t("funStats.benchHint", { bench: benchName })}</p>
            <p className="text-[10px] text-muted-foreground mt-2 max-w-3xl">{t("funStats.rankingNote", { n: topK })}</p>
          </div>
        </div>

        <div
          ref={pinSentinelRef}
          className="h-px w-full shrink-0 pointer-events-none"
          aria-hidden
        />

        <div className="relative w-full">
          {toolbarPinned && (
            <div aria-hidden className="w-full" style={{ minHeight: toolbarReservePx }} />
          )}
          <div
            ref={toolbarRef}
            role="toolbar"
            aria-label={`${t("funStats.horizonLabel")} · ${t("funStats.topLabel")}`}
            className={cn(
              "w-full border-b border-border/80 bg-background/95 backdrop-blur-md",
              toolbarPinned
                ? "fixed left-0 right-0 z-[32] shadow-[0_6px_16px_-8px_hsl(220_15%_9%/0.14)]"
                : "relative z-[1]",
            )}
            style={toolbarPinned ? { top: dockTopPx } : undefined}
          >
            {toolbarInner}
          </div>
        </div>

        <div className="rounded-b-xl px-3 sm:px-4 pt-4 pb-below-chart-ui space-y-8">
        {countriesSortedAlpha.map((c) => {
          const { yieldTop, spreadTop } = byCountry[c.code];
          const isSelfBench = benchmark !== "AVG" && benchmark === c.code;
          return (
            <section
              key={c.code}
              id={`nice-fig-${c.code}`}
              data-nice-country={c.code}
              className="rounded-xl border border-border/60 bg-paper-deep/15 p-3 sm:p-4"
            >
              <h4 className="font-serif text-base sm:text-lg mb-3 flex items-center gap-2">
                <span aria-hidden>{c.flag}</span>
                {displayCountryName(c.code, locale)}
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-2">
                    {t("funStats.yieldSection")}
                  </p>
                  <MovesTable
                    rows={yieldTop}
                    valueKey="yieldDeltaBps"
                    df={df}
                    t={t}
                    focalCode={c.code}
                    moveKind="yield"
                    panelDeltaCache={panelDeltaCache}
                    locale={locale}
                  />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-muted-foreground font-semibold mb-2">
                    {t("funStats.spreadSection", { bench: benchName })}
                  </p>
                  {isSelfBench ? (
                    <p className="text-[12px] text-muted-foreground italic border border-dashed border-border/80 rounded-lg px-3 py-4 bg-card/40">
                      {t("funStats.spreadNA")}
                    </p>
                  ) : (
                    <MovesTable
                      rows={spreadTop}
                      valueKey="spreadDeltaBps"
                      df={df}
                      t={t}
                      focalCode={c.code}
                      moveKind="spread"
                      panelDeltaCache={panelDeltaCache}
                      locale={locale}
                    />
                  )}
                </div>
              </div>
            </section>
          );
        })}
        </div>
      </div>
    </div>
  );
}
