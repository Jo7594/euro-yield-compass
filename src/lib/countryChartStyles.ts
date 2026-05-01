import type { CountryCode } from "@/data/countries";

/** Distinct strokes for multi-series sovereign charts (light & dark readable). */
export const COUNTRY_CHART_COLOR: Record<CountryCode, string> = {
  DE: "hsl(200 55% 32%)",
  FR: "hsl(220 62% 42%)",
  IT: "hsl(280 48% 40%)",
  ES: "hsl(24 78% 46%)",
  PT: "hsl(152 42% 34%)",
  GR: "hsl(343 58% 42%)",
  NL: "hsl(197 72% 38%)",
  BE: "hsl(45 72% 40%)",
  AT: "hsl(268 42% 46%)",
  IE: "hsl(158 48% 36%)",
  FI: "hsl(206 58% 36%)",
};
