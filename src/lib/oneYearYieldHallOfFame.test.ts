import { describe, expect, it } from "vitest";
import { buildOneYearYieldHallOfFame } from "@/lib/oneYearYieldHallOfFame";

describe("oneYearYieldHallOfFame", () => {
  it("finds finite global extremes and per-country records", () => {
    const h = buildOneYearYieldHallOfFame();
    expect(h.globalMaxRise.bp).toBeGreaterThan(500);
    expect(h.globalMaxFall.bp).toBeLessThan(-500);
    expect(h.globalMaxRise.endDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(h.byCountry.DE.maxRise.bp).toBeGreaterThan(h.byCountry.DE.maxFall.bp);
  });
});
