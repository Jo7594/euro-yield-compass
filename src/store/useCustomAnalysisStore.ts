import { create } from "zustand";
import type { CountryCode } from "@/data/countries";
import { LAST_DATE } from "@/data/yields";
import type { AnalysisMode, AnalysisScale } from "@/lib/customAnalysis";

type Preset = "core" | "periphery" | "all";

const CORE_EUROPE: CountryCode[] = ["DE", "FR", "NL", "BE", "AT", "FI"];
const PERIPHERY: CountryCode[] = ["IT", "ES", "PT", "GR", "IE"];
const ALL: CountryCode[] = ["DE", "FR", "IT", "ES", "PT", "GR", "NL", "BE", "AT", "IE", "FI"];

function normalizeRange(startDate: string, endDate: string): { startDate: string; endDate: string } {
  if (startDate <= endDate) return { startDate, endDate };
  return { startDate: endDate, endDate: startDate };
}

type CustomAnalysisState = {
  selectedCountries: CountryCode[];
  mode: AnalysisMode;
  benchmark: CountryCode;
  scale: AnalysisScale;
  startDate: string;
  endDate: string;
  setMode: (mode: AnalysisMode) => void;
  setBenchmark: (benchmark: CountryCode) => void;
  setScale: (scale: AnalysisScale) => void;
  setDateRange: (startDate: string, endDate: string) => void;
  toggleCountry: (country: CountryCode) => void;
  applyPreset: (preset: Preset) => void;
};

export const useCustomAnalysisStore = create<CustomAnalysisState>((set) => ({
  selectedCountries: ["FR", "DE", "IT"],
  mode: "spread",
  benchmark: "DE",
  scale: "linear",
  startDate: "2018-01-01",
  endDate: LAST_DATE,
  setMode: (mode) => set({ mode }),
  setBenchmark: (benchmark) => set({ benchmark }),
  setScale: (scale) => set({ scale }),
  setDateRange: (startDate, endDate) => set(normalizeRange(startDate, endDate)),
  toggleCountry: (country) =>
    set((s) => {
      const has = s.selectedCountries.includes(country);
      const next = has
        ? s.selectedCountries.filter((c) => c !== country)
        : [...s.selectedCountries, country];
      return { selectedCountries: next.length ? next : [country] };
    }),
  applyPreset: (preset) =>
    set({
      selectedCountries:
        preset === "core" ? CORE_EUROPE : preset === "periphery" ? PERIPHERY : ALL,
    }),
}));
