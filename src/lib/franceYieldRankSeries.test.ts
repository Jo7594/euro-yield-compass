import { describe, expect, it } from "vitest";
import {
  buildFranceRankSeries,
  buildMultiCountryRankChartData,
  countryYieldRankInUniverse,
  franceYieldRankAtDate,
  FRANCE_RANK_PANEL_SIZE,
  orderedUniverse,
  plotRankDataKey,
} from "./franceYieldRankSeries";
import { LAST_DATE } from "@/data/yields";

describe("franceYieldRankSeries", () => {
  it("gives France a rank between 1 and N on the last trading date", () => {
    const r = franceYieldRankAtDate(LAST_DATE);
    expect(r).not.toBeNull();
    expect(r).toBeGreaterThanOrEqual(1);
    expect(r).toBeLessThanOrEqual(FRANCE_RANK_PANEL_SIZE);
  });

  it("aggregates fewer points than daily when cadence is coarser", () => {
    const daily = buildFranceRankSeries("daily").length;
    const monthly = buildFranceRankSeries("monthly").length;
    expect(monthly).toBeLessThan(daily);
  });

  it("ranks two-country universe as 1 and 2", () => {
    const u = orderedUniverse(new Set(["DE", "FR"]));
    const rde = countryYieldRankInUniverse(LAST_DATE, "DE", u);
    const rfr = countryYieldRankInUniverse(LAST_DATE, "FR", u);
    expect(rde).not.toBeNull();
    expect(rfr).not.toBeNull();
    expect(rde).not.toBe(rfr);
    expect((rde ?? 0) + (rfr ?? 0)).toBe(3);
  });

  it("buildMultiCountryRankChartData ranks vs full panel for visible subset", () => {
    const u = orderedUniverse(new Set(["FR"]));
    const rows = buildMultiCountryRankChartData("monthly", u);
    expect(rows.length).toBeGreaterThan(0);
    const date = rows[0]!.date;
    const k = plotRankDataKey("FR");
    const raw = franceYieldRankAtDate(date);
    expect(raw).not.toBeNull();
    expect(rows[0]![k]).toBe(FRANCE_RANK_PANEL_SIZE + 1 - raw!);
  });
});
