import { useMemo, useState } from "react";
import type { DailyEntry, EntryKind } from "../lib/types";
import type { DayStatus } from "../lib/streak";
import { formatMonth, formatShort } from "../lib/dates";
import { SUBSPECIALTY_NAMES } from "../lib/taxonomy";
import { LANDMARKS_BY_ID } from "../lib/landmarks";
import { Chip, KindBadge } from "./Chips";
import { Search, Star } from "./Icons";

type GroupBy = "date" | "subspecialty" | "design" | "topic" | "population";
type StatusFilter = "all" | "unread" | "read" | "saved";
type KindFilter = "both" | EntryKind;

const kindOf = (e: DailyEntry): EntryKind => e.kind ?? "recent";
const landmarkName = (e: DailyEntry) => (e.landmarkId ? LANDMARKS_BY_ID[e.landmarkId]?.name : undefined);

const GROUPS: { id: GroupBy; label: string }[] = [
  { id: "date", label: "Date" },
  { id: "subspecialty", label: "Subspecialty" },
  { id: "design", label: "Study design" },
  { id: "topic", label: "Topic" },
  { id: "population", label: "Population" },
];

const DESIGN_ORDER = [
  "Meta-analysis", "Systematic Review", "Guideline / Consensus", "Randomized Controlled Trial", "RCT Secondary Analysis",
  "Non-randomized Trial", "Prospective Cohort", "Diagnostic Accuracy", "Retrospective Cohort", "Case-Control",
  "Prediction Model", "Cross-sectional / Survey", "Quality Improvement", "Observational", "Qualitative",
  "Scoping Review", "Narrative Review", "Preclinical",
];

function keysFor(e: DailyEntry, by: GroupBy): string[] {
  switch (by) {
    case "date":
      return [e.date.slice(0, 7)];
    case "subspecialty":
      return e.labels.subspecialties;
    case "design":
      return [e.labels.design];
    case "topic":
      return e.labels.topics.length ? e.labels.topics : ["Other"];
    case "population":
      return e.labels.population;
  }
}

function groupTitle(key: string, by: GroupBy): string {
  return by === "date" ? formatMonth(`${key}-01`) : key;
}

function groupOrder(a: string, b: string, by: GroupBy, counts: Map<string, number>): number {
  if (by === "date") return b.localeCompare(a);
  if (by === "design") return DESIGN_ORDER.indexOf(a) - DESIGN_ORDER.indexOf(b);
  if (by === "subspecialty") return SUBSPECIALTY_NAMES.indexOf(a) - SUBSPECIALTY_NAMES.indexOf(b);
  if (a === "Other") return 1;
  if (b === "Other") return -1;
  return (counts.get(b) ?? 0) - (counts.get(a) ?? 0) || a.localeCompare(b);
}

const STATUS_LABEL: Record<DayStatus, string> = {
  read: "Read",
  late: "Read late",
  frozen: "Freeze used",
  missed: "Missed",
  pending: "Today",
};

