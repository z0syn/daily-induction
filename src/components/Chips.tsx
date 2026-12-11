import type { CSSProperties } from "react";
import type { EntryKind, Labels } from "../lib/types";
import { hueFor } from "../lib/taxonomy";

export function Chip({
  label,
  kind = "topic",
  active,
  onClick,
  count,
}: {
  label: string;
  kind?: "subspecialty" | "primary" | "topic" | "population" | "drug" | "design";
  active?: boolean;
  onClick?: () => void;
  count?: number;
}) {
  const style = { "--h": hueFor(label) } as CSSProperties;
  const className = `chip chip-${kind}${active ? " is-active" : ""}`;
  const body = (
    <>
      {label}
      {count !== undefined && <span className="chip-count">{count}</span>}
    </>
  );
  return onClick ? (
    <button type="button" className={className} style={style} onClick={onClick} aria-pressed={active}>
      {body}
    </button>
  ) : (
    <span className={className} style={style}>
      {body}
    </span>
  );
}

const LEVEL_TEXT: Record<Labels["evidenceLevel"], string> = {
  1: "Systematic evidence",
  2: "Randomized / guideline",
  3: "Prospective / trial",
  4: "Observational",
  5: "Review / preclinical",
};

export function EvidenceMeter({ level }: { level: Labels["evidenceLevel"] }) {
  const filled = 6 - level;
  return (
    <span className="evidence" title={`Evidence tier ${level} of 5 (1 = strongest): ${LEVEL_TEXT[level]}`}>
      <span className="evidence-dots" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <i key={i} className={i <= filled ? "on" : ""} />
        ))}
      </span>
      <span className="sr-only">Evidence tier {level} of 5, {LEVEL_TEXT[level]}</span>
    </span>
  );
}

export function LabelRow({ labels, compact = false }: { labels: Labels; compact?: boolean }) {
  const [primary, ...secondary] = labels.subspecialties;
  return (
    <div className="label-row">
      <Chip label={primary} kind="primary" />
      {secondary.map((s) => (
        <Chip key={s} label={s} kind="subspecialty" />
      ))}
      <span className="design-badge">
        {labels.design}
        {labels.sampleSize ? <span className="muted"> · n = {labels.sampleSize.toLocaleString()}</span> : null}
        <EvidenceMeter level={labels.evidenceLevel} />
      </span>
      {!compact && (
        <>
          {labels.population.map((p) => (
            <Chip key={p} label={p} kind="population" />
          ))}
          {labels.topics.map((t) => (
            <Chip key={t} label={t} kind="topic" />
          ))}
          {labels.drugs.map((d) => (
            <Chip key={d} label={d} kind="drug" />
          ))}
        </>
      )}
    </div>
  );
}

/** "Recent" (published this week) vs "Historical" (a curated landmark trial). */
export function KindBadge({ kind }: { kind: EntryKind }) {
  return (
    <span className={`kind-badge kind-${kind}`}>{kind === "historical" ? "Historical" : "Recent"}</span>
  );
}
