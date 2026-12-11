import type { AbstractSection, Article } from "./types";
import { ANESTHESIA_JOURNALS, CRITICAL_CARE_JOURNALS, TOPIC_FILTERED_JOURNALS, TOPIC_FILTER_TERMS } from "./taxonomy";
import { toPubMedDate } from "./dates";

// NCBI E-utilities: free, no key, CORS-enabled. Without an API key NCBI allows
// 3 requests/second, so requests are spaced out below.
const EUTILS = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";
const TOOL = "daily-induction";
const MIN_GAP_MS = 380;

const EXCLUDED_TYPES = [
  "editorial", "letter", "comment", "news", "published erratum", "case reports", "retraction of publication",
  "retracted publication", "expression of concern",
];

export function buildQuery(): string {
  const ta = (j: string) => `"${j}"[ta]`;
  const specialty = [...ANESTHESIA_JOURNALS, ...CRITICAL_CARE_JOURNALS].map(ta).join(" OR ");
  const general = TOPIC_FILTERED_JOURNALS.map(ta).join(" OR ");
  const topic = TOPIC_FILTER_TERMS.map((t) => `"${t}"[tiab]`).join(" OR ");
  const excluded = EXCLUDED_TYPES.map((t) => `"${t}"[pt]`).join(" OR ");
  return `((${specialty}) OR ((${general}) AND (${topic}))) AND hasabstract AND english[la] NOT (${excluded})`;
}

let lastRequest = 0;
async function throttledFetch(url: string, init?: RequestInit): Promise<Response> {
  const wait = lastRequest + MIN_GAP_MS - Date.now();
  lastRequest = Math.max(Date.now(), lastRequest + MIN_GAP_MS);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, init);
    if (res.status === 429 && attempt < 3) {
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`PubMed request failed (${res.status})`);
    return res;
  }
}

/** PMIDs added to PubMed (entrez date) between two YYYY-MM-DD dates, inclusive. */
export async function searchIds(minDate: string, maxDate: string, retmax = 300): Promise<string[]> {
  const params = new URLSearchParams({
    db: "pubmed",
    term: buildQuery(),
    retmode: "json",
    retmax: String(retmax),
    datetype: "edat",
    mindate: toPubMedDate(minDate),
    maxdate: toPubMedDate(maxDate),
    tool: TOOL,
  });
  const res = await throttledFetch(`${EUTILS}/esearch.fcgi`, {
    method: "POST",
    body: params,
  });
  const json = await res.json();
  return (json?.esearchresult?.idlist ?? []) as string[];
}

/** Full records (with abstracts) for the given PMIDs. */
export async function fetchArticles(ids: string[]): Promise<Article[]> {
  const out: Article[] = [];
  for (let i = 0; i < ids.length; i += 100) {
    const chunk = ids.slice(i, i + 100);
    const params = new URLSearchParams({ db: "pubmed", retmode: "xml", id: chunk.join(","), tool: TOOL });
    const res = await throttledFetch(`${EUTILS}/efetch.fcgi`, { method: "POST", body: params });
    out.push(...parseArticles(await res.text()));
  }
  return out;
}

const MONTHS: Record<string, string> = {
  jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06",
  jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12",
};

