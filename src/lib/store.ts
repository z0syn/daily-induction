import { useSyncExternalStore } from "react";
import type { AppState, DailyEntry, Settings } from "./types";
import { today } from "./dates";

// All data lives in this browser's localStorage. Export/import moves it between devices.

const KEY = "daily-induction:v1";

const DEFAULT_SETTINGS: Settings = { anthropicApiKey: "", useClaude: false, focus: [], historicalCadence: "twice" };

function fresh(): AppState {
  return { version: 1, startDate: today(), entries: {}, settings: { ...DEFAULT_SETTINGS } };
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const parsed = JSON.parse(raw) as AppState;
    return { ...fresh(), ...parsed, settings: { ...DEFAULT_SETTINGS, ...parsed.settings } };
  } catch {
    return fresh();
  }
}

let state: AppState = load();
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function getState(): AppState {
  return state;
}

export function setState(update: (s: AppState) => AppState): void {
  state = update(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Could not save to localStorage", err);
  }
  emit();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Keep several open tabs in sync.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      state = load();
      emit();
    }
  });
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState);
}

export function updateEntry(date: string, patch: Partial<DailyEntry>): void {
  setState((s) => {
    const entry = s.entries[date];
    if (!entry) return s;
    return { ...s, entries: { ...s.entries, [date]: { ...entry, ...patch } } };
  });
}

export function updateSettings(patch: Partial<Settings>): void {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function markRead(date: string, read: boolean): void {
  updateEntry(date, read ? { readAt: new Date().toISOString(), readOn: today() } : { readAt: undefined, readOn: undefined });
}

/** Backup without the API key. */
export function exportData(): string {
  const { settings, ...rest } = state;
  return JSON.stringify({ ...rest, settings: { ...settings, anthropicApiKey: "" } }, null, 2);
}

/** Merge a backup into the current data. Existing days keep whichever copy has more progress. */
export function importData(json: string): number {
  const incoming = JSON.parse(json) as Partial<AppState>;
  if (!incoming || typeof incoming !== "object" || !incoming.entries) throw new Error("This file is not a Daily Induction backup.");
  let added = 0;
  setState((s) => {
    const entries = { ...s.entries };
    for (const [date, entry] of Object.entries(incoming.entries!)) {
      const mine = entries[date];
      if (!mine || (!mine.readAt && entry.readAt)) {
        entries[date] = entry;
        added++;
      }
    }
    const startDate = incoming.startDate && incoming.startDate < s.startDate ? incoming.startDate : s.startDate;
    return { ...s, startDate, entries };
  });
  return added;
}

export function resetAll(): void {
  setState(() => fresh());
}
