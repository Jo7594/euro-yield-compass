import { format, parseISO, subYears } from "date-fns";
import type { CountryCode } from "@/data/countries";
import { COUNTRIES } from "@/data/countries";
import { BY_DATE, DATES, FIRST_DATE, LAST_DATE, nearestDate } from "@/data/yields";

/** Single extreme move: same definition as the 1Y change chart (calendar year back, nearest trading day). */
export interface OneYearExtreme {
  code: CountryCode;
  bp: number;
  endDate: string;
  baseDate: string;
}

export interface CountryOneYearRecords {
  maxRise: OneYearExtreme;
  maxFall: OneYearExtreme;
}

export interface OneYearHallOfFame {
  globalMaxRise: OneYearExtreme;
  globalMaxFall: OneYearExtreme;
  byCountry: Record<CountryCode, CountryOneYearRecords>;
  lastDate: string;
}

export function buildOneYearYieldHallOfFame(): OneYearHallOfFame {
  let globalMaxRise: OneYearExtreme = {
    code: "DE",
    bp: Number.NEGATIVE_INFINITY,
    endDate: "",
    baseDate: "",
  };
  let globalMaxFall: OneYearExtreme = {
    code: "DE",
    bp: Number.POSITIVE_INFINITY,
    endDate: "",
    baseDate: "",
  };

  const byCountry = {} as Record<CountryCode, CountryOneYearRecords>;
  for (const c of COUNTRIES) {
    byCountry[c.code] = {
      maxRise: { code: c.code, bp: Number.NEGATIVE_INFINITY, endDate: "", baseDate: "" },
      maxFall: { code: c.code, bp: Number.POSITIVE_INFINITY, endDate: "", baseDate: "" },
    };
  }

  for (const date of DATES) {
    const oneYearBefore = format(subYears(parseISO(date), 1), "yyyy-MM-dd");
    if (oneYearBefore < FIRST_DATE) continue;

    const baseDate = nearestDate(oneYearBefore);
    const current = BY_DATE.get(date);
    const base = BY_DATE.get(baseDate);
    if (!current || !base) continue;

    for (const c of COUNTRIES) {
      const y1 = current.get(c.code);
      const y0 = base.get(c.code);
      if (y1 == null || y0 == null) continue;

      const bp = (y1 - y0) * 100;
      const rec = byCountry[c.code];

      if (bp > rec.maxRise.bp) {
        rec.maxRise = { code: c.code, bp, endDate: date, baseDate };
      }
      if (bp < rec.maxFall.bp) {
        rec.maxFall = { code: c.code, bp, endDate: date, baseDate };
      }
      if (bp > globalMaxRise.bp) {
        globalMaxRise = { code: c.code, bp, endDate: date, baseDate };
      }
      if (bp < globalMaxFall.bp) {
        globalMaxFall = { code: c.code, bp, endDate: date, baseDate };
      }
    }
  }

  return {
    globalMaxRise,
    globalMaxFall,
    byCountry,
    lastDate: LAST_DATE,
  };
}
