import { describe, expect, it } from "vitest";
import { LANDMARKS, LANDMARKS_BY_ID, VERDICT_TEXT } from "./landmarks";
import { SUBSPECIALTY_NAMES } from "./taxonomy";

describe("landmark list", () => {
  it("has unique ids and PubMed IDs", () => {
    expect(new Set(LANDMARKS.map((l) => l.id)).size).toBe(LANDMARKS.length);
    expect(new Set(LANDMARKS.map((l) => l.pmid)).size).toBe(LANDMARKS.length);
    expect(Object.keys(LANDMARKS_BY_ID)).toHaveLength(LANDMARKS.length);
  });

  it.each(LANDMARKS.map((l) => [l.id, l] as const))("%s is complete and well-formed", (_, l) => {
    expect(l.pmid).toMatch(/^\d{6,9}$/);
    expect(l.year).toBeGreaterThanOrEqual(1990);
    expect(l.year).toBeLessThanOrEqual(2023);
    expect(l.subspecialties.length).toBeGreaterThan(0);
    for (const s of l.subspecialties) expect(SUBSPECIALTY_NAMES).toContain(s);
    expect(l.why.length).toBeGreaterThan(30);
    expect(l.implications.length).toBeGreaterThan(0);
    expect(Object.keys(VERDICT_TEXT)).toContain(l.verdict);
    expect(l.testOfTime.length).toBeGreaterThan(150);
    for (const later of l.later) {
      expect(later.pmid).toMatch(/^\d{6,9}$/);
      expect(later.pmid).not.toBe(l.pmid);
      expect(later.finding.length).toBeGreaterThan(20);
    }
  });
});