function dateFrom(el: Element | null | undefined): string | undefined {
  if (!el) return undefined;
  const year = el.querySelector("Year")?.textContent?.trim();
  if (!year) {
    const medline = el.querySelector("MedlineDate")?.textContent?.match(/\d{4}/)?.[0];
    return medline ? `${medline}-01-01` : undefined;
  }
  const rawMonth = el.querySelector("Month")?.textContent?.trim() ?? "1";
  const month = MONTHS[rawMonth.slice(0, 3).toLowerCase()] ?? rawMonth.padStart(2, "0");
  const day = (el.querySelector("Day")?.textContent?.trim() ?? "1").padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const text = (el: Element | null | undefined) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();

export function parseArticles(xml: string): Article[] {
  const doc = new DOMParser().parseFromString(xml, "text/xml");
  return Array.from(doc.querySelectorAll("PubmedArticle")).map(parseArticle).filter((a): a is Article => !!a);
}

/**
 * NLM's section category, or one inferred from the printed label. Brand-new records
 * often arrive with every section marked UNASSIGNED (e.g. JAMA's "CONCLUSIONS AND RELEVANCE").
 */
export function sectionCategory(nlm: string | null, label: string | null): string | null {
  if (nlm && nlm !== "UNASSIGNED") return nlm;
  if (!label) return nlm;
  const l = label.toLowerCase();
  if (/conclu|interpretation|relevance|implication/.test(l)) return "CONCLUSIONS";
  if (/result|finding/.test(l)) return "RESULTS";
  if (/method|design|setting|participant|patients|intervention|measure|outcome|procedure|material/.test(l)) return "METHODS";
  if (/objective|aim|purpose|question/.test(l)) return "OBJECTIVE";
  if (/background|introduction|importance|context|rationale/.test(l)) return "BACKGROUND";
  return nlm;
}

function parseArticle(node: Element): Article | null {
  const citation = node.querySelector("MedlineCitation");
  const article = citation?.querySelector("Article");
  const pmid = text(citation?.querySelector(":scope > PMID"));
  if (!article || !pmid) return null;

  const abstract: AbstractSection[] = Array.from(article.querySelectorAll("Abstract > AbstractText"))
    .map((el) => ({
      label: el.getAttribute("Label"),
      category: sectionCategory(el.getAttribute("NlmCategory"), el.getAttribute("Label")),
      text: text(el),
    }))
    .filter((s) => s.text);

  const authors = Array.from(article.querySelectorAll("AuthorList > Author")).map((au) => {
    const collective = text(au.querySelector("CollectiveName"));
    if (collective) return collective;
    return [text(au.querySelector("LastName")), text(au.querySelector("Initials"))].filter(Boolean).join(" ");
  });

  const ids = node.querySelectorAll("PubmedData > ArticleIdList > ArticleId");
  const idOf = (type: string) => Array.from(ids).find((el) => el.getAttribute("IdType") === type)?.textContent?.trim();

  const entrez = Array.from(node.querySelectorAll("PubmedData > History > PubMedPubDate")).find(
    (el) => el.getAttribute("PubStatus") === "entrez",
  );

  return {
    pmid,
    title: text(article.querySelector("ArticleTitle")).replace(/\.$/, ""),
    journal: text(citation?.querySelector("MedlineJournalInfo > MedlineTA")) || text(article.querySelector("Journal > ISOAbbreviation")),
    journalFull: text(article.querySelector("Journal > Title")),
    authors: authors.filter(Boolean),
    pubDate:
      dateFrom(article.querySelector("ArticleDate")) ??
      dateFrom(article.querySelector("Journal > JournalIssue > PubDate")) ??
      dateFrom(entrez) ??
      "",
    entrezDate: dateFrom(entrez),
    doi: idOf("doi") ?? (article.querySelector('ELocationID[EIdType="doi"]')?.textContent?.trim() || undefined),
    pmcid: idOf("pmc"),
    abstract,
    keywords: Array.from(citation!.querySelectorAll("KeywordList > Keyword")).map(text).filter(Boolean),
    publicationTypes: Array.from(article.querySelectorAll("PublicationTypeList > PublicationType")).map(text),
    meshTerms: Array.from(citation!.querySelectorAll("MeshHeadingList > MeshHeading > DescriptorName")).map(text),
  };
}

export const links = {
  pubmed: (a: Article) => `https://pubmed.ncbi.nlm.nih.gov/${a.pmid}/`,
  doi: (a: Article) => (a.doi ? `https://doi.org/${a.doi}` : undefined),
  pmc: (a: Article) => (a.pmcid ? `https://pmc.ncbi.nlm.nih.gov/articles/${a.pmcid}/` : undefined),
};
