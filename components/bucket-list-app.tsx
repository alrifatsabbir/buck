"use client";

import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { Brand } from "@/components/brand";
import {
  type Goal,
  type GoalCategory,
  type GoalPriority,
  type GoalProgress,
  type GoalStatus,
  type GoalTimeHorizon,
  type ProgressNote,
  goalCategories,
  goalTimeHorizons,
  timeHorizonLabels,
  getGoals,
  makeBackup,
  parseBackup,
  removeGoal,
  replaceGoals,
  saveGoal,
  getDueSoon,
  getOverdue,
} from "@/lib/goal-store";

/* ─── Types ─────────────────────────────────────────────────────────────── */

type AppView    = "list" | "calendar" | "horizons";
type ListFilter = "all" | "planned" | "in-progress" | "completed" | "dropped";
type StorageState = "persistent" | "standard" | "unknown";

type Draft = Pick<
  Goal,
  "title" | "category" | "timeHorizon" | "priority" | "notes" | "targetDate" | "pinned" | "emoji"
> & { progress: GoalProgress | null };

const EMPTY_DRAFT: Draft = {
  title: "",
  category: "Explore",
  timeHorizon: "someday",
  priority: "medium",
  notes: "",
  targetDate: "",
  pinned: false,
  emoji: "",
  progress: null,
};

/* ─── Helpers ───────────────────────────────────────────────────────────── */

function fmtDate(iso: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" })
    .format(new Date(`${iso}T12:00:00`));
}
function fmtShort(iso: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" })
    .format(new Date(`${iso}T12:00:00`));
}
function daysUntil(iso: string): number {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  return Math.ceil((new Date(`${iso}T12:00:00`).getTime() - now.getTime()) / 86400000);
}

/* ─── Design tokens ─────────────────────────────────────────────────────── */

const PRIORITY_STYLES: Record<GoalPriority, string> = {
  high:   "text-danger border-danger/30",
  medium: "text-accent border-accent/30",
  low:    "text-muted border-line",
};

const CAT_STYLES: Record<GoalCategory, string> = {
  Explore:  "text-accent",
  Create:   "text-gold",
  Connect:  "text-[#818cf8]",
  Learn:    "text-[#f97316]",
  Everyday: "text-muted",
  Health:   "text-[#4ade80]",
  Career:   "text-[#38bdf8]",
  Family:   "text-[#f472b6]",
};

const STATUS_STYLES: Record<GoalStatus, string> = {
  "planned":     "text-muted",
  "in-progress": "text-gold",
  "completed":   "text-accent",
  "dropped":     "text-muted opacity-50",
};

const STATUS_LABELS: Record<GoalStatus, string> = {
  "planned":     "Planned",
  "in-progress": "In progress",
  "completed":   "Done",
  "dropped":     "Dropped",
};

const HORIZON_ACCENT: Record<GoalTimeHorizon, string> = {
  "this-year": "var(--accent)",
  "someday":   "var(--gold)",
  "life":      "#818cf8",
  "milestone": "#4ade80",
};

/* ─── Icons (inline SVG) ────────────────────────────────────────────────── */

