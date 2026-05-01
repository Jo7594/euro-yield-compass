import { useCallback, useEffect, useMemo } from "react";
import { format, parseISO, subYears } from "date-fns";
import { enUS, fr as frLocale } from "date-fns/locale";

import { useT } from "@/i18n/useT";
import { useDf } from "@/i18n/useDf";
import { useAppStore } from "@/store/useAppStore";
import { useCustomAnalysisStore } from "@/store/useCustomAnalysisStore";
import { FIRST_DATE, LAST_DATE } from "@/data/yields";
import { cn } from "@/lib/utils";

function daysInMonth(year: number, month1: number): number {
  return new Date(year, month1, 0).getDate();
}

function parseYmd(s: string): { y: number; m: number; d: number } {
  const parts = s.split("-");
  if (parts.length < 3) return parseYmd(FIRST_DATE);
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return parseYmd(FIRST_DATE);
  }
  return { y, m, d };
}

function buildYmd(y: number, m: number, d: number): string {
  const dim = daysInMonth(y, m);
  const dd = Math.min(Math.max(1, d), dim);
  return format(new Date(y, m - 1, dd), "yyyy-MM-dd");
}

function clampStr(ymd: string, lo: string, hi: string): string {
  if (ymd < lo) return lo;
  if (ymd > hi) return hi;
  return ymd;
}

function dayBoundsForMonth(y: number, m: number, lo: string, hi: string): { minD: number; maxD: number } {
  const dim = daysInMonth(y, m);
  const loP = parseYmd(lo);
  const hiP = parseYmd(hi);
  let minD = 1;
  let maxD = dim;
  if (y === loP.y && m === loP.m) minD = loP.d;
  if (y === hiP.y && m === hiP.m) maxD = hiP.d;
  if (maxD < minD) maxD = minD;
  return { minD, maxD };
}

function normalizeTriple(value: string, minBound: string, maxBound: string): string {
  const { y, m, d: d0 } = parseYmd(value);
  let d = d0;
  const { minD, maxD } = dayBoundsForMonth(y, m, minBound, maxBound);
  d = Math.min(Math.max(d, minD), maxD);
  return clampStr(buildYmd(y, m, d), minBound, maxBound);
}

function yearOptions(): number[] {
  const y0 = parseYmd(FIRST_DATE).y;
  const y1 = parseYmd(LAST_DATE).y;
  const out: number[] = [];
  for (let y = y1; y >= y0; y--) out.push(y);
  return out;
}

const selectCls = cn(
  "w-full min-w-0 h-8 rounded-md border border-border bg-background px-2",
  "text-[12px] tabular-nums text-foreground",
  "shadow-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 focus:ring-offset-background",
);

type TripleProps = {
  idPrefix: string;
  value: string;
  minBound: string;
  maxBound: string;
  onChange: (ymd: string) => void;
  labels: { day: string; month: string; year: string };
  locale: typeof enUS;
};

