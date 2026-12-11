// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { buildQuery, links, parseArticles, sectionCategory } from "./pubmed";

const XML = `<?xml version="1.0" ?>
<PubmedArticleSet>
<PubmedArticle>
  <MedlineCitation Status="Publisher" Owner="NLM">
    <PMID Version="1">99999999</PMID>
    <Article PubModel="Print-Electronic">
      <Journal>
        <JournalIssue CitedMedium="Internet"><PubDate><Year>2026</Year><Month>Dec</Month></PubDate></JournalIssue>
        <Title>Critical care medicine</Title>
        <ISOAbbreviation>Crit Care Med</ISOAbbreviation>
      </Journal>
      <ArticleTitle>Prone positioning in <i>moderate</i> ARDS.</ArticleTitle>
      <ELocationID EIdType="doi" ValidYN="Y">10.1000/example.1</ELocationID>
      <Abstract>
        <AbstractText Label="OBJECTIVES" NlmCategory="OBJECTIVE">To test proning.</AbstractText>
        <AbstractText Label="MEASUREMENTS AND MAIN RESULTS" NlmCategory="RESULTS">Mortality was 20% vs 30%.</AbstractText>
      </Abstract>
      <AuthorList CompleteYN="Y">
        <Author ValidYN="Y"><LastName>Rivera</LastName><ForeName>Ana</ForeName><Initials>A</Initials></Author>
        <Author ValidYN="Y"><CollectiveName>PRONE Investigators</CollectiveName></Author>
      </AuthorList>
      <PublicationTypeList><PublicationType UI="D016428">Journal Article</PublicationType></PublicationTypeList>
      <ArticleDate DateType="Electronic"><Year>2026</Year><Month>12</Month><Day>02</Day></ArticleDate>
    </Article>
    <MedlineJournalInfo><MedlineTA>Crit Care Med</MedlineTA></MedlineJournalInfo>
    <KeywordList Owner="NOTNLM"><Keyword MajorTopicYN="N">ARDS</Keyword><Keyword MajorTopicYN="N">prone</Keyword></KeywordList>
  </MedlineCitation>
  <PubmedData>
    <History>
      <PubMedPubDate PubStatus="entrez"><Year>2026</Year><Month>12</Month><Day>8</Day></PubMedPubDate>
    </History>
    <ArticleIdList>
      <ArticleId IdType="pubmed">99999999</ArticleId>
      <ArticleId IdType="doi">10.1000/example.1</ArticleId>
      <ArticleId IdType="pmc">PMC1234567</ArticleId>
    </ArticleIdList>
  </PubmedData>
</PubmedArticle>
</PubmedArticleSet>`;

describe("parseArticles", () => {
  const [a] = parseArticles(XML);

  it("reads the core fields", () => {
    expect(a.pmid).toBe("99999999");
    expect(a.title).toBe("Prone positioning in moderate ARDS");
    expect(a.journal).toBe("Crit Care Med");
    expect(a.journalFull).toBe("Critical care medicine");
    expect(a.authors).toEqual(["Rivera A", "PRONE Investigators"]);
    expect(a.keywords).toEqual(["ARDS", "prone"]);
  });

  it("reads dates and identifiers", () => {
    expect(a.pubDate).toBe("2026-12-02");
    expect(a.entrezDate).toBe("2026-12-08");
    expect(a.doi).toBe("10.1000/example.1");
    expect(a.pmcid).toBe("PMC1234567");
    expect(links.pmc(a)).toBe("https://pmc.ncbi.nlm.nih.gov/articles/PMC1234567/");
  });

  it("keeps abstract sections with their categories", () => {
    expect(a.abstract.map((s) => s.category)).toEqual(["OBJECTIVE", "RESULTS"]);
    expect(a.abstract[1].text).toBe("Mortality was 20% vs 30%.");
  });
});

describe("buildQuery", () => {
  it("covers specialty journals and filters out non-research types", () => {
    const q = buildQuery();
    expect(q).toContain('"Anesthesiology"[ta]');
    expect(q).toContain('"Intensive Care Med"[ta]');
    expect(q).toContain('"N Engl J Med"[ta]');
    expect(q).toContain('NOT ("editorial"[pt]');
    expect(q).toContain("hasabstract");
  });
});

describe("sectionCategory", () => {
  it("infers a category from the label when NLM hasn't assigned one", () => {
    expect(sectionCategory("UNASSIGNED", "CONCLUSIONS AND RELEVANCE")).toBe("CONCLUSIONS");
    expect(sectionCategory("UNASSIGNED", "DESIGN, SETTING, AND PARTICIPANTS")).toBe("METHODS");
    expect(sectionCategory("UNASSIGNED", "MAIN OUTCOMES AND MEASURES")).toBe("METHODS");
    expect(sectionCategory("UNASSIGNED", "IMPORTANCE")).toBe("BACKGROUND");
    expect(sectionCategory(null, "Results")).toBe("RESULTS");
  });

  it("keeps NLM's category and leaves unknown labels alone", () => {
    expect(sectionCategory("RESULTS", "Findings")).toBe("RESULTS");
    expect(sectionCategory("UNASSIGNED", "TRIAL REGISTRATION")).toBe("UNASSIGNED");
    expect(sectionCategory(null, null)).toBeNull();
  });
});
