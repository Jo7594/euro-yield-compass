import { describe, it, expect, beforeEach } from "vitest";
import { useAppStore } from "@/store/useAppStore";
import { DATES, FIRST_DATE, LAST_DATE } from "@/data/yields";

describe("useAppStore setDate", () => {
  beforeEach(() => {
    useAppStore.setState({ date: LAST_DATE });
  });

  it("keeps dates that exist in the series", () => {
    useAppStore.getState().setDate(FIRST_DATE);
    expect(useAppStore.getState().date).toBe(FIRST_DATE);
  });

  it("snaps unknown calendar strings to the nearest trading day on or before", () => {
    useAppStore.getState().setDate("2010-04-27");
    expect(DATES.includes(useAppStore.getState().date)).toBe(true);
  });

  it("snaps far-future placeholders to the last available print", () => {
    useAppStore.getState().setDate("2099-12-31");
    expect(useAppStore.getState().date).toBe(LAST_DATE);
  });
});
