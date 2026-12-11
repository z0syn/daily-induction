import { useEffect, useRef, useState } from "react";
import type { DailyEntry, Summary } from "../lib/types";
import type { DayStatus } from "../lib/streak";
import { formatLong } from "../lib/dates";
import { links } from "../lib/pubmed";
import { getState, markRead, updateEntry, useAppState } from "../lib/store";
import { LANDMARKS_BY_ID, VERDICT_TEXT, type Landmark } from "../lib/landmarks";
import { practiceNotes } from "../lib/practice";
import { KindBadge, LabelRow } from "./Chips";
import { Check, ChevronLeft, ChevronRight, External, Sparkle, Star } from "./Icons";

const STATUS_TEXT: Record<DayStatus, string> = {
  read: "Read on the day",
  late: "Read late",
  frozen: "Missed · covered by a freeze",
  missed: "Not read",
  pending: "Not read yet",
};

function authorLine(authors: string[]): string {
  if (!authors.length) return "";
  if (authors.length <= 3) return authors.join(", ");
  return `${authors.slice(0, 3).join(", ")}, et al.`;
}

function SummaryBody({ summary }: { summary: Summary }) {
  return (
    <>
      <p className="tldr">{summary.tldr}</p>
      <dl className="summary-list">
        {summary.question && (
          <>
            <dt>Question</dt>
            <dd>{summary.question}</dd>
          </>
        )}
        {summary.design && (
          <>
            <dt>Design</dt>
            <dd>{summary.design}</dd>
          </>
        )}
        {summary.findings.length > 0 && (
          <>
            <dt>Key findings</dt>
            <dd>
              <ul>
                {summary.findings.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </dd>
          </>
        )}
        <dt>Bottom line</dt>
        <dd>{summary.bottomLine}</dd>
        {summary.whyItMatters && (
          <>
            <dt>Why it matters</dt>
            <dd>{summary.whyItMatters}</dd>
          </>
        )}
        {summary.limitations && summary.limitations.length > 0 && (
          <>
            <dt>Limitations</dt>
            <dd>
              <ul>
                {summary.limitations.map((l, i) => (
                  <li key={i}>{l}</li>
                ))}
              </ul>
            </dd>
          </>
        )}
      </dl>
    </>
  );
}

function PracticeImplications({ entry, summary, landmark }: { entry: DailyEntry; summary: Summary; landmark?: Landmark }) {
  let body: React.ReactNode;
  let note: string;
  if (landmark) {
    body = (
      <ul className="bullets">
        {landmark.implications.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    );
    note = "Written for this app from later trials and current guidelines (as of 2026). Check your local protocols before applying it.";
  } else if (summary.source === "claude" && summary.practiceImplications?.length) {
    body = (
      <ul className="bullets">
        {summary.practiceImplications.map((t, i) => (
          <li key={i}>{t}</li>
        ))}
      </ul>
    );
    note = "From Claude, based on the abstract only. It can be wrong; check the paper before acting on it.";
  } else {
    const notes = practiceNotes(entry.article, entry.labels);
    body = (
      <dl className="summary-list">
        {notes.authorsSuggest && (
          <>
            <dt>Authors suggest</dt>
            <dd>“{notes.authorsSuggest}”</dd>
          </>
        )}
        <dt>Weight of evidence</dt>
        <dd>{notes.weight}</dd>
      </dl>
    );
    note = `${notes.authorsSuggest ? "The authors' sentence is quoted from the abstract. " : ""}The weight note is a general rule for this kind of study, not an appraisal of this paper.`;
  }
  return (
    <section className="card practice" aria-labelledby="practice-heading">
      <div className="summary-head">
        <h2 id="practice-heading">Practice implications</h2>
      </div>
      {body}
      <p className="fineprint">{note}</p>
    </section>
  );
}

function TestOfTime({ landmark }: { landmark: Landmark }) {
  const slug = landmark.verdict.toLowerCase().replace(/\s+/g, "-");
  return (
    <section className="card test-of-time" aria-labelledby="tot-heading">
      <div className="summary-head">
        <h2 id="tot-heading">Test of time</h2>
        <span className={`verdict verdict-${slug}`}>{landmark.verdict}</span>
      </div>
      <p className="verdict-text">{VERDICT_TEXT[landmark.verdict]}</p>
      <p>{landmark.testOfTime}</p>
      {landmark.later.length > 0 && (
        <>
          <h3 className="subhead">Related research</h3>
          <ul className="later-list">
            {[...landmark.later].sort((x, y) => x.year - y.year).map((l) => (
              <li key={l.pmid}>
                <a href={`https://pubmed.ncbi.nlm.nih.gov/${l.pmid}/`} target="_blank" rel="noreferrer">
                  <strong>{l.name}</strong> ({l.year}) <External width={13} height={13} />
                </a>
                <span>{l.finding}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="fineprint">A summary of later evidence as of 2026, written for this app. Guidelines change; check current recommendations.</p>
    </section>
  );
}

export function ArticleView({
  entry,
  isToday,
  status,
  prevDate,
  nextDate,
  onRead,
}: {
  entry: DailyEntry;
  isToday: boolean;
  status: DayStatus;
  prevDate?: string;
  nextDate?: string;
  onRead?: () => void;
}) {
  const { settings } = useAppState();
  const a = entry.article;
  const kind = entry.kind ?? "recent";
  const landmark = entry.landmarkId ? LANDMARKS_BY_ID[entry.landmarkId] : undefined;
  const canUseClaude = settings.useClaude && settings.anthropicApiKey.trim().length > 0;
  const [view, setView] = useState<"ai" | "extractive">(entry.aiSummary ? "ai" : "extractive");
  const [aiState, setAiState] = useState<{ loading: boolean; error?: string }>({ loading: false });
  const [note, setNote] = useState(entry.note ?? "");
  const autoTried = useRef<string | null>(null);

  useEffect(() => {
    setView(entry.aiSummary ? "ai" : "extractive");
    setNote(entry.note ?? "");
    setAiState({ loading: false });
  }, [entry.date]); // eslint-disable-line react-hooks/exhaustive-deps

  async function generateAi() {
    setAiState({ loading: true });
    try {
      const { claudeSummary } = await import("../lib/claude");
      const context = landmark ? { name: landmark.name, year: landmark.year } : undefined;
      const summary = await claudeSummary(getState().settings.anthropicApiKey.trim(), a, entry.labels, context);
      updateEntry(entry.date, { aiSummary: summary });
      setView("ai");
      setAiState({ loading: false });
    } catch (err) {
      setAiState({ loading: false, error: err instanceof Error ? err.message : String(err) });
    }
  }

  // Today's article gets its AI summary automatically (once) when Claude is enabled.
  useEffect(() => {
    if (isToday && canUseClaude && !entry.aiSummary && autoTried.current !== entry.date) {
      autoTried.current = entry.date;
      void generateAi();
    }
  }, [isToday, canUseClaude, entry.date, entry.aiSummary]); // eslint-disable-line react-hooks/exhaustive-deps

  const summary = view === "ai" && entry.aiSummary ? entry.aiSummary : entry.summary;
  const isRead = !!entry.readAt;
  const pmc = links.pmc(a);
  const doi = links.doi(a);

  function toggleRead() {
    markRead(entry.date, !isRead);
    if (!isRead) onRead?.();
  }

  return (
    <article className="article">
      <div className="article-top">
        <div className="eyebrow">
          <KindBadge kind={kind} />
          <span>{isToday ? "Today's article" : formatLong(entry.date)}</span>
          {!isToday && <span className={`status-pill status-${status}`}>{STATUS_TEXT[status]}</span>}
        </div>
        {(prevDate || nextDate) && (
          <nav className="day-nav" aria-label="Other days">
            <a className={`icon-btn${prevDate ? "" : " is-disabled"}`} href={prevDate ? `#/day/${prevDate}` : undefined} aria-label="Previous day">
              <ChevronLeft />
            </a>
            <a className={`icon-btn${nextDate ? "" : " is-disabled"}`} href={nextDate ? `#/day/${nextDate}` : undefined} aria-label="Next day">
              <ChevronRight />
            </a>
          </nav>
        )}
      </div>

      <LabelRow labels={entry.labels} />

      {landmark && (
        <p className="kicker">
          {landmark.name} · {landmark.year}
        </p>
      )}
      <h1 className="article-title">{a.title}</h1>
      <p className="article-meta">
        <span className="journal">{a.journalFull || a.journal}</span>
        {a.pubDate && <span> · {formatLong(a.pubDate).replace(/^\w+, /, "")}</span>}
        {a.authors.length > 0 && <span className="authors"> · {authorLine(a.authors)}</span>}
      </p>

      <div className="link-row">
        <a className="link-btn" href={links.pubmed(a)} target="_blank" rel="noreferrer">
          PubMed <External />
        </a>
        {doi && (
          <a className="link-btn" href={doi} target="_blank" rel="noreferrer">
            Publisher <External />
          </a>
        )}
        {pmc && (
          <a className="link-btn link-free" href={pmc} target="_blank" rel="noreferrer">
            Free full text <External />
          </a>
        )}
      </div>

      {landmark && (
        <p className="landmark-why">
          <strong>Why it's a landmark:</strong> {landmark.why}
        </p>
      )}

      <section className="card summary" aria-labelledby="summary-heading">
        <div className="summary-head">
          <h2 id="summary-heading">Summary</h2>
          {entry.aiSummary ? (
            <div className="segmented" role="tablist" aria-label="Summary type">
              <button role="tab" aria-selected={view === "extractive"} onClick={() => setView("extractive")}>
                Key points
              </button>
              <button role="tab" aria-selected={view === "ai"} onClick={() => setView("ai")}>
                <Sparkle width={14} height={14} /> AI summary
              </button>
            </div>
          ) : canUseClaude ? (
            <button className="btn btn-ghost btn-sm" onClick={generateAi} disabled={aiState.loading}>
              <Sparkle width={14} height={14} /> {aiState.loading ? "Summarizing…" : "AI summary"}
            </button>
          ) : null}
        </div>
        {aiState.loading && view !== "ai" && <p className="ai-note">Claude is summarizing this abstract…</p>}
        {aiState.error && <p className="error-text">{aiState.error}</p>}
        <SummaryBody summary={summary} />
        <p className="fineprint">
          {summary.source === "claude"
            ? `AI summary by Claude (${summary.model ?? "Claude"}) from the abstract only. It can be wrong; check the paper before acting on it.`
            : "Key points are sentences taken directly from the published abstract."}
        </p>
      </section>

      <PracticeImplications entry={entry} summary={summary} landmark={landmark} />

      {landmark && <TestOfTime landmark={landmark} />}

      <details className="card abstract">
        <summary>Full abstract</summary>
        {a.abstract.map((s, i) => (
          <p key={i}>
            {s.label && <strong>{s.label.charAt(0) + s.label.slice(1).toLowerCase()}: </strong>}
            {s.text}
          </p>
        ))}
        {a.keywords.length > 0 && <p className="muted small">Keywords: {a.keywords.join(", ")}</p>}
        <p className="muted small">PMID {a.pmid}{a.doi ? ` · DOI ${a.doi}` : ""}</p>
      </details>

      <div className="actions">
        <button className={`btn ${isRead ? "btn-done" : "btn-primary"}`} onClick={toggleRead} aria-pressed={isRead}>
          <Check />
          {isRead ? (entry.readOn === entry.date ? "Read" : "Read late") : isToday ? "Mark as read" : "Mark as read (late)"}
        </button>
        <button
          className={`btn btn-ghost${entry.favorite ? " is-starred" : ""}`}
          onClick={() => updateEntry(entry.date, { favorite: !entry.favorite })}
          aria-pressed={!!entry.favorite}
        >
          <Star filled={entry.favorite} /> {entry.favorite ? "Saved" : "Save"}
        </button>
      </div>

      <label className="note">
        <span>Your takeaway</span>
        <textarea
          value={note}
          placeholder="One line you want to remember from this paper…"
          rows={2}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => note !== (entry.note ?? "") && updateEntry(entry.date, { note: note || undefined })}
        />
      </label>
    </article>
  );
}
