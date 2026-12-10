import type { Article, Summary } from "./types";
import { clamp, contentSections, splitSentences } from "./text";

// Extractive summary: picks the question, design, strongest result sentences and the
// conclusion straight from the abstract. Works offline with no API key; every word
// shown comes from the authors' own abstract.

const AIM = /\b(aims?|objectives?|purpose|we (sought|investigated|evaluated|examined|assessed|hypothesi[sz]ed|compared|tested|aimed|summari[sz]ed|explored|described|quantified|characteri[sz]ed)|this (study|review|trial|analysis) (was|is|aimed)|to (determine|evaluate|assess|investigate|compare|examine|describe|quantify|explore|summari[sz]e))\b/i;
const CONCLUSION = /\b(in conclusion|we conclude|conclusions?:?|these (findings|results|data) (suggest|indicate|show|support|demonstrate)|our (findings|results|data) (suggest|indicate|show|support)|in summary)\b/i;

export function scoreFinding(s: string): number {
  let score = 0;
  if (/\d+(\.\d+)?\s?%/.test(s)) score += 2;
  if (/\b(CI|confidence interval)\b/.test(s)) score += 2;
  if (/\b[pP]\s?[<=>≤]/.test(s)) score += 2;
  if (/\b(a?OR|a?HR|a?RR|RD|MD|SMD|AUC|AUROC|odds ratio|hazard ratio|risk ratio|relative risk|mean difference|risk difference)\b/.test(s)) score += 2;
  if (/\b(significant(ly)?|reduc\w*|increas\w*|decreas\w*|improv\w*|associated|lower|higher|did not (differ|reduce|improve)|no (significant )?difference|similar)\b/i.test(s)) score += 2;
  if (/\d/.test(s)) score += 1;
  if (s.length > 420) score -= 1;
  return score;
}

function topFindings(sentences: string[], n = 3): string[] {
  return sentences
    .map((s, i) => ({ s, i, score: scoreFinding(s) - i * 0.15 }))
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .sort((a, b) => a.i - b.i)
    .map((x) => clamp(x.s, 420));
}

function section(a: Article, ...cats: string[]): string {
  return contentSections(a.abstract)
    .filter((s) => s.category && cats.includes(s.category))
    .map((s) => s.text)
    .join(" ");
}

export function extractiveSummary(a: Article, now = new Date()): Summary {
  const structured = contentSections(a.abstract).some((s) => s.category === "RESULTS" || s.category === "CONCLUSIONS");
  let question: string | undefined;
  let design: string | undefined;
  let findings: string[];
  let bottomLine: string;

  if (structured) {
    const objective = splitSentences(section(a, "OBJECTIVE"));
    const background = splitSentences(section(a, "BACKGROUND"));
    question =
      objective.slice(0, 2).join(" ") ||
      background.find((s) => AIM.test(s)) ||
      background[background.length - 1];
    design = splitSentences(section(a, "METHODS")).slice(0, 2).join(" ") || undefined;
    const results = splitSentences(section(a, "RESULTS"));
    findings = topFindings(results);
    if (!findings.length) findings = results.slice(0, 2);
    const conclusions = splitSentences(section(a, "CONCLUSIONS"));
    bottomLine = conclusions.slice(0, 2).join(" ") || results[results.length - 1] || "";
  } else {
    const sentences = splitSentences(contentSections(a.abstract).map((s) => s.text).join(" "));
    const aimIdx = sentences.findIndex((s) => AIM.test(s));
    let conIdx = -1;
    for (let i = sentences.length - 1; i > Math.max(aimIdx, 0); i--) {
      if (CONCLUSION.test(sentences[i])) {
        conIdx = i;
        break;
      }
    }
    if (conIdx === -1) conIdx = Math.max(sentences.length - 1, 0);
    question = sentences[aimIdx >= 0 ? aimIdx : 0];
    const middle = sentences.slice((aimIdx >= 0 ? aimIdx : 0) + 1, conIdx);
    findings = topFindings(middle);
    bottomLine = sentences.slice(conIdx, conIdx + 2).join(" ");
  }

  bottomLine = bottomLine.replace(/^(in conclusion|conclusions?)[,:]?\s*/i, "");
  bottomLine = bottomLine.charAt(0).toUpperCase() + bottomLine.slice(1);
  const tldr = clamp(splitSentences(bottomLine)[0] ?? a.title, 260);

  return {
    source: "extractive",
    tldr,
    question: question ? clamp(question, 480) : undefined,
    design: design ? clamp(design, 420) : undefined,
    findings,
    bottomLine: clamp(bottomLine, 600),
    createdAt: now.toISOString(),
  };
}
