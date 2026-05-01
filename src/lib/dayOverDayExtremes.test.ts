import { describe, it, expect } from "vitest";
import { calendarGapDays, movesForCountry, topByAbsYield } from "@/lib/dayOverDayExtremes";

describe("dayOverDayExtremes", () => {
  it("calendarGapDays counts weekend span", () => {
    expect(calendarGapDays("2024-06-07", "2024-06-10")).toBe(3);
  });

  it("calendarGapDays is 1 for consecutive calendar days", () => {
    expect(calendarGapDays("2024-06-10", "2024-06-11")).toBe(1);
  });

  it("movesForCountry returns rows aligned with consecutive trading dates", () => {
    const m = movesForCountry("DE", "DE");
    expect(m.length).toBeGreaterThan(100);
    expect(m[0]).toMatchObject({
      prevDate: expect.any(String),
      date: expect.any(String),
      calendarGapDays: expect.any(Number),
      yieldDeltaBps: expect.any(Number),
      spreadDeltaBps: 0,
    });
  });

  it("topByAbsYield returns ordered slice", () => {
    const m = movesForCountry("FR", "DE");
    const top = topByAbsYield(m, 3);
    expect(top).toHaveLength(3);
    for (let i = 0; i < top.length - 1; i++) {
      expect(Math.abs(top[i].yieldDeltaBps)).toBeGreaterThanOrEqual(Math.abs(top[i + 1].yieldDeltaBps));
    }
  });
});