export function Archive({ entries, statuses }: { entries: DailyEntry[]; statuses: Record<string, DayStatus> }) {
  const [query, setQuery] = useState("");
  const [groupBy, setGroupBy] = useState<GroupBy>("date");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [kind, setKind] = useState<KindFilter>("both");
  const hasHistorical = entries.some((e) => kindOf(e) === "historical");
  const [subFilter, setSubFilter] = useState<string[]>([]);

  const subCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of entries) for (const s of e.labels.subspecialties) m.set(s, (m.get(s) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [entries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (status === "unread" && e.readAt) return false;
      if (status === "read" && !e.readAt) return false;
      if (status === "saved" && !e.favorite) return false;
      if (kind !== "both" && kindOf(e) !== kind) return false;
      if (subFilter.length && !e.labels.subspecialties.some((s) => subFilter.includes(s))) return false;
      if (!q) return true;
      const hay = [
        e.article.title, e.article.journal, e.article.journalFull, e.note ?? "", e.summary.tldr, kindOf(e), landmarkName(e) ?? "",
        ...e.labels.subspecialties, e.labels.design, ...e.labels.topics, ...e.labels.drugs, ...e.labels.population,
        ...e.article.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [entries, query, status, kind, subFilter]);

  const groups = useMemo(() => {
    const m = new Map<string, DailyEntry[]>();
    for (const e of filtered) for (const k of keysFor(e, groupBy)) m.set(k, [...(m.get(k) ?? []), e]);
    const counts = new Map([...m.entries()].map(([k, v]) => [k, v.length]));
    return [...m.entries()].sort(([a], [b]) => groupOrder(a, b, groupBy, counts));
  }, [filtered, groupBy]);

  const toggleSub = (s: string) => setSubFilter((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  if (!entries.length) {
    return (
      <div className="empty card">
        <h2>No past days yet</h2>
        <p>Every day's article lands here, grouped by date, subspecialty, design or topic.</p>
      </div>
    );
  }

  return (
    <div className="archive">
      <div className="toolbar">
        <label className="search">
          <Search />
          <input
            type="search"
            placeholder="Search titles, journals, drugs, notes…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search the archive"
          />
        </label>
        <div className="segmented" role="radiogroup" aria-label="Show">
          {(["all", "unread", "read", "saved"] as StatusFilter[]).map((s) => (
            <button key={s} role="radio" aria-checked={status === s} onClick={() => setStatus(s)}>
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {hasHistorical && (
        <div className="toolbar">
          <span className="toolbar-label">Type</span>
          <div className="segmented" role="radiogroup" aria-label="Type">
            {(
              [
                ["both", "Both"],
                ["recent", "Recent"],
                ["historical", "Historical"],
              ] as [KindFilter, string][]
            ).map(([id, label]) => (
              <button key={id} role="radio" aria-checked={kind === id} onClick={() => setKind(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="toolbar">
        <span className="toolbar-label">Group by</span>
        <div className="segmented" role="radiogroup" aria-label="Group by">
          {GROUPS.map((g) => (
            <button key={g.id} role="radio" aria-checked={groupBy === g.id} onClick={() => setGroupBy(g.id)}>
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {subCounts.length > 1 && (
        <div className="filter-chips" aria-label="Filter by subspecialty">
          {subCounts.map(([s, n]) => (
            <Chip key={s} label={s} kind="subspecialty" count={n} active={subFilter.includes(s)} onClick={() => toggleSub(s)} />
          ))}
          {subFilter.length > 0 && (
            <button className="link-plain" onClick={() => setSubFilter([])}>
              Clear
            </button>
          )}
        </div>
      )}

      <p className="muted small result-count">
        {filtered.length} of {entries.length} days
      </p>

      {groups.map(([key, items]) => (
        <section key={key} className="group">
          <h2 className="group-title">
            {groupTitle(key, groupBy)} <span className="muted">{items.length}</span>
          </h2>
          <ul className="entry-list">
            {items.map((e) => {
              const st = statuses[e.date] ?? (e.readAt ? "read" : "missed");
              return (
                <li key={e.date}>
                  <a className="entry-row" href={`#/day/${e.date}`}>
                    <span className="entry-date">
                      <span className={`dot dot-${st}`} title={STATUS_LABEL[st]} />
                      {formatShort(e.date)}
                    </span>
                    <span className="entry-main">
                      <span className="entry-title">{e.article.title}</span>
                      <span className="entry-sub">
                        <KindBadge kind={kindOf(e)} />
                        {landmarkName(e) && <span className="entry-landmark">{landmarkName(e)}</span>}
                        <Chip label={e.labels.subspecialties[0]} kind="primary" />
                        <span className="muted">{e.labels.design}</span>
                        <span className="muted">· {e.article.journal}</span>
                        {e.favorite && <Star filled width={14} height={14} className="star-inline" />}
                      </span>
                    </span>
                    <span className={`entry-status status-text-${st}`}>{STATUS_LABEL[st]}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
