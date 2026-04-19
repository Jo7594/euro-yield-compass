import { create } from "zustand";
import type { CountryCode } from "@/data/countries";
import type { Benchmark } from "@/lib/finance";
import { LAST_DATE } from "@/data/yields";

export type RankMetric = "yield" | "spread";

export type RowMetric =
  | "rank" | "yield" | "spread" | "change1d" | "change1m" | "change1y" | "vol" | "spark";

interface AppState {
  date: string;
  benchmark: Benchmark;
  rankMetric: RankMetric;
  visibleMetrics: Record<RowMetric, boolean>;
  playing: boolean;
  speed: number; // days per tick
  selectedCountry: CountryCode | null;
  setDate: (d: string) => void;
  setBenchmark: (b: Benchmark) => void;
  setRankMetric: (m: RankMetric) => void;
  toggleMetric: (m: RowMetric) => void;
  setPlaying: (p: boolean) => void;
  setSpeed: (s: number) => void;
  selectCountry: (c: CountryCode | null) => void;
}

export const useAppStore = create<AppState>((set) => ({
  date: LAST_DATE,
  benchmark: "DE",
  rankMetric: "yield",
  visibleMetrics: {
    rank: true, yield: true, spread: true,
    change1d: true, change1m: false, change1y: true,
    vol: true, spark: true,
  },
  playing: false,
  speed: 5, // trading days per tick
  selectedCountry: null,
  setDate: (date) => set({ date }),
  setBenchmark: (benchmark) => set({ benchmark }),
  setRankMetric: (rankMetric) => set({ rankMetric }),
  toggleMetric: (m) =>
    set((s) => ({ visibleMetrics: { ...s.visibleMetrics, [m]: !s.visibleMetrics[m] } })),
  setPlaying: (playing) => set({ playing }),
  setSpeed: (speed) => set({ speed }),
  selectCountry: (selectedCountry) => set({ selectedCountry }),
}));
