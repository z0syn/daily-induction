import type { Article, Labels } from "./types";
import { HIGH_IMPACT_JOURNALS } from "./taxonomy";
import { hash } from "./text";

export interface Candidate {
  article: Article;
  labels: Labels;
}

const LEVEL_WEIGHT: Record<Labels["evidenceLevel"], number> = { 1: 5, 2: 4.5, 3: 3, 4: 2, 5: 1 };

/**
 * How good a pick this article is for the given day. Favours stronger study designs,
 * major journals and the user's chosen subspecialties, with a stable per-day jitter
 * so the pick varies instead of always being the newest meta-analysis.
 */
export function scoreCandidate(c: Candidate, date: string, focus: string[]): number {
  let score = LEVEL_WEIGHT[c.labels.evidenceLevel];
  if (c.labels.design === "Preclinical") score -= 1;
  if (HIGH_IMPACT_JOURNALS.has(c.article.journal.toLowerCase())) score += 1.5;
  if (focus.length) {
    const [primary, ...rest] = c.labels.subspecialties;
    if (focus.includes(primary)) score += 2.5;
    else if (rest.some((s) => focus.includes(s))) score += 1.5;
  }
  const abstractLength = c.article.abstract.reduce((n, s) => n + s.text.length, 0);
  if (abstractLength < 500) score -= 2;
  score += (hash(`${date}:${c.article.pmid}`) / 0xffffffff) * 3;
  return score;
}

export function pickBest(candidates: Candidate[], date: string, focus: string[]): Candidate | undefined {
  let best: Candidate | undefined;
  let bestScore = -Infinity;
  for (const c of candidates) {
    const s = scoreCandidate(c, date, focus);
    if (s > bestScore) {
      best = c;
      bestScore = s;
    }
  }
  return best;
}
