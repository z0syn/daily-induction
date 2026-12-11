import type { Article, Labels, StudyDesign } from "./types";
import {
  CRITICAL_CARE_LABEL_JOURNALS,
  DRUGS,
  GENERAL_ANESTHESIA,
  SUBSPECIALTIES,
  TOPICS,
  type Rule,
} from "./taxonomy";
import { contentSections, escapeRegExp, splitSentences, titleCase } from "./text";

interface TextParts {
  title: string;
  /** Title + full abstract + keywords + MeSH. */
  all: string;
  /** Title + objective/methods sections; whole abstract if unstructured. Used for study design. */
  design: string;
  journal: string;
}

export function textParts(a: Article): TextParts {
  const title = a.title.toLowerCase();
  const abstract = contentSections(a.abstract).map((s) => s.text).join(" ").toLowerCase();
  const structured = contentSections(a.abstract).some((s) => s.category === "METHODS");
  // Sentences about other or future work ("randomized trials are needed", "a previous
  // meta-analysis…") must not decide this paper's design.
  const designSections = structured
    ? contentSections(a.abstract)
        .filter((s) => s.category === "METHODS" || s.category === "OBJECTIVE")
        .map((s) => s.text)
        .join(" ")
        .toLowerCase()
    : splitSentences(contentSections(a.abstract).map((s) => s.text).join(" "))
        .map((s) => s.toLowerCase())
        .filter((s) => !/\b(needed|warranted|required|future|further)\b|\b(previous|prior|earlier|existing) (studies|trials|meta-analys[ie]s|reviews?|evidence)\b/.test(s))
        .join(" ");
  return {
    title,
    all: [title, abstract, a.keywords.join(" ").toLowerCase(), a.meshTerms.join(" ").toLowerCase()].join(" \n "),
    design: `${title} \n ${designSections}`,
    journal: a.journal.toLowerCase(),
  };
}

function scoreRule(rule: Rule, t: TextParts): number {
  let score = 0;
  for (const p of rule.patterns) {
    if (p.test(t.title)) score += 3;
    else if (p.test(t.all)) score += 1;
  }
  if (rule.journals?.includes(t.journal)) score += 4;
  return score;
}

function ranked(rules: Rule[], t: TextParts, threshold: number, max: number): string[] {
  return rules
    .map((rule, order) => ({ name: rule.name, score: scoreRule(rule, t), order }))
    .filter((r) => r.score >= threshold)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, max)
    .map((r) => r.name);
}

export function subspecialties(t: TextParts): string[] {
  const found = ranked(SUBSPECIALTIES, t, 3, 3);
  if (found.length) return found;
  const isCritCareJournal = CRITICAL_CARE_LABEL_JOURNALS.some((j) => j.toLowerCase() === t.journal);
  return [isCritCareJournal ? "Critical Care" : GENERAL_ANESTHESIA];
}

const has = (re: RegExp, s: string) => re.test(s);

type Level = Labels["evidenceLevel"];
/** [design, level, test, title only?] */
type DesignRule = [StudyDesign, Level, (s: string) => boolean, boolean?];

const re = (r: RegExp) => (s: string) => r.test(s);

