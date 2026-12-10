import { useMemo, useState } from "react";
import type { DailyEntry } from "../lib/types";
import { FREEZE_EVERY, MAX_FREEZES, type DayStatus, type StreakInfo } from "../lib/streak";
import { addDays, dateRange, dayOfWeek, formatLong } from "../lib/dates";
import { Flame, Snow } from "./Icons";

const WEEKS = 26;

const LEGEND: { status: DayStatus; label: string }[] = [
  { status: "read", label: "Read on the day" },
  { status: "late", label: "Read late" },
  { status: "frozen", label: "Freeze used" },
  { status: "missed", label: "Missed" },
];

const STATUS_TEXT: Record<DayStatus, string> = {
  read: "Read on the day",
  late: "Read late",
  frozen: "Missed, covered by a freeze",
  missed: "Missed",
  pending: "Today, not read yet",
};

function Calendar({ today, startDate, statuses, entries }: {
  today: string;
  startDate: string;
  statuses: Record<string, DayStatus>;
  entries: Record<string, DailyEntry>;
}) {
  const [hover, setHover] = useState<{ date: string; x: number; y: number } | null>(null);
  const first = addDays(today, -(7 * (WEEKS - 1) + dayOfWeek(today)));
  const days = dateRange(first, today);
  const months: { col: number; label: string }[] = [];
  days.forEach((d, i) => {
    if (d.endsWith("-01") || i === 0) {
      const col = Math.floor(i / 7);
      if (!months.length || col - months[months.length - 1].col >= 3)
        months.push({ col, label: new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: "short" }) });
    }
  });

  const hovered = hover ? entries[hover.date] : undefined;

  return (
    <div className="calendar-wrap">
      <div className="calendar-scroll">
        <div className="calendar" style={{ gridTemplateColumns: `24px repeat(${WEEKS}, var(--cell))` }}>
          <div />
          {Array.from({ length: WEEKS }, (_, col) => (
            <div key={col} className="cal-month" style={{ gridColumn: col + 2, gridRow: 1 }}>
              {months.find((m) => m.col === col)?.label ?? ""}
            </div>
          ))}
          {["", "Mon", "", "Wed", "", "Fri", ""].map((l, row) => (
            <div key={row} className="cal-weekday" style={{ gridColumn: 1, gridRow: row + 2 }}>
              {l}
            </div>
          ))}
          {days.map((d, i) => {
            const status = d >= startDate ? statuses[d] : undefined;
            const cls = `cal-cell${status ? ` cal-${status}` : ""}`;
            const style = { gridColumn: Math.floor(i / 7) + 2, gridRow: (i % 7) + 2 };
            const label = `${formatLong(d)}: ${status ? STATUS_TEXT[status] : "Before you started"}`;
            const events = {
              onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
                const r = e.currentTarget.getBoundingClientRect();
                const host = e.currentTarget.closest(".calendar-wrap")!.getBoundingClientRect();
                setHover({ date: d, x: r.left - host.left + r.width / 2, y: r.top - host.top });
              },
              onMouseLeave: () => setHover(null),
            };
            return entries[d] ? (
              <a key={d} href={`#/day/${d}`} className={cls} style={style} aria-label={label} {...events} />
            ) : (
              <span key={d} className={cls} style={style} aria-label={label} role="img" {...events} />
            );
          })}
        </div>
      </div>
      {hover && (
        <div className="tooltip" style={{ left: hover.x, top: hover.y }} role="tooltip">
          <strong>{formatLong(hover.date)}</strong>
          <span>{hover.date >= startDate && statuses[hover.date] ? STATUS_TEXT[statuses[hover.date]] : "Before you started"}</span>
          {hovered && <span className="tooltip-title">{hovered.article.title}</span>}
        </div>
      )}
      <ul className="legend" aria-label="Legend">
        {LEGEND.map((l) => (
          <li key={l.status}>
            <span className={`cal-cell cal-${l.status}`} aria-hidden />
            {l.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Bars({ rows }: { rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <ul className="bars">
      {rows.map(([label, n]) => (
        <li key={label} className="bar-row" title={`${label}: ${n}`}>
          <span className="bar-label">{label}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `${(n / max) * 100}%` }} />
          </span>
          <span className="bar-value">{n}</span>
        </li>
      ))}
    </ul>
  );
}

function countBy(entries: DailyEntry[], keys: (e: DailyEntry) => string[]): [string, number][] {
  const m = new Map<string, number>();
  for (const e of entries) for (const k of keys(e)) m.set(k, (m.get(k) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function Stats({ streak, entries, startDate, today }: {
  streak: StreakInfo;
  entries: Record<string, DailyEntry>;
  startDate: string;
  today: string;
}) {
  const all = useMemo(() => Object.values(entries), [entries]);
  const read = all.filter((e) => e.readAt);
  const basis = read.length ? read : all;
  const daysTracked = Math.max(1, dateRange(startDate, today).length);

  return (
    <div className="stats">
      <div className="tiles">
        <div className="tile tile-streak">
          <span className="tile-label">
            <Flame /> Current streak
          </span>
          <span className="tile-value">{streak.current}</span>
          <span className="tile-sub">
            {streak.readToday ? "Today is done." : streak.atRisk ? "Read today's article to keep it." : "Read today's article to start one."}
          </span>
        </div>
        <div className="tile">
          <span className="tile-label">Longest streak</span>
          <span className="tile-value">{streak.longest}</span>
          <span className="tile-sub">days in a row</span>
        </div>
        <div className="tile">
          <span className="tile-label">Articles read</span>
          <span className="tile-value">{streak.totalRead}</span>
          <span className="tile-sub">
            over {daysTracked} day{daysTracked === 1 ? "" : "s"}
          </span>
        </div>
        <div className="tile">
          <span className="tile-label">
            <Snow /> Streak freezes
          </span>
          <span className="tile-value">
            {streak.freezes}
            <span className="tile-of"> / {MAX_FREEZES}</span>
          </span>
          <span className="tile-sub">Earn one every {FREEZE_EVERY} days in a row; each covers a missed day.</span>
        </div>
      </div>

      <section className="card">
        <h2 className="section-title">Last {WEEKS} weeks</h2>
        <Calendar today={today} startDate={startDate} statuses={streak.statuses} entries={entries} />
      </section>

      {basis.length > 0 && (
        <div className="two-col">
          <section className="card">
            <h2 className="section-title">{read.length ? "What you've read" : "Assigned so far"}, by subspecialty</h2>
            <Bars rows={countBy(basis, (e) => e.labels.subspecialties)} />
          </section>
          <section className="card">
            <h2 className="section-title">{read.length ? "What you've read" : "Assigned so far"}, by study design</h2>
            <Bars rows={countBy(basis, (e) => [e.labels.design])} />
          </section>
        </div>
      )}
    </div>
  );
}
