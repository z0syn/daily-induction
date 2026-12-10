import { useRef, useState } from "react";
import { exportData, importData, resetAll, updateSettings, useAppState } from "../lib/store";
import { SUBSPECIALTY_NAMES } from "../lib/taxonomy";
import { CLAUDE_MODEL } from "../lib/config";
import { today } from "../lib/dates";
import { Chip } from "./Chips";

export function SettingsView() {
  const { settings } = useAppState();
  const [keyDraft, setKeyDraft] = useState(settings.anthropicApiKey);
  const [showKey, setShowKey] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  function download() {
    const blob = new Blob([exportData()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `daily-induction-backup-${today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onImport(file: File) {
    try {
      const added = importData(await file.text());
      setMessage(`Imported ${added} day${added === 1 ? "" : "s"}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not read that file.");
    }
  }

  const toggleFocus = (s: string) =>
    updateSettings({ focus: settings.focus.includes(s) ? settings.focus.filter((x) => x !== s) : [...settings.focus, s] });

  return (
    <div className="settings">
      <section className="card">
        <h2 className="section-title">Subspecialty focus</h2>
        <p className="muted">
          Daily picks lean toward these areas. Leave all off for an even mix of anesthesiology and critical care. Applies from the next new day.
        </p>
        <div className="filter-chips">
          {SUBSPECIALTY_NAMES.map((s) => (
            <Chip key={s} label={s} kind="subspecialty" active={settings.focus.includes(s)} onClick={() => toggleFocus(s)} />
          ))}
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">AI summaries (optional)</h2>
        <p className="muted">
          Without a key you get key points pulled directly from each abstract. With your own Anthropic API key, Claude also writes a
          structured summary (question, design, findings, why it matters, limitations). That costs a few cents per article on your
          Anthropic account. The key is stored only in this browser and sent only to api.anthropic.com. It is never included in backups.
        </p>
        <label className="toggle">
          <input
            type="checkbox"
            checked={settings.useClaude}
            onChange={(e) => updateSettings({ useClaude: e.target.checked })}
          />
          <span>Summarize today's article with Claude ({CLAUDE_MODEL})</span>
        </label>
        <div className="key-row">
          <input
            type={showKey ? "text" : "password"}
            value={keyDraft}
            placeholder="sk-ant-…"
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setKeyDraft(e.target.value)}
            aria-label="Anthropic API key"
          />
          <button className="btn btn-ghost btn-sm" onClick={() => setShowKey((v) => !v)}>
            {showKey ? "Hide" : "Show"}
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              updateSettings({ anthropicApiKey: keyDraft.trim(), useClaude: keyDraft.trim() ? true : settings.useClaude });
              setMessage(keyDraft.trim() ? "API key saved." : "API key removed.");
            }}
          >
            Save key
          </button>
        </div>
        <p className="muted small">
          Get a key from the Claude Console (console.anthropic.com → API keys). Anyone who can open this browser profile can read it.
        </p>
      </section>

      <section className="card">
        <h2 className="section-title">Your data</h2>
        <p className="muted">
          History, streaks, notes and saved articles live in this browser. Export a backup to move them to another device or browser.
        </p>
        <div className="button-row">
          <button className="btn btn-ghost" onClick={download}>
            Export backup
          </button>
          <button className="btn btn-ghost" onClick={() => fileInput.current?.click()}>
            Import backup
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onImport(f);
              e.target.value = "";
            }}
          />
          <button
            className="btn btn-danger"
            onClick={() => {
              if (confirm("Delete all history, streaks, notes and settings from this browser? This cannot be undone.")) {
                resetAll();
                setMessage("Everything was reset.");
              }
            }}
          >
            Reset everything
          </button>
        </div>
      </section>

      {message && (
        <p className="toast-inline" role="status">
          {message}
        </p>
      )}

      <section className="card about">
        <h2 className="section-title">About</h2>
        <p className="muted">
          Articles come from PubMed (NCBI E-utilities): new records from major anesthesiology and critical care journals, plus
          relevant papers in NEJM, JAMA, The Lancet and BMJ. Each day picks one paper added to PubMed in the previous week, favouring
          stronger study designs. Labels are assigned automatically from the title and abstract and can be imperfect. Summaries are
          for orientation only, not medical advice. Always read the source.
        </p>
      </section>
    </div>
  );
}