function DateYmdRow({ idPrefix, value, minBound, maxBound, onChange, labels, locale }: TripleProps) {
  const normalized = normalizeTriple(value, minBound, maxBound);
  const { y, m, d } = parseYmd(normalized);
  const { minD, maxD } = dayBoundsForMonth(y, m, minBound, maxBound);
  const dClamped = Math.min(Math.max(d, minD), maxD);

  useEffect(() => {
    if (normalized !== value) onChange(normalized);
  }, [normalized, value, onChange]);

  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        v: i + 1,
        label: format(new Date(2020, i, 1), "LLL", { locale }),
      })),
    [locale],
  );

  const years = useMemo(() => yearOptions(), []);
  const days = useMemo(() => {
    const { minD: a, maxD: b } = dayBoundsForMonth(y, m, minBound, maxBound);
    const arr: number[] = [];
    for (let dd = a; dd <= b; dd++) arr.push(dd);
    return arr;
  }, [y, m, minBound, maxBound]);

  const emit = (ny: number, nm: number, nd: number) => {
    const ymd = buildYmd(ny, nm, nd);
    onChange(clampStr(ymd, minBound, maxBound));
  };

  return (
    <div className="grid grid-cols-3 gap-1.5">
      <div className="min-w-0">
        <label htmlFor={`${idPrefix}-d`} className="sr-only">
          {labels.day}
        </label>
        <select
          id={`${idPrefix}-d`}
          className={selectCls}
          value={dClamped}
          onChange={(e) => emit(y, m, parseInt(e.target.value, 10))}
        >
          {days.map((dd) => (
            <option key={dd} value={dd}>
              {dd}
            </option>
          ))}
        </select>
      </div>
      <div className="min-w-0">
        <label htmlFor={`${idPrefix}-m`} className="sr-only">
          {labels.month}
        </label>
        <select
          id={`${idPrefix}-m`}
          className={selectCls}
          value={m}
          onChange={(e) => {
            const nm = parseInt(e.target.value, 10);
            const { minD: a, maxD: b } = dayBoundsForMonth(y, nm, minBound, maxBound);
            const nd = Math.min(Math.max(dClamped, a), b);
            emit(y, nm, nd);
          }}
        >
          {months.map((mo) => (
            <option key={mo.v} value={mo.v}>
              {mo.label}
            </option>
          ))}
        </select>
      </div>
      <div className="min-w-0">
        <label htmlFor={`${idPrefix}-y`} className="sr-only">
          {labels.year}
        </label>
        <select
          id={`${idPrefix}-y`}
          className={selectCls}
          value={y}
          onChange={(e) => {
            const ny = parseInt(e.target.value, 10);
            const { minD: a, maxD: b } = dayBoundsForMonth(ny, m, minBound, maxBound);
            const nd = Math.min(Math.max(dClamped, a), b);
            emit(ny, m, nd);
          }}
        >
          {years.map((yy) => (
            <option key={yy} value={yy}>
              {yy}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function LabDateRangeControl() {
  const t = useT();
  const df = useDf();
  const appLocale = useAppStore((s) => s.locale);
  const { startDate, endDate, setDateRange } = useCustomAnalysisStore();
  const locale = appLocale === "fr" ? frLocale : enUS;

  const labels = useMemo(
    () => ({
      day: t("labPage.pickDay"),
      month: t("labPage.pickMonth"),
      year: t("labPage.pickYear"),
    }),
    [t],
  );

  const applyStart = useCallback(
    (ymd: string) => {
      const s = clampStr(ymd, FIRST_DATE, LAST_DATE);
      let e = endDate;
      if (s > e) e = s;
      e = clampStr(e, FIRST_DATE, LAST_DATE);
      setDateRange(s, e);
    },
    [endDate, setDateRange],
  );

  const applyEnd = useCallback(
    (ymd: string) => {
      let s = startDate;
      const e = clampStr(ymd, FIRST_DATE, LAST_DATE);
      if (e < s) s = e;
      s = clampStr(s, FIRST_DATE, LAST_DATE);
      setDateRange(s, e);
    },
    [startDate, setDateRange],
  );

  const applyQuick = (kind: "5y" | "10y" | "full") => {
    const end = LAST_DATE;
    let start: string;
    if (kind === "full") {
      start = FIRST_DATE;
    } else {
      const years = kind === "5y" ? 5 : 10;
      start = format(subYears(new Date(`${end}T12:00:00`), years), "yyyy-MM-dd");
      if (start < FIRST_DATE) start = FIRST_DATE;
    }
    setDateRange(start, end);
  };

  return (
    <div className="space-y-2">
      <div>
        <h3 className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">{t("labPage.timeRange")}</h3>
        <p className="text-[10px] text-muted-foreground mt-0.5 leading-snug">{t("labPage.periodCompact")}</p>
      </div>

      <div className="rounded-lg border border-border/85 bg-gradient-to-b from-card to-paper-deep/25 p-3 space-y-3 shadow-soft">
        <div className="space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">{t("labPage.dateStart")}</p>
          <DateYmdRow
            idPrefix="lab-start"
            value={startDate}
            minBound={FIRST_DATE}
            maxBound={endDate}
            onChange={applyStart}
            labels={labels}
            locale={locale}
          />
        </div>

        <div className="space-y-1.5">
          <p className="text-[10px] font-medium uppercase tracking-[0.1em] text-muted-foreground">{t("labPage.dateEnd")}</p>
          <DateYmdRow
            idPrefix="lab-end"
            value={endDate}
            minBound={startDate}
            maxBound={LAST_DATE}
            onChange={applyEnd}
            labels={labels}
            locale={locale}
          />
        </div>

        <div className="pt-1 border-t border-border/60">
          <p className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground mb-1.5">{t("labPage.quickRange")}</p>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ["5y", "range5y"] as const,
                ["10y", "range10y"] as const,
                ["full", "rangeFull"] as const,
              ]
            ).map(([kind, msg]) => (
              <button
                key={kind}
                type="button"
                onClick={() => applyQuick(kind)}
                className={cn(
                  "h-7 px-2.5 rounded-full text-[11px] font-medium border border-border",
                  "bg-background hover:bg-primary/10 hover:border-primary/25 transition-colors",
                )}
              >
                {t(`labPage.${msg}`)}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[10px] text-muted-foreground tabular-nums pt-0.5">
          {t("labPage.dataBounds", { from: df(FIRST_DATE, "d MMM yyyy"), to: df(LAST_DATE, "d MMM yyyy") })}
        </p>
      </div>
    </div>
  );
}
