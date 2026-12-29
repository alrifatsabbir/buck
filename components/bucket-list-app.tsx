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
  type ProgressNote,
  goalCategories,
  getGoals,
  makeBackup,
  parseBackup,
  removeGoal,
  replaceGoals,
  saveGoal,
  getDueSoon,
  getOverdue,
} from "@/lib/goal-store";

// ─── Types ───────────────────────────────────────────────────────────────────
type AppView = "list" | "calendar";
type ListFilter = "all" | "planned" | "completed";
type StorageState = "persistent" | "standard" | "unknown";
type Draft = Pick<Goal, "title" | "category" | "priority" | "notes" | "targetDate" | "pinned">;

const EMPTY_DRAFT: Draft = {
  title: "",
  category: "Explore",
  priority: "medium",
  notes: "",
  targetDate: "",
  pinned: false,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function fmtDate(iso: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short", day: "numeric", year: "numeric",
  }).format(new Date(`${iso}T12:00:00`));
}

function fmtShort(iso: string) {
  if (!iso) return "";
  return new Intl.DateTimeFormat("en", {
    month: "short", day: "numeric",
  }).format(new Date(`${iso}T12:00:00`));
}

function daysUntil(iso: string): number {
  const now = new Date(); now.setHours(0, 0, 0, 0);
  const d = new Date(`${iso}T12:00:00`);
  return Math.ceil((d.getTime() - now.getTime()) / 86400000);
}

// Priority badge styles
const PRIORITY_STYLES: Record<GoalPriority, string> = {
  high:   "bg-danger/10 text-danger border border-danger/20",
  medium: "bg-accent-wash text-accent border border-accent/20",
  low:    "bg-surface-raised text-muted border border-line",
};

// Category badge styles
const CAT_STYLES: Record<GoalCategory, string> = {
  Explore:  "bg-accent-wash text-accent",
  Create:   "bg-[color-mix(in_srgb,var(--gold)_14%,var(--surface-raised))] text-gold",
  Connect:  "bg-[color-mix(in_srgb,#818cf8_12%,var(--surface-raised))] text-[#818cf8]",
  Learn:    "bg-[color-mix(in_srgb,#f97316_12%,var(--surface-raised))] text-[#f97316]",
  Everyday: "bg-surface-raised text-muted",
};

