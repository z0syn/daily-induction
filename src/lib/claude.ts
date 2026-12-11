import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import type { Article, Labels, Summary } from "./types";
import { CLAUDE_MODEL } from "./config";

// Optional AI summary. Runs only when the user has added their own Anthropic API key
// in Settings; the key stays in this browser and is sent only to api.anthropic.com.
// Loaded on demand (dynamic import) so the SDK isn't in the main bundle.

const AiSummary = z.object({
  tldr: z.string().describe("One sentence, at most 35 words: the main finding and what it means for practice."),
  clinical_question: z.string().describe("The question the study asks, in PICO terms where possible."),
  design: z.string().describe("Study design, setting and population, including sample size if reported."),
  key_findings: z.array(z.string()).describe("2-4 bullet points with the main results, keeping the reported numbers."),
  bottom_line: z.string().describe("What the authors conclude, in 1-2 sentences."),
  why_it_matters: z.string().describe("1-2 sentences on how this could affect anesthesia or ICU practice."),
  limitations: z.array(z.string()).describe("1-3 limitations evident from the abstract (design, size, generalizability)."),
  practice_implications: z
    .array(z.string())
    .describe(
      "1-3 bullets on what a clinician could reasonably do differently because of this study alone, scaled to the strength of its design. Say plainly when it should not change practice yet.",
    ),
});

const SYSTEM = `You summarize new anesthesiology and critical care research for busy clinicians (attendings, fellows, residents, CRNAs).
Work only from the title and abstract you are given. Do not add numbers, outcomes or claims that are not in the abstract; when something is not reported, say "not reported in the abstract".
Be precise and plain: keep effect sizes, confidence intervals and p-values exactly as written, use standard clinical abbreviations, and do not overstate observational findings as causal.`;

/** For historical days: the trial's common name and year, so the summary is framed as what it reported then. */
export interface LandmarkContext {
  name: string;
  year: number;
}

function prompt(a: Article, labels: Labels, landmark?: LandmarkContext): string {
  const abstract = a.abstract.map((s) => (s.label ? `${s.label}: ${s.text}` : s.text)).join("\n");
  return [
    ...(landmark
      ? [
          `Context: this is ${landmark.name}, a landmark trial from ${landmark.year}. Summarize what it reported at the time; later evidence is covered separately in the app.`,
          "",
        ]
      : []),
    `Title: ${a.title}`,
    `Journal: ${a.journalFull || a.journal} (${a.pubDate})`,
    `Detected design: ${labels.design}`,
    "",
    "Abstract:",
    abstract,
  ].join("\n");
}

export class ClaudeSummaryError extends Error {}

export async function claudeSummary(apiKey: string, a: Article, labels: Labels, landmark?: LandmarkContext): Promise<Summary> {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  try {
    const response = await client.beta.messages.parse({
      model: CLAUDE_MODEL,
      max_tokens: 16000,
      // If the model declines for policy reasons, the API retries on its default fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM,
      messages: [{ role: "user", content: prompt(a, labels, landmark) }],
      output_config: { effort: "medium", format: betaZodOutputFormat(AiSummary) },
    });
    if (response.stop_reason === "refusal") throw new ClaudeSummaryError("Claude declined to summarize this abstract.");
    if (response.stop_reason === "max_tokens") throw new ClaudeSummaryError("The summary was cut off. Try again.");
    const out = response.parsed_output;
    if (!out) throw new ClaudeSummaryError("Claude returned an unreadable summary. Try again.");
    return {
      source: "claude",
      tldr: out.tldr,
      question: out.clinical_question,
      design: out.design,
      findings: out.key_findings,
      bottomLine: out.bottom_line,
      whyItMatters: out.why_it_matters,
      limitations: out.limitations,
      practiceImplications: out.practice_implications,
      model: response.model,
      createdAt: new Date().toISOString(),
    };
  } catch (err) {
    if (err instanceof ClaudeSummaryError) throw err;
    if (err instanceof Anthropic.AuthenticationError) throw new ClaudeSummaryError("Your Anthropic API key was rejected. Check it in Settings.");
    if (err instanceof Anthropic.PermissionDeniedError) throw new ClaudeSummaryError("This API key does not have access to the model.");
    if (err instanceof Anthropic.RateLimitError) throw new ClaudeSummaryError("Rate limited by the Anthropic API. Try again in a minute.");
    if (err instanceof Anthropic.APIConnectionError) throw new ClaudeSummaryError("Could not reach the Anthropic API. Check your connection.");
    if (err instanceof Anthropic.APIError) throw new ClaudeSummaryError(`Anthropic API error: ${err.message}`);
    throw err;
  }
}
