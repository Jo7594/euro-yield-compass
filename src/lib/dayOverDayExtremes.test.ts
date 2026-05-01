import { describe, it, expect } from "vitest";
import { COUNTRIES, type CountryCode } from "@/data/countries";
import {
  calendarGapDays,
  classifyCoMovement,
  movesForCountry,
  movesForCountryHorizon,
  shiftCalendarDaysNearest,
  topByAbsYield,
} from "@/lib/dayOverDayExtremes";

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

  it("classifyCoMovement marks global when most peers co-move same direction", () => {
    const focal: CountryCode = "FR";
    const deltas: Partial<Record<CountryCode, number>> = {};
    for (const c of COUNTRIES) {
      deltas[c.code] = c.code === focal ? 22 : 14;
    }
    expect(classifyCoMovement(focal, 22, deltas).scope).toBe("global");
  });

  it("classifyCoMovement marks regional when a subset co-moves", () => {
    const focal: CountryCode = "FR";
    const deltas: Partial<Record<CountryCode, number>> = {};
    for (const c of COUNTRIES) {
      if (c.code === focal) deltas[c.code] = 20;
      else if (["DE", "IT", "ES"].includes(c.code)) deltas[c.code] = 10;
      else deltas[c.code] = -2;
    }
    const r = classifyCoMovement(focal, 20, deltas);
    expect(r.scope).toBe("regional");
    expect(new Set(r.regionalPeers)).toEqual(new Set<CountryCode>(["DE", "ES", "IT"]));
  });

  it("classifyCoMovement marks local when peers do not pass the bar", () => {
    const focal: CountryCode = "FR";
    const deltas: Partial<Record<CountryCode, number>> = {};
    for (const c of COUNTRIES) {
      deltas[c.code] = c.code === focal ? 20 : -1;
    }
    expect(classifyCoMovement(focal, 20, deltas).scope).toBe("local");
  });

  it("shiftCalendarDaysNearest targets about one week before end date", () => {
    const end = "2024-06-14";
    const start = shiftCalendarDaysNearest(end, -7);
    const gap = calendarGapDays(start, end);
    expect(gap).toBeGreaterThanOrEqual(5);
    expect(gap).toBeLessThanOrEqual(12);
  });

  it("movesForCountryHorizon week and month produce history", () => {
    const session = movesForCountryHorizon("DE", "DE", "session");
    const week = movesForCountryHorizon("DE", "DE", "week");
    const month = movesForCountryHorizon("DE", "DE", "month");
    expect(session.length).toBeGreaterThan(0);
    expect(week.length).toBeGreaterThan(0);
    expect(month.length).toBeGreaterThan(0);
  });
});