// ─── Inline SVG icons ─────────────────────────────────────────────────────────
function IconCheck() {
  return (
    <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3" aria-hidden="true">
      <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function IconX() {
  return (
    <svg viewBox="0 0 12 12" fill="none" className="h-3 w-3" aria-hidden="true">
      <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}
function IconPin() {
  return (
    <svg viewBox="0 0 14 14" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M7 1l1.8 3.7 4.1.6-3 2.9.7 4-3.6-1.9L3.4 12.2l.7-4L1 5.3l4.1-.6L7 1Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
    </svg>
  );
}
function IconNote() {
  return (
    <svg viewBox="0 0 14 14" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
      <path d="M2 3h10M2 6h7M2 9h8M2 12h5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  );
}

// ─── GoalForm ─────────────────────────────────────────────────────────────────
function GoalForm({
  initial, onClose, onSave,
}: {
  initial?: Goal;
  onClose: () => void;
  onSave: (draft: Draft, existing?: Goal) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Draft>(
    initial
      ? {
          title: initial.title, category: initial.category,
          priority: initial.priority ?? "medium", notes: initial.notes,
          targetDate: initial.targetDate, pinned: initial.pinned ?? false,
        }
      : EMPTY_DRAFT,
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);

  // Focus trap + escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { onClose(); return; }
      if (e.key !== "Tab") return;
      const els = dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!els?.length) return;
      const first = els[0]; const last = els[els.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft.title.trim()) { setError("Give this idea a name."); return; }
    setSaving(true); setError("");
    try {
      await onSave({ ...draft, title: draft.title.trim() }, initial);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
    } finally { setSaving(false); }
  }

  const inputCls = "w-full rounded-lg border border-line bg-page px-3.5 py-2.5 text-[0.87rem] text-ink placeholder:text-muted/60 transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15 min-h-[42px]";

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center p-4"
      style={{ background: "rgb(0 0 0 / 0.65)", backdropFilter: "blur(6px)", animation: "fade-in 0.15s ease both" }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="goal-dialog-title"
        className="w-full max-w-[480px] max-h-[90dvh] overflow-y-auto border border-line bg-surface-raised"
        style={{ boxShadow: "var(--shadow-lg)", animation: "slide-up 0.25s var(--ease-spring) both" }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-muted">
              {initial ? "Edit goal" : "New goal"}
            </p>
            <h2 id="goal-dialog-title" className="mt-0.5 text-[1.4rem] font-semibold tracking-[-0.05em]">
              {initial ? "Edit this idea" : "Add an idea"}
            </h2>
          </div>
          <button
            aria-label="Close dialog"
            onClick={onClose}
            type="button"
            className="mt-1 grid h-7 w-7 flex-none place-items-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <IconX />
          </button>
        </div>

        <form onSubmit={submit} className="grid gap-4 p-6">
          {/* Title */}
          <label className="grid gap-1.5">
            <span className="text-[0.76rem] font-semibold text-ink-soft">What do you want to do?</span>
            <input
              autoFocus
              maxLength={120}
              placeholder="See the northern lights"
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className={inputCls}
            />
          </label>

          {/* Category + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1.5">
              <span className="text-[0.76rem] font-semibold text-ink-soft">Category</span>
              <select
                value={draft.category}
                onChange={(e) => setDraft({ ...draft, category: e.target.value as GoalCategory })}
                className={inputCls}
              >
                {goalCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
            <label className="grid gap-1.5">
              <span className="text-[0.76rem] font-semibold text-ink-soft">Priority</span>
              <select
                value={draft.priority}
                onChange={(e) => setDraft({ ...draft, priority: e.target.value as GoalPriority })}
                className={inputCls}
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>
          </div>

          {/* Target date */}
          <label className="grid gap-1.5">
            <span className="text-[0.76rem] font-semibold text-ink-soft">Target date (optional)</span>
            <input
              type="date"
              value={draft.targetDate}
              onChange={(e) => setDraft({ ...draft, targetDate: e.target.value })}
              className={inputCls}
            />
          </label>

          {/* Notes */}
          <label className="grid gap-1.5">
            <span className="text-[0.76rem] font-semibold text-ink-soft">Note to future you (optional)</span>
            <textarea
              maxLength={2000}
              placeholder="Why does this matter?"
              rows={3}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              className={`${inputCls} resize-y min-h-[80px]`}
            />
          </label>

          {/* Pin toggle */}
          <div
            className="flex cursor-pointer items-center gap-3 select-none"
            onClick={() => setDraft({ ...draft, pinned: !draft.pinned })}
          >
            <div className={`relative h-5 w-9 flex-none rounded-full border transition-all duration-150 ${draft.pinned ? "border-accent bg-accent" : "border-line-strong bg-page"}`}>
              <span className={`absolute top-0.5 h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-all duration-150 ${draft.pinned ? "left-[18px]" : "left-0.5"}`} />
            </div>
            <span className="text-[0.84rem] text-ink-soft">Pin to top of list</span>
          </div>

          {error && (
            <p role="alert" className="rounded-lg border border-danger/25 bg-danger-wash px-3 py-2 text-[0.78rem] text-danger">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-line pt-4">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-line px-4 text-[0.84rem] font-medium text-ink-soft transition-all hover:border-line-strong hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-9 items-center rounded-lg bg-accent px-5 text-[0.84rem] font-semibold text-white transition-all hover:bg-accent-hi disabled:opacity-50"
            >
              {saving ? "Saving..." : initial ? "Save changes" : "Add goal"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

// ─── ProgressNotesPanel ───────────────────────────────────────────────────────
function ProgressNotesPanel({
  goal, onClose, onUpdate,
}: {
  goal: Goal;
  onClose: () => void;
  onUpdate: (updated: Goal) => Promise<void>;
}) {
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const notes = goal.progressNotes ?? [];

  async function addNote() {
    if (!text.trim()) return;
    setSaving(true);
    const note: ProgressNote = {
      id: crypto.randomUUID(), text: text.trim(), createdAt: new Date().toISOString(),
    };
    await onUpdate({ ...goal, progressNotes: [note, ...notes] });
    setText(""); setSaving(false);
  }

  async function delNote(id: string) {
    await onUpdate({ ...goal, progressNotes: notes.filter((n) => n.id !== id) });
  }

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center p-4"
      style={{ background: "rgb(0 0 0 / 0.65)", backdropFilter: "blur(6px)", animation: "fade-in 0.15s ease both" }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={`Progress notes — ${goal.title}`}
        className="flex w-full max-w-[520px] max-h-[80dvh] flex-col border border-line bg-surface-raised"
        style={{ boxShadow: "var(--shadow-lg)", animation: "slide-up 0.25s var(--ease-spring) both" }}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <p className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-muted">Progress notes</p>
            <h2 className="mt-0.5 text-[1.1rem] font-semibold leading-snug tracking-[-0.03em] line-clamp-2">{goal.title}</h2>
          </div>
          <button
            aria-label="Close"
            onClick={onClose}
            type="button"
            className="mt-1 grid h-7 w-7 flex-none place-items-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-ink"
          >
            <IconX />
          </button>
        </div>

        {/* Add note */}
        <div className="border-b border-line px-6 py-4">
          <textarea
            placeholder="What happened? What did you discover?"
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full resize-none rounded-lg border border-line bg-page px-3.5 py-2.5 text-[0.86rem] text-ink placeholder:text-muted/60 transition-all focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/15"
          />
          <button
            type="button"
            disabled={saving || !text.trim()}
            onClick={() => void addNote()}
            className="mt-2.5 inline-flex h-8 items-center rounded-lg bg-accent px-4 text-[0.8rem] font-semibold text-white transition-all hover:bg-accent-hi disabled:opacity-50"
          >
            {saving ? "Adding..." : "Add note"}
          </button>
        </div>

        {/* Notes */}
        <div className="flex-1 overflow-y-auto space-y-2 p-5">
          {notes.length === 0 ? (
            <p className="py-8 text-center text-[0.84rem] text-muted">No notes yet.</p>
          ) : notes.map((n) => (
            <div key={n.id} className="group rounded-lg border border-line bg-page p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[0.72rem] text-muted">
                  {new Intl.DateTimeFormat("en", {
                    month: "short", day: "numeric", year: "numeric",
                    hour: "2-digit", minute: "2-digit",
                  }).format(new Date(n.createdAt))}
                </p>
                <button
                  type="button"
                  onClick={() => void delNote(n.id)}
                  aria-label="Delete note"
                  className="grid h-6 w-6 place-items-center rounded-md text-muted opacity-0 transition-all group-hover:opacity-100 hover:bg-danger-wash hover:text-danger"
                >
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

// ─── GoalCard ─────────────────────────────────────────────────────────────────
function GoalCard({
  goal, onComplete, onEdit, onRemove, onNotes, onTogglePin,
}: {
  goal: Goal;
  onComplete: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onNotes: () => void;
  onTogglePin: () => void;
}) {
  const done = goal.status === "completed";
  const days = goal.targetDate && !done ? daysUntil(goal.targetDate) : null;
  const isOverdue = days !== null && days < 0;
  const isDueSoon = days !== null && days >= 0 && days <= 14;

  const accentColor = isOverdue ? "var(--danger)"
    : isDueSoon ? "var(--gold)"
    : goal.pinned ? "var(--accent)"
    : goal.priority === "high" ? "var(--danger)"
    : "transparent";

  return (
    <article
      className="row group transition-colors duration-100 hover:bg-surface"
      style={{
        borderLeft: `2px solid ${accentColor}`,
        animation: "rise-in 0.3s var(--ease-spring) both",
      }}
    >
      {/* Checkbox col */}
      <div className="cell col-span-1 flex items-center justify-center py-4">
        <button
          type="button"
          aria-label={done ? `Unmark "${goal.title}"` : `Mark "${goal.title}" as done`}
          onClick={onComplete}
          className={`grid h-5 w-5 place-items-center border transition-all hover:scale-110 ${
            done
              ? "border-accent bg-accent text-white"
              : "border-line-strong bg-transparent hover:border-accent"
          }`}
        >
          {done && <IconCheck />}
        </button>
      </div>

      {/* Title + meta col */}
      <div className="cell col-span-7 sm:col-span-8 py-3.5 pr-4 pl-2">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          {goal.pinned && <span className="text-accent" aria-label="Pinned"><IconPin /></span>}
          <h3 className={`text-[0.93rem] font-[550] leading-snug tracking-[-0.02em] ${
            done ? "text-muted line-through decoration-muted/40" : "text-ink"
          }`}>
            {goal.title}
          </h3>
          <span className={`inline-flex h-[1.1rem] items-center px-1.5 font-mono text-[0.58rem] font-semibold uppercase tracking-wide ${CAT_STYLES[goal.category]}`}>
            {goal.category}
          </span>
          {goal.priority !== "medium" && (
            <span className={`inline-flex h-[1.1rem] items-center px-1.5 font-mono text-[0.58rem] font-semibold uppercase tracking-wide ${PRIORITY_STYLES[goal.priority]}`}>
              {goal.priority}
            </span>
          )}
        </div>
        {goal.notes && (
          <p className="mt-1 line-clamp-1 text-[0.78rem] leading-relaxed text-muted">{goal.notes}</p>
        )}
        {goal.targetDate && (
          <p className={`mt-0.5 font-mono text-[0.7rem] tabular-nums ${
            isOverdue ? "text-danger font-semibold"
            : isDueSoon ? "text-gold font-medium"
            : "text-muted"
          }`}>
            {done && goal.completedAt
              ? `Done ${fmtDate(goal.completedAt.slice(0, 10))}`
              : isOverdue ? `Overdue - ${fmtShort(goal.targetDate)}`
              : isDueSoon ? `Due ${fmtShort(goal.targetDate)}`
              : `By ${fmtDate(goal.targetDate)}`}
          </p>
        )}
      </div>

      {/* Actions col — always visible on mobile, fade in on desktop */}
      <div className="cell col-span-4 sm:col-span-3 flex items-center justify-end gap-0 py-3.5 pr-4 opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100 max-sm:opacity-100">
        {(goal.progressNotes?.length ?? 0) > 0 && (
          <span className="mr-2 flex items-center gap-1 font-mono text-[0.65rem] text-muted">
            <IconNote />{goal.progressNotes.length}
          </span>
        )}
        <Btn onClick={onNotes} label={`Notes for ${goal.title}`}>Notes</Btn>
        <Btn onClick={onEdit} label={`Edit ${goal.title}`}>Edit</Btn>
        <Btn onClick={onTogglePin} label={goal.pinned ? `Unpin` : `Pin`}>
          {goal.pinned ? "Unpin" : "Pin"}
        </Btn>
        <Btn onClick={onRemove} label={`Delete ${goal.title}`} danger>Del</Btn>
      </div>
    </article>
  );
}

function Btn({
  onClick, label, danger = false, children,
}: { onClick: () => void; label: string; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`inline-flex h-7 items-center border px-2.5 font-mono text-[0.68rem] font-medium uppercase tracking-wide transition-all ${
        danger
          ? "border-transparent text-muted hover:border-danger/25 hover:bg-danger-wash hover:text-danger"
          : "border-transparent text-muted hover:border-line hover:bg-surface-raised hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

// ─── Calendar ────────────────────────────────────────────────────────────────
function CalendarView({
  goals, onEdit,
}: { goals: Goal[]; onEdit: (g: Goal) => void }) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstDay.getDay();
  const monthLabel = new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(firstDay);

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

  const totalCells = startOffset + daysInMonth;

  return (
    <div className="border border-line bg-surface">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
        <h2 className="font-semibold tracking-[-0.04em]">{monthLabel}</h2>
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={prevMonth} aria-label="Previous month"
            className="grid h-7 w-7 place-items-center border border-line text-muted text-base transition-all hover:border-line-strong hover:text-ink">
            ‹
          </button>
          <button
            type="button"
            onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth()); }}
            className="inline-flex h-7 items-center border border-line px-3 font-mono text-[0.72rem] text-muted transition-all hover:border-line-strong hover:text-ink"
          >
            Today
          </button>
          <button type="button" onClick={nextMonth} aria-label="Next month"
            className="grid h-7 w-7 place-items-center border border-line text-muted text-base transition-all hover:border-line-strong hover:text-ink">
            ›
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 border-b border-line">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="py-2.5 text-center font-mono text-[0.65rem] uppercase tracking-widest text-muted">
            {d}
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-px bg-line">
        {Array.from({ length: totalCells }, (_, i) => {
          if (i < startOffset) {
            return <div key={`e${i}`} className="min-h-[88px] bg-page/50 max-sm:min-h-[44px]" />;
          }
          const day = i - startOffset + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const dayGoals = goalsByDate.get(dateStr) ?? [];
          const isToday = year === today.getFullYear() && month === today.getMonth() && day === today.getDate();

          return (
            <div key={dateStr} className={`min-h-[88px] p-1.5 max-sm:min-h-[44px] ${isToday ? "bg-accent-wash" : "bg-surface"}`}>
              <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-[0.72rem] ${
                isToday ? "bg-accent font-bold text-white" : "text-ink-soft"
              }`}>
                {day}
              </span>
              <div className="mt-1 space-y-0.5 max-sm:hidden">
                {dayGoals.slice(0, 3).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onEdit(g)}
                    title={g.title}
                    className={`block w-full truncate px-1.5 py-0.5 text-left font-mono text-[0.6rem] font-medium transition-opacity hover:opacity-75 ${
                      g.status === "completed"
                        ? "bg-accent/15 text-accent"
                        : g.priority === "high"
                        ? "bg-danger/10 text-danger"
                        : "bg-accent-wash text-accent"
                    }`}
                  >
                    {g.title}
                  </button>
                ))}
                {dayGoals.length > 3 && (
                  <p className="pl-1 font-mono text-[0.6rem] text-muted">+{dayGoals.length - 3}</p>
                )}
              </div>
              {/* Mobile: dot indicator */}
              {dayGoals.length > 0 && (
                <div className="mt-1 hidden max-sm:block">
                  <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Stats Row ────────────────────────────────────────────────────────────────
function StatsRow({ goals }: { goals: Goal[] }) {
  const total = goals.length;
  const completed = goals.filter(g => g.status === "completed").length;
  const planned = goals.filter(g => g.status === "planned").length;
  const dueSoon = getDueSoon(goals).length;
  const overdue = getOverdue(goals).length;

  void planned;

  const cards = [
    { label: "Total", value: String(total), sub: "goals added", variant: "default" as const },
    { label: "Done", value: String(completed), sub: "completed", variant: "accent" as const },
    { label: "Due soon", value: String(dueSoon), sub: "within 14 days", variant: dueSoon > 0 ? "gold" as const : "default" as const },
    { label: "Overdue", value: String(overdue), sub: "past target date", variant: overdue > 0 ? "danger" as const : "default" as const },
  ];

  return (
    <div className="row">
      {cards.map((c) => (
        <div
          key={c.label}
          className="cell col-span-6 sm:col-span-3 pad"
          style={
            c.variant === "danger" ? { background: "var(--danger-wash)" }
            : c.variant === "gold" ? { background: "color-mix(in srgb, var(--gold) 8%, var(--surface))" }
            : undefined
          }
        >
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">{c.label}</p>
          <p className={`mt-2 text-[2rem] font-semibold leading-none tracking-[-0.08em] tabular-nums ${
            c.variant === "accent" ? "text-accent"
            : c.variant === "danger" ? "text-danger"
            : c.variant === "gold" ? "text-gold"
            : "text-ink"
          }`}>
            {c.value}
          </p>
          <p className="mt-1 font-mono text-[0.65rem] text-muted">{c.sub}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export function BucketListApp() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [appView, setAppView] = useState<AppView>("list");
  const [listFilter, setListFilter] = useState<ListFilter>("all");
  const [activeCategory, setActiveCategory] = useState<GoalCategory | "All">("All");
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | undefined>();
  const [notesGoal, setNotesGoal] = useState<Goal | undefined>();
  const [ready, setReady] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState("");
  const [isOffline, setIsOffline] = useState(false);
  const [storageState, setStorageState] = useState<StorageState>("unknown");
  const [persistMsg, setPersistMsg] = useState("");
  const importRef = useRef<HTMLInputElement>(null);
  const dialogTriggerRef = useRef<HTMLElement | null>(null);

  const refresh = useCallback(async () => {
    const data = await getGoals();
    setGoals(data);
    setLoadError("");
  }, []);

  useEffect(() => {
    let alive = true;
    getGoals()
      .then(data => { if (alive) { setGoals(data); setReady(true); } })
      .catch((err: unknown) => {
        if (alive) {
          setLoadError(err instanceof Error ? err.message : "Could not read saved ideas.");
          setReady(true);
        }
      });

    const updateConn = () => { if (alive) setIsOffline(!navigator.onLine); };
    void Promise.resolve().then(updateConn);
    window.addEventListener("online", updateConn);
    window.addEventListener("offline", updateConn);

    if ("serviceWorker" in navigator && process.env.NODE_ENV !== "development") {
      void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() =>
        setNotice("Offline caching could not start. Your ideas are still saved locally.")
      );
    }

    if (navigator.storage?.persisted) {
      void navigator.storage.persisted()
        .then(p => { if (alive) setStorageState(p ? "persistent" : "standard"); })
        .catch(() => { if (alive) setStorageState("unknown"); });
    }

    return () => {
      alive = false;
      window.removeEventListener("online", updateConn);
      window.removeEventListener("offline", updateConn);
    };
  }, []);

  const counts = useMemo(() => ({
    all: goals.length,
    planned: goals.filter(g => g.status === "planned").length,
    completed: goals.filter(g => g.status === "completed").length,
  }), [goals]);

  const visible = useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return goals.filter(g => {
      if (listFilter !== "all" && g.status !== listFilter) return false;
      if (activeCategory !== "All" && g.category !== activeCategory) return false;
      if (q && !`${g.title} ${g.notes} ${g.category}`.toLocaleLowerCase().includes(q)) return false;
      return true;
    });
  }, [goals, listFilter, activeCategory, query]);

  function openDialog(trigger: HTMLElement | null, goal?: Goal) {
    dialogTriggerRef.current = trigger;
    setEditingGoal(goal);
    setDialogOpen(true);
  }
  function closeDialog() {
    setDialogOpen(false);
    setEditingGoal(undefined);
    setTimeout(() => dialogTriggerRef.current?.focus(), 0);
  }

  async function handleSave(draft: Draft, existing?: Goal) {
    const updated: Goal = {
      id: existing?.id ?? crypto.randomUUID(),
      title: draft.title,
      category: draft.category,
      priority: draft.priority,
      notes: draft.notes.trim(),
      progressNotes: existing?.progressNotes ?? [],
      targetDate: draft.targetDate,
      pinned: draft.pinned,
      status: existing?.status ?? "planned",
      createdAt: existing?.createdAt ?? new Date().toISOString(),
      completedAt: existing?.completedAt ?? null,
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
    const done = goal.status !== "completed";
    await saveGoal({ ...goal, status: done ? "completed" : "planned", completedAt: done ? new Date().toISOString() : null });
    await refresh();
    setNotice(done ? "Marked as done." : "Moved back to planned.");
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

  function exportBackup() {
    const blob = new Blob([makeBackup(goals)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `buck-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice("Backup downloaded.");
  }

  async function importBackup(file?: File) {
    if (!file) return;
    try {
      const imported = parseBackup(JSON.parse(await file.text()));
      if (!window.confirm(`Restore ${imported.length} goals? This replaces current data.`)) return;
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
    if (!navigator.storage?.persist) {
      setPersistMsg("Not supported by this browser. Export a backup.");
      return;
    }
    const granted = await navigator.storage.persist();
    setStorageState(granted ? "persistent" : "standard");
    setPersistMsg(granted
      ? "Storage protection is on."
      : "Browser did not grant persistent storage. Export a backup.");
  }

  return (
    <div className="min-h-dvh bg-page">
      <a href="#app-main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-page">
        Skip to content
      </a>

      {/* ── Nav ─────────────────────────────────────────────────────────── */}
      <header
        className="sticky top-0 z-10 border-b border-line"
        style={{ background: "color-mix(in srgb, var(--page) 90%, transparent)", backdropFilter: "blur(12px)" }}
      >
        <div className="mx-auto flex min-h-[3.5rem] max-w-[var(--frame)] items-center justify-between gap-3 px-5 max-sm:px-4">
          <Brand />

          {/* View toggle */}
          <nav aria-label="App views" className="flex items-center gap-0.5 border border-line p-0.5">
            <TabBtn active={appView === "list"} onClick={() => setAppView("list")}>List</TabBtn>
            <TabBtn active={appView === "calendar"} onClick={() => setAppView("calendar")}>Calendar</TabBtn>
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 font-mono text-[0.7rem] text-muted md:flex">
              <span className={`h-1.5 w-1.5 rounded-full ${isOffline ? "bg-gold" : "bg-accent"}`} aria-hidden="true" />
              {isOffline ? "Offline" : "On device"}
            </span>

            <details className="relative">
              <summary className="inline-flex h-8 cursor-pointer list-none items-center gap-1.5 border border-line px-3 font-mono text-[0.72rem] text-muted transition-colors hover:border-line-strong hover:text-ink [&::-webkit-details-marker]:hidden">
                Data
                <span className="text-[0.6rem] opacity-50">›</span>
              </summary>
              <div
                className="absolute right-0 top-[calc(100%+6px)] z-20 w-72 border border-line bg-surface-raised p-4"
                style={{ boxShadow: "var(--shadow-lg)" }}
              >
                <p className="font-semibold text-ink">Your ideas stay here</p>
                <p className="mt-1 text-[0.78rem] leading-relaxed text-muted">
                  Stored in IndexedDB in this browser. Download a copy before clearing site data.
                </p>
                <p className="mt-2 font-mono text-[0.72rem] text-muted">
                  {storageState === "persistent" ? "Storage protection: on" : "Storage protection: off"}
                </p>
                {persistMsg && <p aria-live="polite" className="mt-1 font-mono text-[0.72rem] text-muted">{persistMsg}</p>}
                <div className="mt-3 space-y-1 border-t border-line pt-3">
                  {storageState !== "persistent" && (
                    <button type="button" onClick={() => void requestPersist()}
                      className="block w-full py-1.5 text-left text-[0.8rem] text-accent transition-colors hover:text-accent-hi">
                      Protect storage
                    </button>
                  )}
                  <button type="button" onClick={exportBackup}
                    className="block w-full py-1.5 text-left text-[0.8rem] text-accent transition-colors hover:text-accent-hi">
                    Download backup (.json)
                  </button>
                  <button type="button" onClick={() => importRef.current?.click()}
                    className="block w-full py-1.5 text-left text-[0.8rem] text-accent transition-colors hover:text-accent-hi">
                    Restore from backup
                  </button>
                </div>
              </div>
            </details>

            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              aria-label="Choose a Buck backup file"
              className="hidden"
              onChange={(e) => void importBackup(e.target.files?.[0])}
            />

            <button
              type="button"
              onClick={(e) => openDialog(e.currentTarget)}
              className="inline-flex h-8 items-center gap-1.5 border border-accent bg-accent px-4 font-mono text-[0.76rem] font-semibold text-white transition-all hover:bg-accent-hi active:scale-[0.97]"
            >
              + New
            </button>
          </div>
        </div>
      </header>

      {/* ── Frame grid ──────────────────────────────────────────────────── */}
      <main
        id="app-main"
        className="frame"
        style={{ animation: "rise-in 0.4s var(--ease-spring) both" }}
      >
        {/* Notice bar */}
        {notice && (
          <div className="row">
            <div
              role="status"
              aria-live="polite"
              className="cell col-span-12 flex items-center justify-between gap-3 px-5 py-2.5 font-mono text-[0.78rem] text-accent"
              style={{ background: "var(--accent-wash)" }}
            >
              <span>{notice}</span>
              <button type="button" aria-label="Dismiss" onClick={() => setNotice("")} className="text-muted hover:text-ink">
                <IconX />
              </button>
            </div>
          </div>
        )}

        {/* Load error */}
        {loadError && (
          <div className="row">
            <div
              role="alert"
              className="cell col-span-12 flex items-start justify-between gap-3 px-5 py-3"
              style={{ background: "var(--danger-wash)" }}
            >
              <div>
                <p className="font-semibold text-danger text-[0.86rem]">Could not open saved ideas.</p>
                <p className="mt-0.5 font-mono text-[0.76rem] text-muted">{loadError}</p>
              </div>
              <button
                type="button"
                onClick={() => { setReady(false); void refresh().then(() => setReady(true)); }}
                className="shrink-0 border border-danger/25 px-3 py-1.5 font-mono text-[0.76rem] text-danger transition-colors hover:bg-danger/10"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* ── Page title row ─────────────────────────────────────────────── */}
        <div className="row">
          <div className="cell col-span-12 sm:col-span-8 pad-lg">
            <p className="kicker">Your bucket list</p>
            <h1 className="display mt-3 text-[clamp(2rem,4vw,3.2rem)]">
              {appView === "calendar"
                ? "Calendar"
                : listFilter === "completed"
                ? "Completed"
                : listFilter === "planned"
                ? "Still ahead"
                : "All goals"}
            </h1>
          </div>
          <div className="cell col-span-12 sm:col-span-4 flex flex-col justify-end pad max-sm:hidden">
            <div className="font-mono text-[0.72rem] text-muted space-y-1">
              <p><span className="text-ink">{counts.all}</span> total</p>
              <p><span className="text-accent">{counts.completed}</span> done</p>
              <p><span className="text-ink-soft">{counts.planned}</span> planned</p>
            </div>
          </div>
        </div>

        {/* ── Stats row ──────────────────────────────────────────────────── */}
        {appView === "list" && ready && !loadError && (
          <StatsRow goals={goals} />
        )}

        {/* ── Calendar view ──────────────────────────────────────────────── */}
        {appView === "calendar" && (
          <div className="row">
            <div className="cell col-span-12 pad">
              <CalendarView goals={goals} onEdit={(g) => openDialog(null, g)} />
            </div>
          </div>
        )}

        {/* ── List view ──────────────────────────────────────────────────── */}
        {appView === "list" && (
          <section aria-labelledby="goals-heading">

            {/* Toolbar row */}
            <div className="row">
              {/* Filters */}
              <div className="cell col-span-12 sm:col-span-7 pad flex flex-wrap items-center gap-3">
                <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1">
                  {(["all", "planned", "completed"] as const).map(f => (
                    <FilterChip key={f} active={listFilter === f} onClick={() => setListFilter(f)}>
                      {f === "all" ? "All" : f === "planned" ? "Planned" : "Done"}
                      <span className="ml-1.5 font-mono tabular-nums text-muted">{counts[f]}</span>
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

              {/* Search */}
              <div className="cell col-span-12 sm:col-span-5 pad flex items-center">
                <div className="relative w-full">
                  <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-[0.78rem] text-muted">/</span>
                  <input
                    type="search"
                    placeholder="Search goals..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="h-9 w-full border border-line bg-surface py-2 pl-7 pr-3 font-mono text-[0.8rem] text-ink placeholder:text-muted/50 transition-all focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/20"
                  />
                </div>
              </div>
            </div>

            {/* Goals heading row */}
            <div className="row">
              <div className="cell col-span-12 px-5 py-3 flex items-center justify-between">
                <h2 id="goals-heading" className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">
                  Goals
                </h2>
                <span className="font-mono text-[0.7rem] tabular-nums text-muted">
                  {visible.length} showing
                </span>
              </div>
            </div>

            {/* Goal list */}
            {!ready ? (
              <div className="row">
                <div role="status" aria-label="Loading" className="cell col-span-12 flex min-h-[200px] items-center justify-center font-mono text-[0.84rem] text-muted pad">
                  Loading...
                </div>
              </div>
            ) : visible.length > 0 ? (
              <div>
                {visible.map(g => (
                  <GoalCard
                    key={g.id}
                    goal={g}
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
                    {query || activeCategory !== "All" || listFilter !== "all"
                      ? "No goals match your current filters."
                      : "Add your first goal to start the list."}
                  </p>
                  {!query && activeCategory === "All" && listFilter === "all" && (
                    <button
                      type="button"
                      onClick={(e) => openDialog(e.currentTarget)}
                      className="mt-6 inline-flex h-9 items-center border border-line bg-surface px-4 font-mono text-[0.78rem] font-medium text-ink-soft transition-all hover:border-line-strong hover:text-ink"
                    >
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
            <Link href="/" prefetch={false} className="font-mono text-[0.72rem] text-muted transition-colors hover:text-ink">
              Home
            </Link>
          </div>
        </div>

      </main>

      {/* Dialogs */}
      {dialogOpen && (
        <GoalForm initial={editingGoal} onClose={closeDialog} onSave={handleSave} />
      )}
      {notesGoal && (
        <ProgressNotesPanel
          goal={notesGoal}
          onClose={() => setNotesGoal(undefined)}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-7 px-3.5 font-mono text-[0.72rem] font-medium transition-all ${
        active
          ? "bg-surface-raised text-ink"
          : "text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function FilterChip({
  active, onClick, children,
}: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`inline-flex h-7 shrink-0 items-center px-3 font-mono text-[0.72rem] transition-all ${
        active
          ? "border border-line-strong bg-surface-raised text-ink"
          : "border border-transparent text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}
