import { describe, expect, it } from "vitest";
import { practiceNotes } from "./practice";
import { article } from "./fixtures";
import type { Labels } from "./types";

const labels = (partial: Partial<Labels>): Labels => ({
  subspecialties: ["Critical Care"],
  design: "Randomized Controlled Trial",
  evidenceLevel: 2,
  population: ["Adult"],
  topics: [],
  drugs: [],
  ...partial,
});

describe("practiceNotes", () => {
  it("quotes the conclusion sentence that speaks to practice", () => {
    const a = article({
      abstract: [
        { label: "RESULTS", category: "RESULTS", text: "Mortality was 20% vs 25%." },
        {
          label: "CONCLUSIONS",
          category: "CONCLUSIONS",
          text: "Early vasopressin reduced kidney injury. Clinicians should consider early vasopressin in septic shock.",
        },
      ],
    });
    expect(practiceNotes(a, labels({})).authorsSuggest).toBe("Clinicians should consider early vasopressin in septic shock.");
  });

  it("leaves the quote out when the authors don't discuss practice", () => {
    const a = article({ abstract: [{ label: "CONCLUSIONS", category: "CONCLUSIONS", text: "Mortality did not differ between groups." }] });
    expect(practiceNotes(a, labels({})).authorsSuggest).toBeUndefined();
  });

  it("scales the weight note to the design and trial size", () => {
    const a = article({ abstract: [] });
    expect(practiceNotes(a, labels({ sampleSize: 60 })).weight).toMatch(/small trial/);
    expect(practiceNotes(a, labels({ sampleSize: 4000 })).weight).toMatch(/large trial/);
    expect(practiceNotes(a, labels({ design: "Retrospective Cohort", evidenceLevel: 4 })).weight).toMatch(/don't change treatment/);
  });
});
