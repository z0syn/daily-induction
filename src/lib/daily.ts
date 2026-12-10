import type { AppState, Article, DailyEntry } from "./types";
import { NON_RESEARCH_TITLE } from "./taxonomy";
import { addDays, dateRange } from "./dates";
import { fetchArticles, searchIds } from "./pubmed";
import { classify } from "./labels";
import { extractiveSummary } from "./summarize";
import { pickBest, type Candidate } from "./select";

/** How far back to look for articles for a given day (by PubMed entry date). */
export const LOOKBACK_DAYS = 7;
/** Missed days older than this are not back-filled. */
export const MAX_BACKFILL_DAYS = 30;

/** Days from startDate to today (capped) that have no article yet, oldest first. */
export function missingDays(state: AppState, today: string): string[] {
  const from = [state.startDate, addDays(today, -(MAX_BACKFILL_DAYS - 1))].sort().pop()!;
  return dateRange(from, today).filter((d) => !state.entries[d]);
}

/**
 * Chooses an article for each day, oldest first, never repeating an article.
 * For each day D, candidates are records added to PubMed in the week before D.
 */
export function assignDays(days: string[], pool: Candidate[], state: AppState): DailyEntry[] {
  const used = new Set(Object.values(state.entries).map((e) => e.article.pmid));
  const out: DailyEntry[] = [];
  for (const day of days) {
    const unused = pool.filter((c) => !used.has(c.article.pmid));
    const inWindow = unused.filter((c) => {
      const added = c.article.entrezDate;
      return added && added >= addDays(day, -LOOKBACK_DAYS) && added <= addDays(day, -1);
    });
    const pick = pickBest(inWindow.length ? inWindow : unused, day, state.settings.focus);
    if (!pick) continue;
    used.add(pick.article.pmid);
    out.push({
      date: day,
      article: pick.article,
      labels: pick.labels,
      summary: extractiveSummary(pick.article),
      fetchedAt: new Date().toISOString(),
    });
  }
  return out;
}

/** Research articles with an abstract, labeled. Drops case reports, errata, statements and the like. */
export function toCandidates(articles: Article[]): Candidate[] {
  return articles
    .filter((a) => a.title && a.abstract.length && !NON_RESEARCH_TITLE.test(a.title))
    .map((article) => ({ article, labels: classify(article) }));
}

/** Fetches candidates from PubMed and builds entries for every day that needs one. */
export async function buildMissingEntries(state: AppState, today: string): Promise<DailyEntry[]> {
  const days = missingDays(state, today);
  if (!days.length) return [];

  // Widen the window if a quiet week (or a long absence) leaves too few candidates.
  for (const extra of [0, 14, 45]) {
    const ids = await searchIds(addDays(days[0], -(LOOKBACK_DAYS + extra)), addDays(today, -1), 400);
    const used = new Set(Object.values(state.entries).map((e) => e.article.pmid));
    const fresh = ids.filter((id) => !used.has(id));
    if (fresh.length < days.length) continue;
    const articles = await fetchArticles(fresh.slice(0, Math.max(120, days.length * 12)));
    const pool = toCandidates(articles);
    const entries = assignDays(days, pool, state);
    if (entries.length === days.length || extra === 45) return entries;
  }
  return [];
}