function IconCheck() {
  return <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3" aria-hidden="true"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
function IconX() {
  return <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
}
function IconPin() {
  return <svg viewBox="0 0 14 14" fill="none" className="h-3.5 w-3.5" aria-hidden="true"><path d="M7 1l1.8 3.7 4.1.6-3 2.9.7 4-3.6-1.9L3.4 12.2l.7-4L1 5.3l4.1-.6L7 1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg>;
}
function IconNote() {
  return <svg viewBox="0 0 14 14" fill="none" className="h-3.5 w-3.5" aria-hidden="true"><path d="M2 3h10M2 6h7M2 9h8M2 12h5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
}
function IconChevron({ dir = "down" }: { dir?: "down" | "right" }) {
  return <svg viewBox="0 0 10 10" fill="none" className="h-2.5 w-2.5" aria-hidden="true"><path d={dir === "down" ? "M2 3.5l3 3 3-3" : "M3.5 2l3 3-3 3"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

/* ─── GoalForm ──────────────────────────────────────────────────────────── */

function GoalForm({ initial, onClose, onSave }: {
  initial?: Goal;
  onClose: () => void;
  onSave: (d: Draft, existing?: Goal) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Draft>(
    initial
      ? {
          title:       initial.title,
          category:    initial.category,
          timeHorizon: initial.timeHorizon ?? "someday",
          priority:    initial.priority ?? "medium",
          notes:       initial.notes,
          targetDate:  initial.targetDate,
          pinned:      initial.pinned ?? false,
          emoji:       initial.emoji ?? "",
          progress:    initial.progress ?? null,
        }
      : EMPTY_DRAFT,
  );
  const [error, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab") return;
      const els = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])',
      );
      if (!els?.length) return;
      const [first, last] = [els[0], els[els.length - 1]];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft.title.trim()) { setSaveError("Give this idea a name."); return; }
    setSaving(true); setSaveError("");
    try {
      await onSave({ ...draft, title: draft.title.trim() }, initial);
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Could not save.");
    } finally { setSaving(false); }
  }

  const inp = "w-full border border-line bg-page px-3.5 py-2.5 text-[0.87rem] text-ink placeholder:text-muted/60 transition-all focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/20 min-h-[42px]";

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center p-4"
      style={{ background: "rgb(0 0 0/0.7)", backdropFilter: "blur(6px)", animation: "fade-in 0.15s ease both" }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <section
        ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="goal-dialog-title"
        className="w-full max-w-[520px] max-h-[90dvh] overflow-y-auto scrollable border border-line bg-surface-raised"
        style={{ boxShadow: "var(--shadow-lg)", animation: "slide-up 0.25s var(--ease-spring) both" }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-muted">{initial ? "Edit" : "New idea"}</p>
            <h2 id="goal-dialog-title" className="mt-0.5 text-[1.4rem] font-semibold tracking-[-0.05em]">
              {initial ? "Edit this idea" : "Add an idea"}
            </h2>
          </div>
          <button aria-label="Close" onClick={onClose} type="button" className="mt-1 grid h-7 w-7 flex-none place-items-center border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"><IconX /></button>
        </div>

        <form onSubmit={submit} className="grid gap-5 p-6">
          {/* Emoji + Title */}
          <label className="grid gap-1.5">
            <span className="text-[0.76rem] font-semibold text-ink-soft">What do you want to do?</span>
            <div className="flex gap-2 items-start">
              <input
                maxLength={4} placeholder="✦" value={draft.emoji ?? ""}
                onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
                className={`${inp} w-14 text-center text-lg flex-none`}
                aria-label="Optional emoji or symbol"
              />
              <textarea
                autoFocus
                maxLength={120}
                placeholder="Save 100,000 BDT for Japan trip"
                required
                rows={2}
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className={`${inp} flex-1 resize-none`}
                style={{ minHeight: "52px" }}
              />
            </div>
          </label>

          {/* Time horizon */}
          <fieldset>
            <legend className="mb-2 text-[0.76rem] font-semibold text-ink-soft">When?</legend>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {goalTimeHorizons.map((h) => (
                <button
                  key={h} type="button"
                  onClick={() => setDraft({ ...draft, timeHorizon: h })}
                  className={`border px-3 py-2 text-left text-[0.76rem] font-mono transition-all ${
                    draft.timeHorizon === h
                      ? "border-accent bg-accent-wash text-accent"
                      : "border-line text-muted hover:border-line-strong hover:text-ink"
                  }`}
                >
                  {timeHorizonLabels[h]}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Category + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1.5">
              <span className="text-[0.76rem] font-semibold text-ink-soft">Category</span>
              <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as GoalCategory })} className={inp}>
                {goalCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-[0.76rem] font-semibold text-ink-soft">Priority</span>
              <select value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as GoalPriority })} className={inp}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>
          </div>

          {/* Target date */}
          <label className="grid gap-1.5">
            <span className="text-[0.76rem] font-semibold text-ink-soft">Target date (optional)</span>
            <input type="date" value={draft.targetDate} onChange={(e) => setDraft({ ...draft, targetDate: e.target.value })} className={inp} />
          </label>

          {/* ── Numeric progress tracker ── */}
          <fieldset className="border border-line p-4 grid gap-3">
            <legend className="px-1 text-[0.76rem] font-semibold text-ink-soft">
              Progress tracker <span className="font-normal text-muted">(optional)</span>
            </legend>

            {/* Toggle */}
            <div
              className="flex cursor-pointer items-center gap-3 select-none"
              onClick={() =>
                setDraft({
                  ...draft,
                  progress: draft.progress
                    ? null
                    : { target: 100, current: 0, unit: "%" },
                })
              }
            >
              <div className={`relative h-5 w-9 flex-none border transition-all duration-150 ${draft.progress ? "border-accent bg-accent" : "border-line-strong bg-page"}`}>
                <span className={`absolute top-0.5 h-3.5 w-3.5 bg-white shadow-sm transition-all duration-150 ${draft.progress ? "left-[18px]" : "left-0.5"}`} />
              </div>
              <span className="text-[0.84rem] text-ink-soft">
                {draft.progress ? "Tracking numeric progress" : "Add a numeric target to track"}
              </span>
            </div>

            {/* Fields — only shown when enabled */}
            {draft.progress && (
              <div className="grid gap-3">
                {/* Unit */}
                <label className="grid gap-1.5">
                  <span className="text-[0.76rem] font-semibold text-ink-soft">Unit</span>
                  <input
                    type="text"
                    maxLength={16}
                    placeholder="BDT, km, pages, books, %…"
                    value={draft.progress.unit}
                    onChange={(e) =>
                      setDraft({ ...draft, progress: { ...draft.progress!, unit: e.target.value } })
                    }
                    className={inp}
                  />
                </label>

                {/* Target + Current side by side */}
                <div className="grid grid-cols-2 gap-3">
                  <label className="grid gap-1.5">
                    <span className="text-[0.76rem] font-semibold text-ink-soft">Target</span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      placeholder="100000"
                      value={draft.progress.target || ""}
                      onChange={(e) =>
                        setDraft({ ...draft, progress: { ...draft.progress!, target: parseFloat(e.target.value) || 0 } })
                      }
                      className={inp}
                    />
                  </label>
                  <label className="grid gap-1.5">
                    <span className="text-[0.76rem] font-semibold text-ink-soft">Current</span>
                    <input
                      type="number"
                      min={0}
                      step="any"
                      placeholder="80000"
                      value={draft.progress.current || ""}
                      onChange={(e) =>
                        setDraft({ ...draft, progress: { ...draft.progress!, current: parseFloat(e.target.value) || 0 } })
                      }
                      className={inp}
                    />
                  </label>
                </div>

                {/* Live preview bar */}
                {draft.progress.target > 0 && (
                  <div>
                    <div className="flex justify-between items-baseline mb-1.5">
                      <span className="font-mono text-[0.65rem] text-muted">Progress</span>
                      <span className="font-mono text-[0.72rem] font-semibold text-ink">
                        {Math.min(100, Math.round((draft.progress.current / draft.progress.target) * 100))}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full bg-line overflow-hidden">
                      <div
                        className="h-full bg-accent transition-all duration-300"
                        style={{
                          width: `${Math.min(100, (draft.progress.current / draft.progress.target) * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="flex justify-between mt-1">
                      <span className="font-mono text-[0.65rem] text-muted">
                        {draft.progress.current.toLocaleString()} {draft.progress.unit}
                      </span>
                      <span className="font-mono text-[0.65rem] text-muted">
                        {draft.progress.target.toLocaleString()} {draft.progress.unit}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </fieldset>

          {/* Notes */}
          <label className="grid gap-1.5">
            <span className="text-[0.76rem] font-semibold text-ink-soft">Note to future you (optional)</span>
            <textarea maxLength={2000} placeholder="Why does this matter?" rows={3} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} className={`${inp} resize-y min-h-[80px]`} />
          </label>

          {/* Pin toggle */}
          <div className="flex cursor-pointer items-center gap-3 select-none" onClick={() => setDraft({ ...draft, pinned: !draft.pinned })}>
            <div className={`relative h-5 w-9 flex-none border transition-all duration-150 ${draft.pinned ? "border-accent bg-accent" : "border-line-strong bg-page"}`}>
              <span className={`absolute top-0.5 h-3.5 w-3.5 bg-white shadow-sm transition-all duration-150 ${draft.pinned ? "left-[18px]" : "left-0.5"}`} />
            </div>
            <span className="text-[0.84rem] text-ink-soft">Pin to top of list</span>
          </div>

          {error && <p role="alert" className="border border-danger/25 bg-danger-wash px-3 py-2 text-[0.78rem] text-danger">{error}</p>}

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button type="button" onClick={onClose} className="inline-flex h-9 items-center border border-line px-4 text-[0.84rem] font-medium text-ink-soft transition-all hover:border-line-strong hover:text-ink">Cancel</button>
            <button type="submit" disabled={saving} className="inline-flex h-9 items-center bg-accent px-5 text-[0.84rem] font-semibold text-white transition-all hover:bg-accent-hi disabled:opacity-50">
              {saving ? "Saving..." : initial ? "Save changes" : "Add goal"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

/* ─── ProgressNotesPanel ────────────────────────────────────────────────── */

function ProgressNotesPanel({ goal, onClose, onUpdate }: {
  goal: Goal; onClose: () => void; onUpdate: (g: Goal) => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const notes = goal.progressNotes ?? [];

  async function addNote() {
    if (!text.trim()) return;
    setSaving(true);
    const note: ProgressNote = { id: crypto.randomUUID(), text: text.trim(), createdAt: new Date().toISOString() };
    await onUpdate({ ...goal, progressNotes: [note, ...notes] });
    setText(""); setSaving(false);
  }

  async function delNote(id: string) {
    await onUpdate({ ...goal, progressNotes: notes.filter((n) => n.id !== id) });
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-center p-4" style={{ background: "rgb(0 0 0/0.7)", backdropFilter: "blur(6px)", animation: "fade-in 0.15s ease both" }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-label={`Notes — ${goal.title}`}
        className="flex w-full max-w-[520px] max-h-[80dvh] flex-col border border-line bg-surface-raised"
        style={{ boxShadow: "var(--shadow-lg)", animation: "slide-up 0.25s var(--ease-spring) both" }}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-muted">Progress notes</p>
            <h2 className="mt-0.5 text-[1.1rem] font-semibold leading-snug tracking-[-0.03em] line-clamp-2">{goal.title}</h2>
          </div>
          <button aria-label="Close" onClick={onClose} type="button" className="mt-1 grid h-7 w-7 flex-none place-items-center border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"><IconX /></button>
        </div>
        <div className="border-b border-line px-6 py-4">
          <textarea placeholder="What happened? What did you discover?" rows={3} value={text} onChange={(e) => setText(e.target.value)}
            className="w-full resize-none border border-line bg-page px-3.5 py-2.5 text-[0.86rem] text-ink placeholder:text-muted/60 transition-all focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/20" />
          <button type="button" disabled={saving || !text.trim()} onClick={() => void addNote()}
            className="mt-2.5 inline-flex h-8 items-center bg-accent px-4 text-[0.8rem] font-semibold text-white transition-all hover:bg-accent-hi disabled:opacity-50">
            {saving ? "Adding..." : "Add note"}
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollable space-y-2 p-5">
          {notes.length === 0 ? (
            <p className="py-8 text-center font-mono text-[0.84rem] text-muted">No notes yet.</p>
          ) : notes.map((n) => (
            <div key={n.id} className="group border border-line bg-page p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[0.72rem] text-muted">
                  {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(n.createdAt))}
                </p>
                <button type="button" onClick={() => void delNote(n.id)} aria-label="Delete note"
                  className="grid h-6 w-6 place-items-center text-muted opacity-0 transition-all group-hover:opacity-100 hover:text-danger">
                  <IconX />
                </button>
              </div>
              <p className="mt-1.5 whitespace-pre-wrap text-[0.86rem] leading-relaxed">{n.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ─── GoalCard ──────────────────────────────────────────────────────────── */

function GoalCard({ goal, onComplete, onEdit, onRemove, onNotes, onTogglePin }: {
  goal: Goal; onComplete: () => void; onEdit: () => void;
  onRemove: () => void; onNotes: () => void; onTogglePin: () => void;
}) {
  const done    = goal.status === "completed" || goal.status === "dropped";
  const days    = goal.targetDate && !done ? daysUntil(goal.targetDate) : null;
  const isOver  = days !== null && days < 0;
  const isSoon  = days !== null && days >= 0 && days <= 14;
  const pct     = goal.progress && goal.progress.target > 0
    ? Math.min(100, Math.round((goal.progress.current / goal.progress.target) * 100))
    : 0;

  const leftColor = isOver ? "var(--danger)" : isSoon ? "var(--gold)" : goal.pinned ? "var(--accent)" : goal.priority === "high" ? "var(--danger)" : HORIZON_ACCENT[goal.timeHorizon ?? "someday"];

  return (
    <article
      className="row group transition-colors duration-100 hover:bg-surface"
      style={{ borderLeft: `2px solid ${leftColor}`, animation: "rise-in 0.3s var(--ease-spring) both" }}
    >
      {/* Checkbox */}
      <div className="cell col-span-1 flex items-center justify-center py-4">
        <button
          type="button"
          aria-label={done ? `Reopen "${goal.title}"` : `Mark "${goal.title}" as done`}
          onClick={onComplete}
          className={`grid h-5 w-5 place-items-center border transition-all hover:scale-110 ${done ? "border-accent bg-accent text-white" : "border-line-strong bg-transparent hover:border-accent"}`}
        >
          {done && <IconCheck />}
        </button>
      </div>

      {/* Content */}
      <div className="cell col-span-7 sm:col-span-8 py-3.5 pr-3 pl-2">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          {goal.emoji && <span className="text-sm leading-none" aria-hidden="true">{goal.emoji}</span>}
          {goal.pinned && <span className="text-accent" aria-label="Pinned"><IconPin /></span>}
          <h3 className={`text-[0.93rem] font-[550] leading-snug tracking-[-0.02em] ${done ? "text-muted line-through decoration-muted/40" : "text-ink"}`}>
            {goal.title}
          </h3>
          <span className={`font-mono text-[0.6rem] uppercase tracking-wide ${CAT_STYLES[goal.category]}`}>{goal.category}</span>
          <span className="font-mono text-[0.6rem] text-muted">{timeHorizonLabels[goal.timeHorizon ?? "someday"]}</span>
        </div>
        {goal.notes && <p className="mt-1 line-clamp-1 text-[0.78rem] text-muted">{goal.notes}</p>}
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3">
          <span className={`font-mono text-[0.65rem] ${STATUS_STYLES[goal.status]}`}>{STATUS_LABELS[goal.status]}</span>
          {goal.targetDate && (
            <span className={`font-mono text-[0.7rem] tabular-nums ${isOver ? "text-danger font-semibold" : isSoon ? "text-gold font-medium" : "text-muted"}`}>
              {done && goal.completedAt ? `Done ${fmtDate(goal.completedAt.slice(0, 10))}` : isOver ? `Overdue - ${fmtShort(goal.targetDate)}` : isSoon ? `Due ${fmtShort(goal.targetDate)}` : `By ${fmtDate(goal.targetDate)}`}
            </span>
          )}
          {(goal.progressNotes?.length ?? 0) > 0 && (
            <span className="flex items-center gap-1 font-mono text-[0.65rem] text-muted">
              <IconNote />{goal.progressNotes.length}
            </span>
          )}
        </div>

        {/* Numeric progress bar */}
        {goal.progress && goal.progress.target > 0 && (
          <div className="mt-2.5">
            <div className="flex justify-between items-baseline mb-1">
              <span className="font-mono text-[0.62rem] text-muted">
                {goal.progress.current.toLocaleString()} / {goal.progress.target.toLocaleString()} {goal.progress.unit}
              </span>
              <span className="font-mono text-[0.65rem] font-semibold" style={{
                color: pct >= 100 ? "var(--accent)" : pct >= 60 ? "var(--gold)" : "var(--ink-soft)"
              }}>
                {pct}%
              </span>
            </div>
            {/* Track */}
            <div className="relative h-[3px] w-full bg-line overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: pct >= 100
                    ? "var(--accent)"
                    : `linear-gradient(to right, var(--accent-dim), var(--accent))`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="cell col-span-4 sm:col-span-3 flex items-center justify-end gap-0 py-3.5 pr-3 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 max-sm:opacity-100">
        <Btn onClick={onNotes}  label={`Notes for ${goal.title}`}>Notes</Btn>
        <Btn onClick={onEdit}   label={`Edit ${goal.title}`}>Edit</Btn>
        <Btn onClick={onTogglePin} label={goal.pinned ? "Unpin" : "Pin"}>{goal.pinned ? "Unpin" : "Pin"}</Btn>
        <Btn onClick={onRemove} label={`Delete ${goal.title}`} danger>Del</Btn>
      </div>
    </article>
  );
}

function Btn({ onClick, label, danger = false, children }: {
  onClick: () => void; label: string; danger?: boolean; children: React.ReactNode;
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick}
      className={`inline-flex h-7 items-center border px-2 font-mono text-[0.65rem] font-medium uppercase tracking-wide transition-all ${
        danger ? "border-transparent text-muted hover:border-danger/25 hover:bg-danger-wash hover:text-danger"
               : "border-transparent text-muted hover:border-line hover:bg-surface-raised hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/* ─── Stats Row ─────────────────────────────────────────────────────────── */

function StatsRow({ goals }: { goals: Goal[] }) {
  const total     = goals.length;
  const completed = goals.filter(g => g.status === "completed").length;
  const inProg    = goals.filter(g => g.status === "in-progress").length;
  const dueSoon   = getDueSoon(goals).length;
  const overdue   = getOverdue(goals).length;

  const cards = [
    { label: "Total",       value: String(total),     sub: "ideas saved",     c: undefined },
    { label: "In progress", value: String(inProg),    sub: "currently active",c: "gold" as const },
    { label: "Done",        value: String(completed), sub: "completed",       c: "accent" as const },
    { label: "Due soon",    value: String(dueSoon),   sub: "within 14 days",  c: dueSoon  > 0 ? "gold"   as const : undefined },
    { label: "Overdue",     value: String(overdue),   sub: "past target",     c: overdue  > 0 ? "danger" as const : undefined },
    { label: "Dropped",     value: String(goals.filter(g=>g.status==="dropped").length), sub: "set aside", c: undefined },
  ];

  return (
    <div className="row">
      {cards.map((c) => (
        <div key={c.label} className="cell col-span-6 sm:col-span-4 lg:col-span-2 pad"
          style={c.c === "danger" ? { background: "var(--danger-wash)" } : c.c === "gold" ? { background: "color-mix(in srgb, var(--gold) 8%, var(--surface))" } : undefined}
        >
          <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">{c.label}</p>
          <p className={`mt-2 text-[2rem] font-semibold leading-none tracking-[-0.08em] tabular-nums ${c.c === "accent" ? "text-accent" : c.c === "danger" ? "text-danger" : c.c === "gold" ? "text-gold" : "text-ink"}`}>
            {c.value}
          </p>
          <p className="mt-1 font-mono text-[0.62rem] text-muted">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}

/* ─── Horizons View ─────────────────────────────────────────────────────── */

function HorizonsView({ goals, onEdit }: { goals: Goal[]; onEdit: (g: Goal) => void }) {
  return (
    <div>
      {goalTimeHorizons.map((h) => {
        const hGoals = goals.filter(g => g.timeHorizon === h);
        return (
          <div key={h} className="row">
            {/* Label */}
            <div className="cell col-span-12 sm:col-span-3 pad flex flex-col justify-between" style={{ borderLeft: `2px solid ${HORIZON_ACCENT[h]}` }}>
              <p className="kicker" style={{ color: HORIZON_ACCENT[h] }}>{timeHorizonLabels[h]}</p>
              <p className="mt-2 font-mono text-[0.72rem] text-muted">{hGoals.length} {hGoals.length === 1 ? "goal" : "goals"}</p>
            </div>
            {/* Goals */}
            <div className="cell col-span-12 sm:col-span-9 divide-y divide-line">
              {hGoals.length === 0 ? (
                <p className="pad font-mono text-[0.78rem] text-muted">Nothing here yet.</p>
              ) : hGoals.map((g) => (
                <button
                  key={g.id} type="button" onClick={() => onEdit(g)}
                  className="w-full flex items-center gap-3 pad text-left transition-colors hover:bg-surface group"
                >
                  <span className={`font-mono text-[0.65rem] uppercase ${STATUS_STYLES[g.status]}`}>{STATUS_LABELS[g.status]}</span>
                  {g.emoji && <span className="text-sm" aria-hidden="true">{g.emoji}</span>}
                  <span className={`flex-1 text-[0.93rem] font-medium tracking-[-0.02em] ${g.status === "completed" || g.status === "dropped" ? "text-muted line-through" : "text-ink"}`}>{g.title}</span>
                  <span className={`font-mono text-[0.65rem] ${CAT_STYLES[g.category]}`}>{g.category}</span>
                  {g.targetDate && <span className="font-mono text-[0.65rem] text-muted">{fmtShort(g.targetDate)}</span>}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── Calendar ──────────────────────────────────────────────────────────── */

function CalendarView({ goals, onEdit }: { goals: Goal[]; onEdit: (g: Goal) => void }) {
  const today = new Date();
  const [year, setYear]   = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const firstDay    = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstDay.getDay();
  const monthLabel  = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(firstDay);

  const goalsByDate = useMemo(() => {
    const map = new Map<string, Goal[]>();
    for (const g of goals) {
      const key = g.status === "completed" && g.completedAt
        ? g.completedAt.slice(0, 10)
        : g.targetDate || "";
      if (!key) continue;
      map.set(key, [...(map.get(key) ?? []), g]);
    }
    return map;
  }, [goals]);

  const prevMonth = () => month === 0 ? (setYear(y => y - 1), setMonth(11)) : setMonth(m => m - 1);
  const nextMonth = () => month === 11 ? (setYear(y => y + 1), setMonth(0)) : setMonth(m => m + 1);

  return (
    <div className="border border-line bg-surface">
      {/* Header */}
      <div className="row">
        <div className="cell col-span-12 flex items-center justify-between gap-4 px-5 py-4">
          <h2 className="font-semibold tracking-[-0.04em]">{monthLabel}</h2>
          <div className="flex items-center gap-1.5">
            <button onClick={prevMonth} aria-label="Previous month" type="button"
              className="grid h-7 w-7 place-items-center border border-line text-muted transition-all hover:border-line-strong hover:text-ink text-base">‹</button>
            <button onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth()); }} type="button"
              className="inline-flex h-7 items-center border border-line px-3 font-mono text-[0.72rem] text-muted transition-all hover:border-line-strong hover:text-ink">Today</button>
            <button onClick={nextMonth} aria-label="Next month" type="button"
              className="grid h-7 w-7 place-items-center border border-line text-muted transition-all hover:border-line-strong hover:text-ink text-base">›</button>
          </div>
        </div>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 border-b border-line">
        {["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d => (
          <div key={d} className="py-2.5 text-center font-mono text-[0.65rem] uppercase tracking-widest text-muted border-r border-line last:border-r-0">{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7">
        {Array.from({ length: startOffset + daysInMonth }, (_, i) => {
          if (i < startOffset) return <div key={`e${i}`} className="min-h-[100px] border-b border-r border-line last:border-r-0 bg-surface-subtle max-sm:min-h-[48px]" />;

          const day     = i - startOffset + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dGoals  = goalsByDate.get(dateStr) ?? [];
          const isToday = year === today.getFullYear() && month === today.getMonth() && day === today.getDate();

          return (
            <div key={dateStr} className={`min-h-[100px] border-b border-r border-line last:border-r-0 p-1.5 max-sm:min-h-[48px] ${isToday ? "" : ""}`}
              style={isToday ? { background: "var(--accent-wash)" } : undefined}
            >
              <span className={`inline-flex h-6 w-6 items-center justify-center font-mono text-[0.72rem] ${isToday ? "bg-accent font-bold text-white" : "text-ink-soft"}`}>
                {day}
              </span>

              {/* Goals on this day */}
              <div className="mt-1 space-y-0.5 max-sm:hidden">
                {dGoals.slice(0, 4).map((g) => (
                  <button key={g.id} type="button" onClick={() => onEdit(g)} title={g.title}
                    className={`block w-full truncate px-1.5 py-0.5 text-left font-mono text-[0.6rem] font-medium transition-opacity hover:opacity-75 ${
                      g.status === "completed" ? "bg-accent/15 text-accent"
                      : g.status === "in-progress" ? "bg-gold/10 text-gold"
                      : g.priority === "high" ? "bg-danger/10 text-danger"
                      : "bg-accent-wash text-accent"
                    }`}
                  >
                    {g.emoji ? `${g.emoji} ` : ""}{g.title}
                  </button>
                ))}
                {dGoals.length > 4 && <p className="pl-1 font-mono text-[0.6rem] text-muted">+{dGoals.length - 4}</p>}
              </div>

              {/* Mobile dot */}
              {dGoals.length > 0 && (
                <div className="mt-1 hidden max-sm:flex gap-0.5">
                  {dGoals.slice(0, 3).map((g) => (
                    <span key={g.id} className="inline-block h-1.5 w-1.5 bg-accent" aria-hidden="true" />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="row">
        <div className="cell col-span-12 px-5 py-3 flex flex-wrap gap-4">
          {[
            { label: "Planned",    cls: "bg-accent-wash text-accent" },
            { label: "In progress",cls: "bg-gold/10 text-gold" },
            { label: "Completed",  cls: "bg-accent/15 text-accent" },
            { label: "High prio",  cls: "bg-danger/10 text-danger" },
          ].map(l => (
            <div key={l.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2 w-4 ${l.cls}`} aria-hidden="true" />
              <span className="font-mono text-[0.65rem] text-muted">{l.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── TabBtn / FilterChip ───────────────────────────────────────────────── */

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className={`h-7 px-3.5 font-mono text-[0.72rem] font-medium transition-all ${active ? "bg-surface-raised text-ink" : "text-muted hover:text-ink"}`}>
      {children}
    </button>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={`inline-flex h-7 shrink-0 items-center px-3 font-mono text-[0.72rem] transition-all ${active ? "border border-line-strong bg-surface-raised text-ink" : "border border-transparent text-muted hover:text-ink"}`}>
      {children}
    </button>
  );
}

/* ─── Main App ──────────────────────────────────────────────────────────── */

export function BucketListApp() {
  const [goals,          setGoals]          = useState<Goal[]>([]);
  const [appView,        setAppView]        = useState<AppView>("list");
  const [listFilter,     setListFilter]     = useState<ListFilter>("all");
  const [activeCategory, setActiveCategory] = useState<GoalCategory | "All">("All");
  const [query,          setQuery]          = useState("");
  const [dialogOpen,     setDialogOpen]     = useState(false);
  const [editingGoal,    setEditingGoal]    = useState<Goal | undefined>();
  const [notesGoal,      setNotesGoal]      = useState<Goal | undefined>();
  const [ready,          setReady]          = useState(false);
  const [loadError,      setLoadError]      = useState("");
  const [notice,         setNotice]         = useState("");
  const [isOffline,      setIsOffline]      = useState(false);
  const [storageState,   setStorageState]   = useState<StorageState>("unknown");
  const [persistMsg,     setPersistMsg]     = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  const dialogTriggerRef = useRef<HTMLElement | null>(null);

  const refresh = useCallback(async () => {
    const data = await getGoals();
    setGoals(data); setLoadError("");
  }, []);

  useEffect(() => {
    let alive = true;
    getGoals()
      .then(data => { if (alive) { setGoals(data); setReady(true); } })
      .catch((err: unknown) => {
        if (alive) { setLoadError(err instanceof Error ? err.message : "Could not read saved ideas."); setReady(true); }
      });
    const updateConn = () => { if (alive) setIsOffline(!navigator.onLine); };
    void Promise.resolve().then(updateConn);
    window.addEventListener("online",  updateConn);
    window.addEventListener("offline", updateConn);
    if ("serviceWorker" in navigator && process.env.NODE_ENV !== "development") {
      void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
        .catch(() => setNotice("Offline caching could not start. Your ideas are still saved locally."));
    }
    if (navigator.storage?.persisted) {
      void navigator.storage.persisted()
        .then(p => { if (alive) setStorageState(p ? "persistent" : "standard"); })
        .catch(() => { if (alive) setStorageState("unknown"); });
    }
    return () => {
      alive = false;
      window.removeEventListener("online",  updateConn);
      window.removeEventListener("offline", updateConn);
    };
  }, []);

  const counts = useMemo(() => ({
    all:        goals.length,
    planned:    goals.filter(g => g.status === "planned").length,
    "in-progress": goals.filter(g => g.status === "in-progress").length,
    completed:  goals.filter(g => g.status === "completed").length,
    dropped:    goals.filter(g => g.status === "dropped").length,
  }), [goals]);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return goals.filter(g => {
      if (listFilter !== "all" && g.status !== listFilter) return false;
      if (activeCategory !== "All" && g.category !== activeCategory) return false;
      if (q && !`${g.title} ${g.notes} ${g.category} ${g.timeHorizon}`.toLocaleLowerCase().includes(q)) return false;
      return true;
    });
  }, [goals, listFilter, activeCategory, query]);

  function openDialog(trigger: HTMLElement | null, goal?: Goal) {
    dialogTriggerRef.current = trigger;
    setEditingGoal(goal);
    setDialogOpen(true);
  }
  function closeDialog() {
    setDialogOpen(false); setEditingGoal(undefined);
    setTimeout(() => dialogTriggerRef.current?.focus(), 0);
  }

  async function handleSave(draft: Draft, existing?: Goal) {
    const updated: Goal = {
      id:            existing?.id ?? crypto.randomUUID(),
      title:         draft.title,
      category:      draft.category,
      timeHorizon:   draft.timeHorizon,
      priority:      draft.priority,
      notes:         draft.notes.trim(),
      progressNotes: existing?.progressNotes ?? [],
      targetDate:    draft.targetDate,
      pinned:        draft.pinned,
      emoji:         draft.emoji ?? "",
      progress:      draft.progress ?? undefined,
      status:        existing?.status ?? "planned",
      createdAt:     existing?.createdAt ?? new Date().toISOString(),
      completedAt:   existing?.completedAt ?? null,
    };
    await saveGoal(updated);
    await refresh();
    setNotice("Saved.");
  }

  async function handleUpdate(updated: Goal) {
    await saveGoal(updated);
    await refresh();
    if (notesGoal?.id === updated.id) setNotesGoal(updated);
  }

  async function toggleComplete(goal: Goal) {
    const next: GoalStatus = goal.status === "completed" ? "planned"
      : goal.status === "dropped" ? "planned"
      : "completed";
    await saveGoal({ ...goal, status: next, completedAt: next === "completed" ? new Date().toISOString() : null });
    await refresh();
    setNotice(next === "completed" ? "Marked as done." : "Moved back to planned.");
  }

  async function deleteGoal(goal: Goal) {
    if (!window.confirm(`Delete "${goal.title}"?`)) return;
    await removeGoal(goal.id);
    await refresh();
    setNotice("Deleted.");
  }

  async function togglePin(goal: Goal) {
    await saveGoal({ ...goal, pinned: !goal.pinned });
    await refresh();
    setNotice(goal.pinned ? "Unpinned." : "Pinned to top.");
  }

  async function dropGoal(goal: Goal) {
    await saveGoal({ ...goal, status: "dropped" });
    await refresh();
    setNotice("Dropped.");
  }
  void dropGoal; // available for future GoalCard action

  function exportBackup() {
    const blob = new Blob([makeBackup(goals)], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url; a.download = `buck-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click(); URL.revokeObjectURL(url);
    setNotice("Backup downloaded.");
  }

  async function importBackup(file?: File) {
    if (!file) return;
    try {
      const imported = parseBackup(JSON.parse(await file.text()));
      if (!window.confirm(`Restore ${imported.length} goals? This replaces all current data.`)) return;
      await replaceGoals(imported);
      await refresh();
      setNotice("Backup restored.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not read backup file.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  }

  async function requestPersist() {
    if (!navigator.storage?.persist) { setPersistMsg("Not supported by this browser."); return; }
    const granted = await navigator.storage.persist();
    setStorageState(granted ? "persistent" : "standard");
    setPersistMsg(granted ? "Storage protection is on." : "Browser did not grant persistent storage. Keep a backup.");
  }

  /* ── Render ─────────────────────────────────────────────────────────── */

  return (
    <div className="min-h-dvh bg-page">
      <a href="#app-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-page">
        Skip to content
      </a>

      {/* ── Nav ─────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-10 border-b border-line" style={{ background: "color-mix(in srgb, var(--page) 90%, transparent)", backdropFilter: "blur(12px)" }}>
        <div className="mx-auto flex min-h-[3.5rem] max-w-[var(--frame)] items-center justify-between gap-3 px-5 max-sm:px-4">
          <Brand />

          <nav aria-label="App views" className="flex items-center gap-0 border border-line p-0.5">
            <TabBtn active={appView === "list"}     onClick={() => setAppView("list")}>List</TabBtn>
            <TabBtn active={appView === "horizons"} onClick={() => setAppView("horizons")}>By horizon</TabBtn>
            <TabBtn active={appView === "calendar"} onClick={() => setAppView("calendar")}>Calendar</TabBtn>
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 font-mono text-[0.7rem] text-muted md:flex">
              <span className={`h-1.5 w-1.5 ${isOffline ? "bg-gold" : "bg-accent"}`} aria-hidden="true" />
              {isOffline ? "Offline" : "On device"}
            </span>

            <details className="relative">
              <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1.5 border border-line px-3 font-mono text-[0.72rem] text-muted transition-colors hover:border-line-strong hover:text-ink [&::-webkit-details-marker]:hidden">
                Data <IconChevron />
              </summary>
              <div className="absolute right-0 top-[calc(100%+6px)] z-20 w-72 border border-line bg-surface-raised p-4" style={{ boxShadow: "var(--shadow-lg)" }}>
                <p className="font-semibold text-ink">Your ideas stay here</p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-muted">Stored in IndexedDB in this browser. Download a backup before clearing site data.</p>
                <p className="mt-2 font-mono text-[0.72rem] text-muted">{storageState === "persistent" ? "Storage protection: on" : "Storage protection: off"}</p>
                {persistMsg && <p aria-live="polite" className="mt-1 font-mono text-[0.72rem] text-muted">{persistMsg}</p>}
                <div className="mt-3 space-y-1 border-t border-line pt-3">
                  {storageState !== "persistent" && (
                    <button type="button" onClick={() => void requestPersist()} className="block w-full py-1.5 text-left text-[0.8rem] text-accent transition-colors hover:text-accent-hi">Protect storage</button>
                  )}
                  <button type="button" onClick={exportBackup} className="block w-full py-1.5 text-left text-[0.8rem] text-accent transition-colors hover:text-accent-hi">Download backup (.json)</button>
                  <button type="button" onClick={() => importRef.current?.click()} className="block w-full py-1.5 text-left text-[0.8rem] text-accent transition-colors hover:text-accent-hi">Restore from backup</button>
                </div>
              </div>
            </details>

            <input ref={importRef} type="file" accept="application/json,.json" aria-label="Choose backup file" className="hidden" onChange={(e) => void importBackup(e.target.files?.[0])} />

            <button type="button" onClick={(e) => openDialog(e.currentTarget)}
              className="inline-flex h-8 items-center gap-1.5 border border-accent bg-accent px-4 font-mono text-[0.76rem] font-semibold text-white transition-all hover:bg-accent-hi active:scale-[0.97]">
              + New
            </button>
          </div>
        </div>
      </header>

      {/* ── Grid frame ──────────────────────────────────────────────── */}
      <main id="app-main" className="frame" style={{ animation: "rise-in 0.4s var(--ease-spring) both" }}>

        {/* Notice */}
        {notice && (
          <div className="row">
            <div role="status" aria-live="polite" className="cell col-span-12 flex items-center justify-between gap-3 px-5 py-2.5 font-mono text-[0.78rem] text-accent" style={{ background: "var(--accent-wash)" }}>
              <span>{notice}</span>
              <button type="button" aria-label="Dismiss" onClick={() => setNotice("")} className="text-muted hover:text-ink"><IconX /></button>
            </div>
          </div>
        )}

        {/* Load error */}
        {loadError && (
          <div className="row">
            <div role="alert" className="cell col-span-12 flex items-start justify-between gap-3 px-5 py-3" style={{ background: "var(--danger-wash)" }}>
              <div>
                <p className="font-semibold text-danger text-[0.86rem]">Could not open saved ideas.</p>
                <p className="mt-0.5 font-mono text-[0.76rem] text-muted">{loadError}</p>
              </div>
              <button type="button" onClick={() => { setReady(false); void refresh().then(() => setReady(true)); }} className="shrink-0 border border-danger/25 px-3 py-1.5 font-mono text-[0.76rem] text-danger transition-colors hover:bg-danger/10">Retry</button>
            </div>
          </div>
        )}

        {/* Page title */}
        <div className="row">
          <div className="cell col-span-12 sm:col-span-8 pad-lg">
            <p className="kicker">Your bucket list</p>
            <h1 className="display mt-3 text-[clamp(2rem,4vw,3.2rem)]">
              {appView === "calendar" ? "Calendar"
               : appView === "horizons" ? "By time horizon"
               : listFilter === "completed" ? "Completed"
               : listFilter === "in-progress" ? "In progress"
               : listFilter === "dropped" ? "Dropped"
               : listFilter === "planned" ? "Still ahead"
               : "All goals"}
            </h1>
          </div>
          <div className="cell col-span-12 sm:col-span-4 flex flex-col justify-end pad max-sm:hidden">
            <div className="space-y-1 font-mono text-[0.72rem] text-muted">
              <p><span className="text-ink">{counts.all}</span> total</p>
              <p><span className="text-gold">{counts["in-progress"]}</span> in progress</p>
              <p><span className="text-accent">{counts.completed}</span> done</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        {appView === "list" && ready && !loadError && <StatsRow goals={goals} />}

        {/* Calendar */}
        {appView === "calendar" && (
          <div className="row">
            <div className="cell col-span-12 pad">
              <CalendarView goals={goals} onEdit={(g) => openDialog(null, g)} />
            </div>
          </div>
        )}

        {/* Horizons */}
        {appView === "horizons" && (
          <HorizonsView goals={goals} onEdit={(g) => openDialog(null, g)} />
        )}

        {/* List */}
        {appView === "list" && (
          <section aria-labelledby="goals-heading">
            {/* Toolbar */}
            <div className="row">
              <div className="cell col-span-12 sm:col-span-7 pad flex flex-wrap items-center gap-2">
                <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1">
                  {(["all", "planned", "in-progress", "completed", "dropped"] as const).map(f => (
                    <FilterChip key={f} active={listFilter === f} onClick={() => setListFilter(f)}>
                      {f === "all" ? "All" : f === "in-progress" ? "Active" : f === "completed" ? "Done" : f === "dropped" ? "Dropped" : "Planned"}
                      <span className="ml-1.5 tabular-nums text-muted">{counts[f]}</span>
                    </FilterChip>
                  ))}
                </div>
                <div role="group" aria-label="Filter by category" className="flex gap-1 overflow-x-auto max-sm:flex-nowrap">
                  <FilterChip active={activeCategory === "All"} onClick={() => setActiveCategory("All")}>All</FilterChip>
                  {goalCategories.map(c => (
                    <FilterChip key={c} active={activeCategory === c} onClick={() => setActiveCategory(c)}>{c}</FilterChip>
                  ))}
                </div>
              </div>
              <div className="cell col-span-12 sm:col-span-5 pad flex items-center">
                <div className="relative w-full">
                  <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[0.78rem] text-muted">/</span>
                  <input type="search" placeholder="Search goals..." value={query} onChange={(e) => setQuery(e.target.value)}
                    className="h-9 w-full border border-line bg-surface py-2 pl-7 pr-3 font-mono text-[0.8rem] text-ink placeholder:text-muted/50 transition-all focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/20" />
                </div>
              </div>
            </div>

            {/* Goals heading */}
            <div className="row">
              <div className="cell col-span-12 px-5 py-2.5 flex items-center justify-between">
                <h2 id="goals-heading" className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">Goals</h2>
                <span className="font-mono text-[0.65rem] tabular-nums text-muted">{visible.length} showing</span>
              </div>
            </div>

            {/* Goal items */}
            {!ready ? (
              <div className="row"><div role="status" className="cell col-span-12 flex min-h-[200px] items-center justify-center font-mono text-[0.84rem] text-muted pad">Loading...</div></div>
            ) : visible.length > 0 ? (
              <div>
                {visible.map(g => (
                  <GoalCard key={g.id} goal={g}
                    onComplete={() => void toggleComplete(g)}
                    onEdit={() => openDialog(null, g)}
                    onRemove={() => void deleteGoal(g)}
                    onNotes={() => setNotesGoal(g)}
                    onTogglePin={() => void togglePin(g)}
                  />
                ))}
              </div>
            ) : (
              <div className="row">
                <div className="cell col-span-12 flex min-h-[280px] flex-col items-start justify-center pad-lg">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">Empty</p>
                  <h3 className="mt-3 text-[1.2rem] font-semibold tracking-[-0.04em]">Nothing here yet.</h3>
                  <p className="mt-2 max-w-[26rem] text-[0.86rem] text-ink-soft">
                    {query || activeCategory !== "All" || listFilter !== "all" ? "No goals match the current filters." : "Add your first idea and start the list."}
                  </p>
                  {!query && activeCategory === "All" && listFilter === "all" && (
                    <button type="button" onClick={(e) => openDialog(e.currentTarget)} className="mt-6 inline-flex h-9 items-center border border-line bg-surface px-4 font-mono text-[0.78rem] font-medium text-ink-soft transition-all hover:border-line-strong hover:text-ink">
                      + Add first goal
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Footer row */}
        <div className="row">
          <div className="cell col-span-6 flex items-center px-5" style={{ minHeight: "3rem" }}>
            <p className="font-mono text-[0.72rem] text-muted">Your ideas live on this device.</p>
          </div>
          <div className="cell col-span-6 flex items-center justify-end px-5" style={{ minHeight: "3rem" }}>
            <Link href="/" prefetch={false} className="font-mono text-[0.72rem] text-muted transition-colors hover:text-ink">Home</Link>
          </div>
        </div>

      </main>

      {/* Dialogs */}
      {dialogOpen && <GoalForm initial={editingGoal} onClose={closeDialog} onSave={handleSave} />}
      {notesGoal  && <ProgressNotesPanel goal={notesGoal} onClose={() => setNotesGoal(undefined)} onUpdate={handleUpdate} />}
    </div>
  );
}
