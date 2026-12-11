import { describe, expect, it } from "vitest";
import { classify, sampleSize } from "./labels";
import { article, pediatricAirway, ratStudy, structuredRct, unstructuredCohort } from "./fixtures";

describe("classify", () => {
  it("labels a cardiac surgery RCT", () => {
    const l = classify(structuredRct);
    expect(l.subspecialties[0]).toBe("Cardiothoracic & Vascular");
    expect(l.design).toBe("Randomized Controlled Trial");
    expect(l.evidenceLevel).toBe(2);
    expect(l.population).toEqual(expect.arrayContaining(["Adult", "Older Adults"]));
    expect(l.topics).toContain("Delirium & Cognition");
    expect(l.drugs).toContain("Dexmedetomidine");
    expect(l.sampleSize).toBe(1204);
  });

  it("does not call an RCT a meta-analysis because the background mentions one", () => {
    expect(classify(structuredRct).design).not.toBe("Meta-analysis");
  });

  it("labels a septic shock cohort as critical care / observational", () => {
    const l = classify(unstructuredCohort);
    expect(l.subspecialties[0]).toBe("Critical Care");
    expect(l.design).toBe("Retrospective Cohort");
    expect(l.topics[0]).toBe("Sepsis & Shock");
    expect(l.drugs).toContain("Vasopressin");
    expect(l.sampleSize).toBe(3512);
  });

  it("labels a pediatric airway study", () => {
    const l = classify(pediatricAirway);
    expect(l.subspecialties).toEqual(expect.arrayContaining(["Pediatric", "Airway Management"]));
    expect(l.design).toBe("Prospective Cohort");
    expect(l.population).toContain("Pediatric");
    expect(l.population).not.toContain("Adult");
  });

  it("labels animal work as preclinical even when randomized", () => {
    const l = classify(ratStudy);
    expect(l.design).toBe("Preclinical");
    expect(l.evidenceLevel).toBe(5);
    expect(l.population).toEqual(["Animal / Lab"]);
  });

  it("recognises meta-analyses from the title", () => {
    const l = classify(
      article({
        title: "Tranexamic acid in hip arthroplasty: a systematic review and meta-analysis",
        abstract: [{ label: null, category: null, text: "We pooled 31 trials of 2,890 patients. Blood loss was reduced." }],
      }),
    );
    expect(l.design).toBe("Meta-analysis");
    expect(l.evidenceLevel).toBe(1);
    expect(l.topics).toContain("Transfusion & Coagulation");
  });

  it("reads space-separated thousands and ignores registration sections", () => {
    const l = classify(
      article({
        title: "Deprivation and mortality after surgery: a systematic review",
        abstract: [
          { label: "BACKGROUND", category: "BACKGROUND", text: "In this systematic review, we summarised outcomes." },
          { label: "RESULTS", category: "RESULTS", text: "We included 68 papers. They included data from 14 724 490 patients." },
          { label: "REGISTRATION NUMBER", category: "BACKGROUND", text: "PROSPERO (CRD42024555914)." },
        ],
      }),
    );
    expect(l.sampleSize).toBe(14724490);
    expect(l.subspecialties[0]).toBe("Perioperative Medicine");
  });

  it("picks the enrolled total, not a subgroup or screening count", () => {
    const rct = classify(
      article({
        title: "Perioperative ketamine for chronic post-surgical pain: a randomised trial",
        abstract: [
          { label: "METHODS", category: "METHODS", text: "Adults (aged 18-85 years) were randomly assigned to ketamine or placebo." },
          {
            label: "RESULTS",
            category: "RESULTS",
            text: "Between Dec 19, 2017, and March 5, 2025, 4884 patients were randomised. The outcome was missing in 192 participants, including 25 patients who died.",
          },
        ],
      }),
    );
    expect(rct.sampleSize).toBe(4884);
    expect(rct.subspecialties).toContain("Chronic Pain Medicine");

    const cohort = classify(
      article({
        title: "Recovery after subarachnoid haemorrhage",
        abstract: [
          { label: "METHODS", category: "METHODS", text: "Function was assessed at 6 and 12 months in patients surviving to discharge." },
          { label: "RESULTS", category: "RESULTS", text: "Of 1278 patients screened, 778 had complete outcome data." },
        ],
      }),
    );
    expect(cohort.sampleSize).toBeUndefined();

    const ma = classify(
      article({
        title: "Ventilator asynchrony: a systematic review and meta-analysis",
        abstract: [{ label: null, category: "UNASSIGNED", text: "Asynchrony predicted mortality (7 studies, 498 patients; OR 3.17)." }],
      }),
    );
    expect(ma.sampleSize).toBeUndefined();
  });

  it("falls back to General Anesthesia when nothing matches", () => {
    const l = classify(
      article({ title: "A note on vaporizer calibration", abstract: [{ label: null, category: null, text: "We describe a method." }] }),
    );
    expect(l.subspecialties).toEqual(["General Anesthesia"]);
  });

  it("uses the journal to imply a subspecialty", () => {
    const l = classify(
      article({
        journal: "Int J Obstet Anesth",
        title: "Phenylephrine infusion dosing",
        abstract: [{ label: null, category: null, text: "A dose-finding study of phenylephrine." }],
      }),
    );
    expect(l.subspecialties[0]).toBe("Obstetric Anesthesia");
  });
});

describe("sampleSize: counts before the verb", () => {
  it("takes the enrolled count, not the births in the study period", () => {
    const a = article({
      abstract: [
        {
          label: "RESULTS",
          category: "RESULTS",
          text: "Among 52 310 infants born during the study period, 2210 (mean age, 3 days; 1200 [54%] male) were enrolled. The primary outcome occurred in 12% vs 14%.",
        },
      ],
    });
    expect(sampleSize(a)).toBe(2210);
  });
});