// Checked in order: first against the title (authors usually name the design there),
// then against the objective/methods text.
const DESIGN_RULES: DesignRule[] = [
  ["Scoping Review", 4, re(/\bscoping review\b/)],
  ["Narrative Review", 5, re(/\b(narrative|literature|state-of-the-art|clinical) review\b/)],
  ["Meta-analysis", 1, re(/meta-analys[ie]s|meta-regression|network meta/)],
  ["Systematic Review", 1, re(/\bsystematic review\b/)],
  ["Guideline / Consensus", 2, re(/\bguidelines?\b|\bconsensus (statement|document|recommendations?)\b|\bdelphi\b|\bposition statement\b|\bpractice advisory\b/), true],
  ["Preclinical", 5, re(/\b(rats?|mice|murine|mouse|porcine|piglets?|swine|pigs|sheep|ovine|rabbits?|canine|in vitro|cell lines?|animal model)\b/)],
  ["RCT Secondary Analysis", 3, (s) => /\b(secondary|post[- ]hoc|ancillary|exploratory|prespecified) analys[ie]s\b/.test(s) && /randomi[sz]ed|\btrial\b/.test(s)],
  [
    "Randomized Controlled Trial",
    2,
    (s) =>
      /\brandomi[sz]ed\b.*\b(trial|controlled|study)\b|\brandomly (assigned|allocated)\b|\brandomi[sz]ed (to|1:1)\b/.test(s) &&
      !/\b(non-?randomi[sz]ed|quasi-randomi[sz]ed|target trial emulation)\b/.test(s),
  ],
  ["Diagnostic Accuracy", 3, re(/\bdiagnostic accuracy\b|\bsensitivity and specificity\b/)],
  ["Non-randomized Trial", 3, re(/\bnon-?randomi[sz]ed\b|\bsingle-arm\b|\bphase (1|2|i|ii)\b|\bpilot (trial|study)\b|\bfeasibility (trial|study)\b|\bopen-label\b/)],
  ["Prediction Model", 4, re(/\bmachine learning\b|\bdeep learning\b|\bartificial intelligence\b|\bprediction model|\bpredictive model|\bnomogram\b|\brisk score\b/)],
  ["Qualitative", 5, re(/\bqualitative\b|\bsemi-structured interviews?\b|\bfocus groups?\b|\bthematic analysis\b/)],
  ["Quality Improvement", 4, re(/\bquality improvement\b|\bplan-do-study-act\b|\bpdsa\b/)],
  ["Case-Control", 4, re(/\bcase[- ]control\b/)],
  ["Cross-sectional / Survey", 4, re(/\bsurvey\b|\bquestionnaire\b|\bcross-sectional\b/)],
  ["Prospective Cohort", 3, (s) => /\bprospective\b/.test(s) && !/\bretrospective\b/.test(s)],
  ["Retrospective Cohort", 4, re(/\bretrospective\b|\bregistry\b|\bdatabase\b|\bclaims\b|\belectronic health records?\b|\bpropensity\b|\bcohort\b|\btarget trial emulation\b/)],
  ["Narrative Review", 5, re(/\breview\b/), true],
];

export function studyDesign(a: Article, t: TextParts): { design: StudyDesign; level: Level } {
  const pt = a.publicationTypes.map((p) => p.toLowerCase());
  if (pt.includes("meta-analysis")) return { design: "Meta-analysis", level: 1 };
  if (pt.includes("systematic review")) return { design: "Systematic Review", level: 1 };
  if (pt.some((p) => p.includes("guideline") || p.includes("consensus"))) return { design: "Guideline / Consensus", level: 2 };
  if (pt.includes("randomized controlled trial")) return { design: "Randomized Controlled Trial", level: 2 };

  for (const text of [t.title, t.design]) {
    for (const [design, level, test, titleOnly] of DESIGN_RULES) {
      // Some words ("review", "guidelines") only say something about the design in the title.
      if (titleOnly && text !== t.title) continue;
      if (test(text)) return { design, level };
    }
  }
  if (pt.includes("review")) return { design: "Narrative Review", level: 5 };
  return { design: "Observational", level: 4 };
}

export function population(t: TextParts, design: StudyDesign): string[] {
  if (design === "Preclinical") return ["Animal / Lab"];
  const out: string[] = [];
  const neonatal = has(/\bneonat|\bpreterm\b|\bnewborns?\b|\bnicu\b/, t.all);
  const pediatric =
    has(/\bchild(ren)?\b|\bpediatric|\bpaediatric|\binfants?\b|\badolescents?\b|\bpicu\b/, t.all) ||
    ["paediatr anaesth", "pediatr crit care med"].includes(t.journal);
  if (neonatal) out.push("Neonatal");
  if (pediatric) out.push("Pediatric");
  if (!neonatal && !pediatric) out.push("Adult");
  if (has(/\bpregnan|\bparturients?\b|\bobstetric|\bc(a)?esarean\b|\blabou?r (analgesia|epidural)\b|\bpostpartum\b/, t.all))
    out.push("Obstetric");
  if (has(/\bolder (adults|patients|people)\b|\belderly\b|\bgeriatric\b|\boctogenarian|\bnonagenarian|\baged (≥|>=|over) ?65\b|\bfrail/, t.all))
    out.push("Older Adults");
  return out;
}

export function topics(t: TextParts): string[] {
  return ranked(TOPICS, t, 2, 5);
}

const DRUG_PATTERNS = DRUGS.map((name) => ({ name, re: new RegExp(`\\b${escapeRegExp(name)}\\b`, "i") }));

export function drugs(t: TextParts): string[] {
  return DRUG_PATTERNS.filter((d) => d.re.test(t.all))
    .slice(0, 6)
    .map((d) => titleCase(d.name));
}

