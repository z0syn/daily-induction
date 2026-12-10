import { describe, expect, it } from "vitest";
import { computeStreak } from "./streak";
import type { DailyEntry } from "./types";
import { addDays, dateRange } from "./dates";

function entries(start: string, end: string, readOn: (date: string) => string | undefined): Record<string, DailyEntry> {
  const out: Record<string, DailyEntry> = {};
  for (const date of dateRange(start, end)) {
    const r = readOn(date);
    out[date] = { date, readOn: r, readAt: r ? `${r}T12:00:00Z` : undefined } as DailyEntry;
  }
  return out;
}

describe("computeStreak", () => {
  const start = "2026-11-01";

  it("counts consecutive on-time reads and keeps the streak while today is pending", () => {
    const today = "2026-11-05";
    const e = entries(start, today, (d) => (d < today ? d : undefined));
    const s = computeStreak(e, start, today);
    expect(s.current).toBe(4);
    expect(s.longest).toBe(4);
    expect(s.readToday).toBe(false);
    expect(s.atRisk).toBe(true);
    expect(s.statuses[today]).toBe("pending");
  });

  it("includes today once read", () => {
    const today = "2026-11-03";
    const s = computeStreak(entries(start, today, (d) => d), start, today);
    expect(s.current).toBe(3);
    expect(s.readToday).toBe(true);
    expect(s.atRisk).toBe(false);
  });

  it("resets after a missed day when no freeze is banked", () => {
    const today = "2026-11-06";
    const s = computeStreak(entries(start, today, (d) => (d === "2026-11-03" ? undefined : d)), start, today);
    expect(s.statuses["2026-11-03"]).toBe("missed");
    expect(s.current).toBe(3);
    expect(s.longest).toBe(3);
  });

  it("a late read does not count for the streak but counts toward totals", () => {
    const today = "2026-11-04";
    const s = computeStreak(entries(start, today, (d) => (d === "2026-11-02" ? "2026-11-04" : d)), start, today);
    expect(s.statuses["2026-11-02"]).toBe("late");
    expect(s.current).toBe(2);
    expect(s.totalRead).toBe(4);
  });

  it("earns a freeze every 7 days and spends it on a missed day", () => {
    const missed = addDays(start, 8);
    const today = addDays(start, 10);
    const s = computeStreak(entries(start, today, (d) => (d === missed ? undefined : d)), start, today);
    expect(s.statuses[missed]).toBe("frozen");
    expect(s.current).toBe(10);
    expect(s.freezes).toBe(0);
  });

  it("caps banked freezes", () => {
    const today = addDays(start, 29);
    const s = computeStreak(entries(start, today, (d) => d), start, today);
    expect(s.current).toBe(30);
    expect(s.freezes).toBe(2);
  });

  it("does not spend a freeze when there is no streak to protect", () => {
    const today = addDays(start, 12);
    // 7 straight reads (earns a freeze), miss 2 days (1st frozen, 2nd breaks), then miss another.
    const s = computeStreak(
      entries(start, today, (d) => (d <= addDays(start, 6) ? d : undefined)),
      start,
      today,
    );
    expect(s.statuses[addDays(start, 7)]).toBe("frozen");
    expect(s.statuses[addDays(start, 8)]).toBe("missed");
    expect(s.current).toBe(0);
    expect(s.longest).toBe(7);
  });

  it("treats days without an entry as missed", () => {
    const today = "2026-11-03";
    const s = computeStreak({}, start, today);
    expect(s.statuses["2026-11-01"]).toBe("missed");
    expect(s.current).toBe(0);
    expect(s.atRisk).toBe(false);
  });
});
