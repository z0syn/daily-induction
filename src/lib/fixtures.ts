import type { AbstractSection, Article } from "./types";

// Synthetic test articles (invented text, not real abstracts).

export function article(partial: Partial<Article> & { abstract?: AbstractSection[] }): Article {
  return {
    pmid: "1",
    title: "Untitled",
    journal: "Anesth Analg",
    journalFull: "Anesthesia and analgesia",
    authors: ["Doe J"],
    pubDate: "2026-12-01",
    entrezDate: "2026-12-01",
    abstract: [],
    keywords: [],
    publicationTypes: ["Journal Article"],
    meshTerms: [],
    ...partial,
  };
}

export const structuredRct = article({
  pmid: "100",
  title: "Dexmedetomidine versus placebo for delirium after cardiac surgery: a randomized controlled trial",
  journal: "J Cardiothorac Vasc Anesth",
  abstract: [
    {
      label: "BACKGROUND",
      category: "BACKGROUND",
      text: "Delirium is common after cardiac surgery. A previous meta-analysis suggested benefit from sedation strategies.",
    },
    {
      label: "OBJECTIVE",
      category: "OBJECTIVE",
      text: "To determine whether intraoperative dexmedetomidine reduces postoperative delirium in older adults having cardiac surgery.",
    },
    {
      label: "METHODS",
      category: "METHODS",
      text: "In this multicenter, double-blind trial, 1,204 patients aged 65 years or older undergoing cardiac surgery with cardiopulmonary bypass were randomized 1:1 to dexmedetomidine or saline placebo. The primary outcome was delirium within 5 days.",
    },
    {
      label: "RESULTS",
      category: "RESULTS",
      text: "A total of 1,204 patients were analyzed. Delirium occurred in 12.1% of the dexmedetomidine group and 14.0% of the placebo group (relative risk 0.86; 95% CI, 0.66 to 1.12; P = 0.27). Bradycardia was more frequent with dexmedetomidine. Length of stay was similar between groups.",
    },
    {
      label: "CONCLUSIONS",
      category: "CONCLUSIONS",
      text: "In older adults undergoing cardiac surgery, intraoperative dexmedetomidine did not significantly reduce postoperative delirium. Routine use for delirium prevention is not supported.",
    },
  ],
});

export const unstructuredCohort = article({
  pmid: "200",
  title: "Early vasopressin and mortality in septic shock",
  journal: "Crit Care Med",
  abstract: [
    {
      label: null,
      category: null,
      text:
        "Vasopressin is used as a second vasopressor in septic shock. We aimed to evaluate whether early vasopressin initiation was associated with mortality. " +
        "We performed a retrospective cohort study of 3,512 adults with septic shock in 14 ICUs using a propensity-matched design. " +
        "Early vasopressin was associated with lower 28-day mortality (adjusted HR 0.84; 95% CI 0.75-0.95). " +
        "Rates of digital ischemia did not differ. " +
        "In conclusion, early vasopressin was associated with improved survival in septic shock. Randomized trials are needed.",
    },
  ],
});

export const pediatricAirway = article({
  pmid: "300",
  title: "Videolaryngoscopy versus direct laryngoscopy for tracheal intubation in infants",
  journal: "Paediatr Anaesth",
  abstract: [
    {
      label: null,
      category: null,
      text: "We conducted a prospective observational study of 410 infants undergoing tracheal intubation. First-attempt success was 92% with videolaryngoscopy and 81% with direct laryngoscopy (p < 0.001). Videolaryngoscopy improves first-attempt intubation success in infants.",
    },
  ],
});

export const ratStudy = article({
  pmid: "400",
  title: "Sevoflurane preconditioning and neuroinflammation",
  journal: "Br J Anaesth",
  abstract: [
    {
      label: null,
      category: null,
      text: "Adult male rats were randomly assigned to sevoflurane or control. Sevoflurane reduced hippocampal cytokine expression by 40%. These findings suggest a neuroprotective effect.",
    },
  ],
});
