import { describe, expect, it } from "vitest";
import { processCustomAnalysisData, type RawBondPoint } from "./customAnalysis";

describe("processCustomAnalysisData", () => {
  const raw: RawBondPoint[] = [
    { date: "2020-01-01", country: "DE", value: 1 },
    { date: "2020-01-01", country: "FR", value: 2 },
    { date: "2020-01-02", country: "DE", value: 1 },
    { date: "2020-01-02", country: "FR", value: 3 },
  ];

  it("indexes spread levels to 100 at the first date (spread mode)", () => {
    const rows = processCustomAnalysisData(raw, {
      selectedCountries: ["FR"],
      mode: "spread",
      benchmark: "DE",
      scale: "index",
      startDate: "2020-01-01",
      endDate: "2020-01-02",
    });
    expect(rows).toHaveLength(2);
    expect(rows[0].FR).toBe(100);
    const spread1 = (2 - 1) * 100;
    const spread2 = (3 - 1) * 100;
    expect(rows[1].FR).toBeCloseTo((spread2 / spread1) * 100, 5);
  });

  it("returns null for z-score when the series is flat", () => {
    const flat: RawBondPoint[] = [
      { date: "2020-01-01", country: "FR", value: 2 },
      { date: "2020-01-02", country: "FR", value: 2 },
    ];
    const rows = processCustomAnalysisData(flat, {
      selectedCountries: ["FR"],
      mode: "zscore",
      benchmark: "DE",
      scale: "linear",
      startDate: "2020-01-01",
      endDate: "2020-01-02",
    });
    expect(rows[0].FR).toBeNull();
    expect(rows[1].FR).toBeNull();
  });
});
