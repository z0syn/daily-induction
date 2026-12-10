import { describe, expect, it } from "vitest";
import { extractiveSummary } from "./summarize";
import { splitSentences } from "./text";
import { structuredRct, unstructuredCohort } from "./fixtures";

describe("splitSentences", () => {
  it("does not split on abbreviations or decimals", () => {
    const s = splitSentences("Mortality was 12.5% vs. 14.1% in controls (Smith et al. 2020). Results were robust. E.g. in subgroups.");
    expect(s).toHaveLength(3);
    expect(s[0]).toContain("vs. 14.1%");
    expect(s[0]).toContain("et al. 2020");
  });
});

describe("extractiveSummary", () => {
  it("maps structured sections", () => {
    const s = extractiveSummary(structuredRct);
    expect(s.source).toBe("extractive");
    expect(s.question).toMatch(/^To determine whether intraoperative dexmedetomidine/);
    expect(s.design).toMatch(/double-blind trial/);
    expect(s.findings[0]).toMatch(/relative risk 0\.86/);
    expect(s.bottomLine).toMatch(/did not significantly reduce/);
    expect(s.tldr).toMatch(/^In older adults undergoing cardiac surgery/);
  });

  it("finds aim, results and conclusion in an unstructured abstract", () => {
    const s = extractiveSummary(unstructuredCohort);
    expect(s.question).toMatch(/We aimed to evaluate/);
    expect(s.findings.join(" ")).toMatch(/HR 0\.84/);
    expect(s.bottomLine).toMatch(/^Early vasopressin was associated with improved survival/);
    expect(s.tldr).toBe("Early vasopressin was associated with improved survival in septic shock.");
  });
});
