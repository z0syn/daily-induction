import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getState, setState, useAppState } from "./lib/store";
import { computeStreak } from "./lib/streak";
import { buildMissingEntries, missingDays } from "./lib/daily";
import { formatLong, today as todayDate } from "./lib/dates";
import { ArticleView } from "./components/ArticleView";
import { Archive } from "./components/Archive";
import { Stats } from "./components/Stats";
import { SettingsView } from "./components/SettingsView";
import { Flame, Refresh, Snow } from "./components/Icons";

type Route = { name: "today" } | { name: "archive" } | { name: "stats" } | { name: "settings" } | { name: "day"; date: string };

function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, "");
  const day = path.match(/^day\/(\d{4}-\d{2}-\d{2})$/);
  if (day) return { name: "day", date: day[1] };
  if (path === "archive" || path === "stats" || path === "settings") return { name: path };
  return { name: "today" };
}

function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(location.hash));
      window.scrollTo({ top: 0 });
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

/** Current local date; rolls over at midnight and when the app comes back into view. */
function useToday(): string {
  const [day, setDay] = useState(todayDate);
  useEffect(() => {
    const check = () => setDay(todayDate());
    const id = window.setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, []);
  return day;
}

type Sync = { status: "idle" | "loading" | "error"; error?: string };

export default function App() {
  const state = useAppState();
  const route = useRoute();
  const today = useToday();
  const [sync, setSync] = useState<Sync>({ status: "idle" });
  const [toast, setToast] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const inFlight = useRef(false);

  const streak = useMemo(() => computeStreak(state.entries, state.startDate, today), [state.entries, state.startDate, today]);
  const sorted = useMemo(() => Object.values(state.entries).sort((a, b) => b.date.localeCompare(a.date)), [state.entries]);

  const refresh = useCallback(async () => {
    if (inFlight.current || !missingDays(getState(), today).length) return;
    inFlight.current = true;
    setSync({ status: "loading" });
    try {
      const entries = await buildMissingEntries(getState(), today);
      if (entries.length) {
        setState((s) => ({ ...s, entries: { ...s.entries, ...Object.fromEntries(entries.map((e) => [e.date, e])) } }));
        setSync({ status: "idle" });
      } else {
        setSync({ status: "error", error: "PubMed returned no new articles. Try again later." });
      }
    } catch (err) {
      setSync({
        status: "error",
        error: navigator.onLine
          ? `Couldn't load today's article: ${err instanceof Error ? err.message : String(err)}`
          : "You're offline. Connect to load today's article.",
      });
    } finally {
      inFlight.current = false;
    }
  }, [today]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  function onRead(date: string) {
    if (date !== today) {
      setToast("Marked as read. Late reads count toward your total, not your streak.");
      return;
    }
    const next = computeStreak(getState().entries, getState().startDate, today);
    setToast(next.current === 1 ? "Day 1. Streak started." : `${next.current} days in a row. Nice.`);
    setCelebrate(true);
    window.setTimeout(() => setCelebrate(false), 900);
  }

  const todayEntry = state.entries[today];
  const navDates = sorted.map((e) => e.date);

  function dayView(date: string) {
    const entry = state.entries[date];
    if (!entry) {
      return (
        <div className="empty card">
          <h2>No article for {formatLong(date)}</h2>
          <p>
            Days before you started (or more than 30 days back) don't have one. <a href="#/archive">Back to the archive</a>
          </p>
        </div>
      );
    }
    const i = navDates.indexOf(date);
    return (
      <ArticleView
        entry={entry}
        isToday={date === today}
        status={streak.statuses[date] ?? "missed"}
        prevDate={navDates[i + 1]}
        nextDate={navDates[i - 1]}
        onRead={() => onRead(date)}
      />
    );
  }

  let body: React.ReactNode;
  switch (route.name) {
    case "today":
      body = todayEntry ? (
        dayView(today)
      ) : sync.status === "error" ? (
        <div className="empty card">
          <h2>Today's article isn't here yet</h2>
          <p>{sync.error}</p>
          <button className="btn btn-primary" onClick={() => void refresh()}>
            <Refresh /> Try again
          </button>
        </div>
      ) : (
        <div className="skeleton card" aria-busy="true" aria-label="Finding today's article">
          <p className="muted">Finding today's article on PubMed…</p>
          <div className="sk sk-chips" />
          <div className="sk sk-title" />
          <div className="sk sk-title short" />
          <div className="sk sk-line" />
          <div className="sk sk-block" />
        </div>
      );
      break;
    case "day":
      body = dayView(route.date);
      break;
    case "archive":
      body = <Archive entries={sorted} statuses={streak.statuses} />;
      break;
    case "stats":
      body = <Stats streak={streak} entries={state.entries} startDate={state.startDate} today={today} />;
      break;
    case "settings":
      body = <SettingsView />;
      break;
  }

  const tab = route.name === "day" ? (route.date === today ? "today" : "archive") : route.name;

  return (
    <div className="app">
      <header className="header">
        <a className="brand" href="#/">
          <img src="./icon.svg" alt="" width={28} height={28} />
          <span>
            Daily Induction
            <small>Anesthesia & critical care, one paper a day</small>
          </span>
        </a>
        <a
          href="#/stats"
          className={`streak-pill${streak.readToday ? " is-done" : streak.atRisk ? " is-risk" : ""}${celebrate ? " is-celebrating" : ""}`}
          title={
            streak.readToday
              ? "Today's article is read"
              : streak.atRisk
                ? "Read today's article to keep your streak"
                : "Read today's article to start a streak"
          }
        >
          <Flame />
          <span className="streak-num">{streak.current}</span>
          <span className="sr-only">day streak</span>
          {streak.freezes > 0 && (
            <span className="freeze-count" title={`${streak.freezes} streak freeze${streak.freezes > 1 ? "s" : ""} banked`}>
              <Snow width={14} height={14} />
              {streak.freezes}
            </span>
          )}
        </a>
      </header>

      <nav className="tabs" aria-label="Sections">
        {[
          ["today", "#/", "Today"],
          ["archive", "#/archive", "Archive"],
          ["stats", "#/stats", "Streak"],
          ["settings", "#/settings", "Settings"],
        ].map(([id, href, label]) => (
          <a key={id} href={href} className={`tab${tab === id ? " is-active" : ""}`} aria-current={tab === id ? "page" : undefined}>
            {label}
            {id === "today" && todayEntry && !todayEntry.readAt && <span className="tab-dot" aria-label="unread" />}
          </a>
        ))}
      </nav>

      {sync.status === "loading" && route.name !== "today" && <p className="sync-note muted small">Fetching new articles…</p>}
      {sync.status === "error" && route.name !== "today" && (
        <p className="sync-note error-text small">
          {sync.error}{" "}
          <button className="link-plain" onClick={() => void refresh()}>
            Retry
          </button>
        </p>
      )}

      <main className="main">{body}</main>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
