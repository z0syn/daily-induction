import { describe, expect, it } from "vitest";
import { assignDays, missingDays } from "./daily";
import { classify } from "./labels";
import { article } from "./fixtures";
import type { AppState, DailyEntry } from "./types";

function state(partial: Partial<AppState> = {}): AppState {
  return {
    version: 1,
    startDate: "2026-12-01",
    entries: {},
    settings: { anthropicApiKey: "", useClaude: false, focus: [] },
    ...partial,
  };
}

const pool = Array.from({ length: 20 }, (_, i) => {
  const a = article({
    pmid: String(1000 + i),
    title: `Study ${i} of sepsis in the ICU`,
    entrezDate: `2026-11-${String(20 + (i % 10)).padStart(2, "0")}`,
    abstract: [{ label: null, category: null, text: "A retrospective cohort of critically ill adults with sepsis. ".repeat(12) }],
  });
  return { article: a, labels: classify(a) };
});

describe("missingDays", () => {
  it("lists days from start to today without an entry", () => {
    const s = state({ entries: { "2026-12-02": { date: "2026-12-02" } as DailyEntry } });
    expect(missingDays(s, "2026-12-04")).toEqual(["2026-12-01", "2026-12-03", "2026-12-04"]);
  });

  it("never back-fills more than 30 days", () => {
    const days = missingDays(state({ startDate: "2026-01-01" }), "2026-12-09");
    expect(days).toHaveLength(30);
    expect(days[days.length - 1]).toBe("2026-12-09");
  });
});

describe("assignDays", () => {
  it("gives each day a different article", () => {
    const days = ["2026-11-28", "2026-11-29", "2026-11-30"];
    const out = assignDays(days, pool, state());
    expect(out.map((e) => e.date)).toEqual(days);
    expect(new Set(out.map((e) => e.article.pmid)).size).toBe(3);
  });

  it("picks only articles added to PubMed before that day when possible", () => {
    const [entry] = assignDays(["2026-11-25"], pool, state());
    expect(entry.article.entrezDate! < "2026-11-25").toBe(true);
  });

  it("skips articles already used on earlier days", () => {
    const used = pool[0];
    const s = state({ entries: { "2026-11-01": { date: "2026-11-01", article: used.article } as DailyEntry } });
    const out = assignDays(["2026-11-30"], [used], s);
    expect(out).toHaveLength(0);
  });

  it("is deterministic for a given day", () => {
    const a = assignDays(["2026-11-30"], pool, state());
    const b = assignDays(["2026-11-30"], pool, state());
    expect(a[0].article.pmid).toBe(b[0].article.pmid);
  });
});