const POPULATION_NOUNS =
  "patients|participants|children|adults|women|men|subjects|infants|neonates|parturients|admissions|individuals|cases|residents|anesthesiologists|anaesthetists|surgeries|procedures|encounters|pregnancies|survivors|volunteers|hospitalizations";
// Thousands may be separated by commas or by (thin / no-break) spaces: "14,724" or "14 724".
const SEP = "[ \u00a0\u2009\u202f]";
const NUM = String.raw`(\d{1,3}(?:,\d{3})+|\d{1,3}(?:${SEP}\d{3})+|\d+)`;
const FILLER = /^(years?|months?|weeks?|days?|hours?|h|min|minutes?|mg|ml|kg|cm|mm|%|of|in|from|with|at|to|and|or|per|more|than|each)$/i;
const LEAD = /\b(total of|included|enrolled|analy[sz]ed|randomi[sz]ed|comprised|involving|recruited|studied)(\s+[a-z]+){0,2}\s*$/i;
const SUBGROUP = /\b\d+\s+(studies|trials|rcts|cohorts),?\s*$/i;
const SCREENED = /^[\s,]*(were |had been |was )?(screened|assessed|approached|eligible|excluded|invited|potentially|born|delivered)/i;
const SECTION_BONUS: Record<string, number> = { RESULTS: 1, METHODS: 0 };

/**
 * Best-effort total sample size from the abstract; undefined if nothing convincing.
 * Candidates ("N patients") are scored: results section and "included/enrolled N" count
 * for; "N screened", subgroup counts ("7 studies, 498 patients") and time spans count against.
 * With `strict` (pooled designs), only an explicit "included/enrolled N" is accepted.
 */
export function sampleSize(a: Article, strict = false): number | undefined {
  const toNum = (s: string) => Number(s.replace(/[,\s   ]/g, ""));
  let best: { n: number; score: number; lead: boolean } | undefined;

  for (const section of contentSections(a.abstract)) {
    const text = section.text;
    const bonus = SECTION_BONUS[section.category ?? ""] ?? -1;
    const finder = new RegExp(String.raw`\b${NUM}\s+((?:[a-z-]+\s+){0,2}?)(?:${POPULATION_NOUNS})\b`, "gi");
    let first = true;
    for (const m of text.matchAll(finder)) {
      const between = m[2].trim().split(/\s+/).filter(Boolean);
      if (between.some((w) => FILLER.test(w))) continue;
      const n = toNum(m[1]);
      if (n < 5 || /^(19|20)\d\d$/.test(m[1])) continue;
      const at = m.index ?? 0;
      const before = text.slice(Math.max(0, at - 40), at);
      const after = text.slice(at + m[0].length, at + m[0].length + 40);
      const lead = LEAD.test(before);
      const score =
        bonus + (lead ? 3 : 0) + (first ? 1 : 0) - (SCREENED.test(after) ? 5 : 0) - (SUBGROUP.test(before) ? 3 : 0);
      first = false;
      if (!best || score > best.score) best = { n, score, lead };
    }
    // "3448 (mean age 38 weeks; 1987 [58%] males) were enrolled": the count comes before the verb.
    if (!strict) {
      const trailing = new RegExp(
        String.raw`\b${NUM}(?:\s*\([^)]{0,160}\))?\s+(?:were|was)\s+(?:enrolled|included|randomi[sz]ed|analy[sz]ed|recruited)\b`,
        "gi",
      );
      for (const m of text.matchAll(trailing)) {
        const n = toNum(m[1]);
        if (n < 5 || /^(19|20)\d\d$/.test(m[1])) continue;
        const score = bonus + 3;
        if (!best || score > best.score) best = { n, score, lead: true };
      }
    }
    if (!best && !strict) {
      const eq = text.match(/\b[nN]\s?=\s?(\d{1,3}(?:,\d{3})+|\d+)\b/);
      if (eq && toNum(eq[1]) >= 5) best = { n: toNum(eq[1]), score: -2, lead: false };
    }
  }
  if (!best || best.score <= -3 || (strict && !best.lead)) return undefined;
  return best.n;
}

export function classify(a: Article): Labels {
  const t = textParts(a);
  const { design, level } = studyDesign(a, t);
  return {
    subspecialties: subspecialties(t),
    design,
    evidenceLevel: level,
    population: population(t, design),
    topics: topics(t),
    drugs: drugs(t),
    sampleSize: ["Narrative Review", "Scoping Review", "Preclinical", "Guideline / Consensus"].includes(design)
      ? undefined
      : sampleSize(a, design === "Meta-analysis" || design === "Systematic Review"),
  };
}
