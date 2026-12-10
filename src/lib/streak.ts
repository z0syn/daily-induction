import type { DailyEntry } from "./types";
import { dateRange } from "./dates";

export type DayStatus =
  /** Read on the day it was assigned: counts toward the streak. */
  | "read"
  /** Read, but on a later day: counts toward totals, not the streak. */
  | "late"
  /** Not read on its day, but a streak freeze covered it. */
  | "frozen"
  /** Not read on its day; broke the streak. */
  | "missed"
  /** Today, not read yet. */
  | "pending";

export const FREEZE_EVERY = 7;
export const MAX_FREEZES = 2;

export interface StreakInfo {
  current: number;
  longest: number;
  /** Freezes banked: each one covers a single missed day. One is earned every 7-day run, up to 2. */
  freezes: number;
  totalRead: number;
  readToday: boolean;
  /** True when there is a live streak and today's article is still unread. */
  atRisk: boolean;
  statuses: Record<string, DayStatus>;
}

/**
 * Walks every day from the first use to today. A day counts when its article was
 * marked read on that same day. Missing a day uses a banked freeze if there is a
 * streak to protect; otherwise the streak resets. Today never breaks a streak.
 */
export function computeStreak(entries: Record<string, DailyEntry>, startDate: string, today: string): StreakInfo {
  let current = 0;
  let longest = 0;
  let freezes = 0;
  const statuses: Record<string, DayStatus> = {};

  for (const day of startDate <= today ? dateRange(startDate, today) : []) {
    const entry = entries[day];
    if (entry?.readOn === day) {
      current++;
      longest = Math.max(longest, current);
      statuses[day] = "read";
      if (current % FREEZE_EVERY === 0 && freezes < MAX_FREEZES) freezes++;
    } else if (day === today) {
      statuses[day] = "pending";
    } else if (current > 0 && freezes > 0) {
      freezes--;
      statuses[day] = "frozen";
    } else {
      current = 0;
      statuses[day] = entry?.readOn ? "late" : "missed";
    }
  }

  // Entries before startDate (e.g. imported) still show their read state.
  for (const [day, entry] of Object.entries(entries)) {
    if (!(day in statuses)) statuses[day] = entry.readOn === day ? "read" : entry.readOn ? "late" : "missed";
  }

  const readToday = statuses[today] === "read";
  return {
    current,
    longest,
    freezes,
    totalRead: Object.values(entries).filter((e) => e.readAt).length,
    readToday,
    atRisk: !readToday && current > 0,
    statuses,
  };
}
