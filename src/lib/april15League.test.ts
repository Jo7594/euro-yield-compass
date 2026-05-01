import { describe, expect, it } from "vitest";
import { buildApril15Seasons, lastTradingOnOrBefore } from "@/lib/april15League";
import { DATES } from "@/data/yields";

describe("april15League", () => {
  it("lastTradingOnOrBefore finds a date in range", () => {
    const d = lastTradingOnOrBefore("2015-04-15");
    expect(d).not.toBeNull();
    expect(DATES.includes(d!)).toBe(true);
    expect(d! <= "2015-04-15").toBe(true);
  });

  it("buildApril15Seasons produces ordered rows per season", () => {
    const seasons = buildApril15Seasons();
    expect(seasons.length).toBeGreaterThan(0);
    const last = seasons[seasons.length - 1];
    expect(last.rows).toHaveLength(11);
    for (let i = 1; i < last.rows.length; i++) {
      expect(last.rows[i - 1].yieldPct).toBeGreaterThanOrEqual(last.rows[i].yieldPct);
    }
    const de = last.rows.find((r) => r.code === "DE");
    expect(de?.spreadBp).toBe(0);
  });
});
