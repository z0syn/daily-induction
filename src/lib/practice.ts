import type { Article, Labels, StudyDesign } from "./types";
import { clamp, contentSections, splitSentences } from "./text";

// Practice implications without an API key: the sentence where the authors say what
// their result means for practice (if they do), plus a rule of thumb for how much
// weight this kind of study can carry. The rule is about the design, not an
// appraisal of the individual paper, and the app says so.

const IMPLICATION =
  /\b(should|recommend\w*|support(s|ed)? (the )?(use|routine|adoption|implementation)|may (be|help|improve|reduce|guide|inform|benefit|allow|offer)|could (be|help|improve|reduce|guide|inform)|clinicians?|clinical practice|in practice|practice|implement\w*|consider\w*|warrant\w*|caution|routine|guidelines?)\b/gi;

const WEIGHT: Record<StudyDesign, string> = {
  "Meta-analysis":
    "Pooled evidence. It can support a change in practice when the included trials are sound and agree; check heterogeneity and whether results are driven by small or older studies.",
  "Systematic Review":
    "A structured summary of existing studies. Its strength depends on the studies it includes; look at their design and quality before acting on it.",
  "Guideline / Consensus":
    "A guideline or consensus statement. Compare it with your institution's protocols, and note how strong the evidence behind each recommendation is.",
  "Randomized Controlled Trial":
    "A randomized trial. A large, multicentre trial with a clear primary result can change practice; smaller, single-centre or secondary-outcome findings usually need replication first.",
  "RCT Secondary Analysis":
    "A secondary or subgroup analysis of a trial. Treat it as hypothesis-generating; it should not change practice on its own.",
  "Non-randomized Trial":
    "A non-randomized trial. Selection bias is likely; promising results need randomized confirmation before routine use.",
  "Prospective Cohort":
    "Observational data. It shows associations, not cause and effect; useful for risk discussions and for designing trials, not for changing treatment by itself.",
  "Retrospective Cohort":
    "Retrospective observational data. Associations may reflect confounding or how the data were recorded; don't change treatment on this alone.",
  "Case-Control":
    "A case-control study. Good for spotting rare risks; prone to recall and selection bias, so treat findings as signals.",
  "Diagnostic Accuracy":
    "A diagnostic accuracy study. Ask whether the test would change management in your patients and whether the study population resembles yours.",
  "Prediction Model":
    "A prediction model. Use it at the bedside only after external validation in a population like yours.",
  "Cross-sectional / Survey":
    "A survey or cross-sectional study. It describes practice or opinion at one point in time; useful context, not evidence of benefit.",
  Qualitative: "A qualitative study. It explains experiences and barriers; useful when implementing change, not as evidence of effect.",
  "Quality Improvement":
    "A quality-improvement report. Results depend on local context; useful as a template for your own project rather than proof that it will work.",
  "Scoping Review": "A scoping review. It maps what has been studied; check the primary studies before changing practice.",
  "Narrative Review": "A narrative review. Useful for orientation; it is not a systematic appraisal of the evidence.",
  Preclinical: "Animal or laboratory research. Not directly applicable to patients yet.",
  Observational:
    "Observational data. It shows associations, not cause and effect; don't change treatment on this alone.",
};

export interface PracticeNotes {
  /** The authors' own sentence about implications, verbatim, if the abstract has one. */
  authorsSuggest?: string;
  /** How much weight this kind of study can carry. */
  weight: string;
}

function conclusionSentences(a: Article): string[] {
  const sections = contentSections(a.abstract);
  const conclusions = sections.filter((s) => s.category === "CONCLUSIONS").map((s) => s.text);
  if (conclusions.length) return splitSentences(conclusions.join(" "));
  const all = splitSentences(sections.map((s) => s.text).join(" "));
  return all.slice(-3);
}

export function practiceNotes(a: Article, labels: Labels): PracticeNotes {
  let best: { s: string; score: number } | undefined;
  for (const s of conclusionSentences(a)) {
    const score = s.match(IMPLICATION)?.length ?? 0;
    if (score > 0 && (!best || score > best.score)) best = { s, score };
  }

  let weight = WEIGHT[labels.design];
  if (labels.design === "Randomized Controlled Trial" && labels.sampleSize) {
    if (labels.sampleSize < 100) weight += ` With ${labels.sampleSize} patients, this is a small trial.`;
    else if (labels.sampleSize >= 1000) weight += ` With ${labels.sampleSize.toLocaleString()} patients, this is a large trial.`;
  }

  return { authorsSuggest: best ? clamp(best.s, 420) : undefined, weight };
}
