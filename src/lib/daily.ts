import type { AppState, Article, DailyEntry, HistoricalCadence, Labels } from "./types";
import { NON_RESEARCH_TITLE } from "./taxonomy";
import { addDays, dateRange, dayOfWeek, daysBetween } from "./dates";
import { fetchArticles, searchIds } from "./pubmed";
import { classify } from "./labels";
import { extractiveSummary } from "./summarize";
import { pickBest, type Candidate } from "./select";
import { LANDMARKS, type Landmark } from "./landmarks";

/** How far back to look for articles for a given day (by PubMed entry date). */
export const LOOKBACK_DAYS = 7;
/** Missed days older than this are not back-filled. */
export const MAX_BACKFILL_DAYS = 30;

/** Days from startDate to today (capped) that have no article yet, oldest first. */
export function missingDays(state: AppState, today: string): string[] {
  const from = [state.startDate, addDays(today, -(MAX_BACKFILL_DAYS - 1))].sort().pop()!;
  return dateRange(from, today).filter((d) => !state.entries[d]);
}

/** Whether this date features a landmark trial under the given cadence. */
export function isHistoricalDay(date: string, cadence: HistoricalCadence): boolean {
  const dow = dayOfWeek(date); // 0 = Sunday
  switch (cadence) {
    case "weekly":
      return dow === 0;
    case "twice":
      return dow === 0 || dow === 3;
    case "alternate":
      return daysBetween("2000-01-02", date) % 2 === 0;
    default:
      return false;
  }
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
      kind: "recent",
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

/** Landmarks not shown yet, in curated order, with the user's focus subspecialties first. */
export function nextLandmarks(state: AppState, landmarks: Landmark[] = LANDMARKS): Landmark[] {
  const used = new Set<string>();
  for (const e of Object.values(state.entries)) {
    used.add(e.article.pmid);
    if (e.landmarkId) used.add(e.landmarkId);
  }
  const unused = landmarks.filter((l) => !used.has(l.id) && !used.has(l.pmid));
  const focus = state.settings.focus;
  if (!focus.length) return unused;
  const inFocus = (l: Landmark) => l.subspecialties.some((s) => focus.includes(s));
  return [...unused.filter(inFocus), ...unused.filter((l) => !inFocus(l))];
}

/** Automatic labels, with the curated subspecialties, design and sample size taking precedence. */
export function landmarkLabels(article: Article, l: Landmark): Labels {
  const auto = classify(article);
  return {
    ...auto,
    subspecialties: l.subspecialties,
    design: l.design ?? "Randomized Controlled Trial",
    evidenceLevel: 2,
    sampleSize: l.n,
  };
}

/** Gives each historical day the next landmark whose PubMed record was fetched. */
export function assignHistorical(days: string[], queue: Landmark[], articles: Map<string, Article>): DailyEntry[] {
  const out: DailyEntry[] = [];
  let i = 0;
  for (const day of days) {
    while (i < queue.length && !articles.get(queue[i].pmid)?.title) i++;
    const landmark = queue[i++];
    if (!landmark) break;
    const article = articles.get(landmark.pmid)!;
    out.push({
      date: day,
      kind: "historical",
      landmarkId: landmark.id,
      article,
      labels: landmarkLabels(article, landmark),
      summary: extractiveSummary(article),
      fetchedAt: new Date().toISOString(),
    });
  }
  return out;
}

async function buildHistoricalEntries(state: AppState, days: string[]): Promise<DailyEntry[]> {
  // A few spares in case a record can't be fetched.
  const queue = nextLandmarks(state).slice(0, days.length + 3);
  if (!queue.length) return [];
  const articles = await fetchArticles(queue.map((l) => l.pmid));
  return assignHistorical(days, queue, new Map(articles.map((a) => [a.pmid, a])));
}

async function buildRecentEntries(state: AppState, days: string[], today: string): Promise<DailyEntry[]> {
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

/**
 * Builds entries for every day that needs one: landmark trials on historical days
 * (falling back to a recent paper once every landmark has been shown), recent PubMed
 * papers on the rest.
 */
export async function buildMissingEntries(state: AppState, today: string): Promise<DailyEntry[]> {
  const days = missingDays(state, today);
  if (!days.length) return [];

  const historicalDays = days.filter((d) => isHistoricalDay(d, state.settings.historicalCadence));
  const historical = historicalDays.length ? await buildHistoricalEntries(state, historicalDays) : [];

  const covered = new Set(historical.map((e) => e.date));
  const recentDays = days.filter((d) => !covered.has(d));
  const recent = recentDays.length ? await buildRecentEntries(state, recentDays, today) : [];

  return [...historical, ...recent].sort((a, b) => a.date.localeCompare(b.date));
}
