import { create } from "zustand";
import type { CountryCode } from "@/data/countries";
import type { Benchmark } from "@/lib/finance";
import { DATES, LAST_DATE, nearestDate } from "@/data/yields";
import type { AppLocale } from "@/i18n/locale";
import { LOCALE_STORAGE_KEY, readStoredLocale } from "@/i18n/locale";

export type RowMetric =
  | "rank" | "yield" | "spread" | "change1d" | "change1m" | "change1y" | "vol" | "spark";

export type WorkspacePanel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export const MAX_WORKSPACE_PANEL: WorkspacePanel = 9;

interface AppState {
  date: string;
  benchmark: Benchmark;
  visibleMetrics: Record<RowMetric, boolean>;
  playing: boolean;
  speed: number; // days per tick
  selectedCountry: CountryCode | null;
  /** 0 = ranking, 1 = all-countries, 2 = FR dissolution, 3 = FR repricing, 4 = 1Y moves, 5 = France yield rank, 6 = April 15 league, 7 = nice figures, 8 = rationale (bond chart), 9 = lab entry (always last) */
  workspacePanel: WorkspacePanel;
  locale: AppLocale;
  setDate: (d: string) => void;
  setBenchmark: (b: Benchmark) => void;
  toggleMetric: (m: RowMetric) => void;
  setPlaying: (p: boolean) => void;
  setSpeed: (s: number) => void;
  selectCountry: (c: CountryCode | null) => void;
  setWorkspacePanel: (p: WorkspacePanel) => void;
  setLocale: (l: AppLocale) => void;
}

export const useAppStore = create<AppState>((set) => ({
  date: LAST_DATE,
  benchmark: "DE",
  locale: readStoredLocale(),
  visibleMetrics: {
    rank: true, yield: true, spread: true,
    change1d: true, change1m: false, change1y: true,
    vol: true, spark: true,
  },
  playing: false,
  speed: 5, // trading days per tick
  selectedCountry: null,
  workspacePanel: 0,
  setDate: (date) => set({ date: DATES.includes(date) ? date : nearestDate(date) }),
  setBenchmark: (benchmark) => set({ benchmark, playing: false }),
  toggleMetric: (m) =>
    set((s) => ({ visibleMetrics: { ...s.visibleMetrics, [m]: !s.visibleMetrics[m] } })),
  setPlaying: (playing) => set({ playing }),
  setSpeed: (speed) => set({ speed }),
  selectCountry: (selectedCountry) => set({ selectedCountry, playing: false }),
  setWorkspacePanel: (workspacePanel) => set({ workspacePanel, playing: false }),
  setLocale: (locale) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
    set({ locale });
  },
}));
