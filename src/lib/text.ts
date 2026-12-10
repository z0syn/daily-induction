// Small text utilities shared by the labeler and the extractive summarizer.

const ABBREVIATIONS = [
  "vs", "e.g", "i.e", "al", "approx", "fig", "no", "min", "dr", "ca", "cf", "resp", "ref", "incl", "max", "mo", "yr", "wk",
];

/** Split prose into sentences without breaking on common abbreviations or decimals. */
export function splitSentences(text: string): string[] {
  const pieces = text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+(?=[A-Z0-9(\[])/);
  const out: string[] = [];
  for (const piece of pieces) {
    const prev = out[out.length - 1];
    if (prev) {
      const lastWord = prev.toLowerCase().match(/([a-z.]+)\.$/)?.[1] ?? "";
      if (ABBREVIATIONS.includes(lastWord)) {
        out[out.length - 1] = `${prev} ${piece}`;
        continue;
      }
    }
    if (piece) out.push(piece);
  }
  return out;
}

/** Trim to at most `max` characters on a word boundary. */
export function clamp(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > max * 0.6 ? space : max).replace(/[,;:.\s]+$/, "")}…`;
}

export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function titleCase(s: string): string {
  return s.replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\bIi\b/g, "II").replace(/\bGlp\b/g, "GLP");
}

import type { AbstractSection } from "./types";

/** Abstract sections that carry content (drops trial registration, funding, etc.). */
export function contentSections(sections: AbstractSection[]): AbstractSection[] {
  return sections.filter((s) => !/regist|funding|identifier|trial number|level of evidence|copyright/i.test(s.label ?? ""));
}

/** Deterministic 32-bit hash (FNV-1a), used for stable tie-breaking. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
