export interface AbstractSection {
  /** Section label as printed (e.g. "METHODS"), or null for unstructured abstracts. */
  label: string | null;
  /** NLM's normalized category: BACKGROUND, OBJECTIVE, METHODS, RESULTS, CONCLUSIONS, UNASSIGNED. */
  category: string | null;
  text: string;
}

export interface Article {
  pmid: string;
  title: string;
  /** ISO / NLM abbreviation, e.g. "Br J Anaesth". */
  journal: string;
  journalFull: string;
  authors: string[];
  /** Best available publication date, YYYY-MM-DD (day/month may be 01 when unknown). */
  pubDate: string;
  /** Date the record was added to PubMed, YYYY-MM-DD. */
  entrezDate?: string;
  doi?: string;
  pmcid?: string;
  abstract: AbstractSection[];
  keywords: string[];
  publicationTypes: string[];
  meshTerms: string[];
}

export type StudyDesign =
  | "Meta-analysis"
  | "Systematic Review"
  | "Guideline / Consensus"
  | "Randomized Controlled Trial"
  | "RCT Secondary Analysis"
  | "Non-randomized Trial"
  | "Prospective Cohort"
  | "Retrospective Cohort"
  | "Case-Control"
  | "Diagnostic Accuracy"
  | "Prediction Model"
  | "Cross-sectional / Survey"
  | "Qualitative"
  | "Quality Improvement"
  | "Scoping Review"
  | "Narrative Review"
  | "Preclinical"
  | "Observational";

export interface Labels {
  /** Ordered: primary subspecialty first. */
  subspecialties: string[];
  design: StudyDesign;
  /** 1 (strongest) to 5 (weakest); a rough evidence-pyramid tier, not a formal grade. */
  evidenceLevel: 1 | 2 | 3 | 4 | 5;
  population: string[];
  topics: string[];
  drugs: string[];
  sampleSize?: number;
}

export interface Summary {
  source: "extractive" | "claude";
  tldr: string;
  question?: string;
  design?: string;
  findings: string[];
  bottomLine: string;
  whyItMatters?: string;
  limitations?: string[];
  /** Claude summaries only; extractive practice notes are derived on display. */
  practiceImplications?: string[];
  model?: string;
  createdAt: string;
}

/** "recent": a paper added to PubMed in the past week. "historical": a curated landmark trial. */
export type EntryKind = "recent" | "historical";

export interface DailyEntry {
  /** Local calendar date this article belongs to, YYYY-MM-DD. */
  date: string;
  /** Missing on entries saved before historical days existed; treat as "recent". */
  kind?: EntryKind;
  /** For historical days: id into LANDMARKS. */
  landmarkId?: string;
  article: Article;
  labels: Labels;
  summary: Summary;
  aiSummary?: Summary;
  fetchedAt: string;
  /** ISO timestamp of when the user marked it read. */
  readAt?: string;
  /** Local date (YYYY-MM-DD) on which it was marked read. Same as `date` = on time. */
  readOn?: string;
  favorite?: boolean;
  note?: string;
}

export interface Settings {
  anthropicApiKey: string;
  useClaude: boolean;
  /** Subspecialties to favour when picking the daily article. */
  focus: string[];
  /** How often a day features a landmark trial instead of a recent paper. */
  historicalCadence: HistoricalCadence;
}

/** off; weekly = Sundays; twice = Wednesdays and Sundays; alternate = every other day. */
export type HistoricalCadence = "off" | "weekly" | "twice" | "alternate";

export interface AppState {
  version: 1;
  /** First day the app was used; streak and backfill never go earlier. */
  startDate: string;
  entries: Record<string, DailyEntry>;
  settings: Settings;
}
