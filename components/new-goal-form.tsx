"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Brand } from "@/components/brand";
import {
  type GoalCategory,
  type GoalPriority,
  type GoalProgress,
  type GoalTimeHorizon,
  goalCategories,
  goalTimeHorizons,
  timeHorizonLabels,
  saveGoal,
} from "@/lib/goal-store";

/* ─── Types ──────────────────────────────────────────────────────────────── */

type Draft = {
  title:       string;
  emoji:       string;
  timeHorizon: GoalTimeHorizon;
  category:    GoalCategory;
  priority:    GoalPriority;
  targetDate:  string;
  notes:       string;
  pinned:      boolean;
  progress: {
    enabled: boolean;
    target:  number;
    current: number;
    unit:    string;
  };
};

const INIT: Draft = {
  title:       "",
  emoji:       "",
  timeHorizon: "someday",
  category:    "Explore",
  priority:    "medium",
  targetDate:  "",
  notes:       "",
  pinned:      false,
  progress: { enabled: false, target: 100, current: 0, unit: "%" },
};

/* ─── Helpers ────────────────────────────────────────────────────────────── */

const HORIZON_DESC: Record<GoalTimeHorizon, string> = {
  "this-year": "Something you want to do before this December",
  "someday":   "No deadline — just keep it so it doesn't disappear",
  "life":      "Shapes a decade or defines who you become",
  "milestone": "A fixed occasion you only get one shot at",
};

const CAT_DESC: Record<GoalCategory, string> = {
  Explore:  "Travel, adventure, new places",
  Create:   "Make something — art, writing, music, code",
  Connect:  "People, relationships, community",
  Learn:    "Skills, knowledge, education",
  Health:   "Fitness, wellbeing, habits",
  Career:   "Work, money, professional growth",
  Family:   "Family milestones and memories",
  Everyday: "Small joys and daily life",
};

function pct(current: number, target: number) {
  if (!target) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

function fmt(n: number) {
  return n.toLocaleString("en", { maximumFractionDigits: 2 });
}

/* ─── Small Tooltip wrapper ─────────────────────────────────────────────── */

function Tip({ tip, children }: { tip: string; children: React.ReactNode }) {
  return (
    <span className="tip" data-tip={tip}>
      {children}
    </span>
  );
}

/* ─── Label row (label + optional tooltip) ──────────────────────────────── */

function FieldLabel({
  htmlFor,
  label,
  tip,
  optional,
}: {
  htmlFor?: string;
  label: string;
  tip?: string;
  optional?: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5 mb-2">
      {htmlFor ? (
        <label
          htmlFor={htmlFor}
          className="text-[0.76rem] font-semibold text-ink-soft"
        >
          {label}
        </label>
      ) : (
        <span className="text-[0.76rem] font-semibold text-ink-soft">{label}</span>
      )}
      {optional && (
        <span className="font-mono text-[0.65rem] text-muted">(optional)</span>
      )}
      {tip && (
        <Tip tip={tip}>
          <button
            type="button"
            aria-label={`Help: ${label}`}
            tabIndex={-1}
            className="grid h-4 w-4 place-items-center border border-line font-mono text-[0.6rem] text-muted hover:border-line-strong hover:text-ink transition-colors"
          >
            ?
          </button>
        </Tip>
      )}
    </div>
  );
}

/* ─── Main component ─────────────────────────────────────────────────────── */

export function NewGoalForm() {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(INIT);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const titleRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const p = draft.progress;
  const percent = pct(p.current, p.target);

  /* gradient fill for slider track */
  const sliderBg = p.enabled && p.target > 0
    ? `linear-gradient(to right, var(--accent) ${percent}%, var(--line-strong) ${percent}%)`
    : "var(--line-strong)";

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) { setError("Give this idea a name."); return; }
    setSaving(true); setError("");
    try {
      await saveGoal({
        id:            crypto.randomUUID(),
        title:         draft.title.trim(),
        emoji:         draft.emoji,
        category:      draft.category,
        timeHorizon:   draft.timeHorizon,
        priority:      draft.priority,
        notes:         draft.notes.trim(),
        progressNotes: [],
        targetDate:    draft.targetDate,
        pinned:        draft.pinned,
        status:        "planned",
        createdAt:     new Date().toISOString(),
        completedAt:   null,
        progress:      p.enabled && p.target > 0
          ? { target: p.target, current: p.current, unit: p.unit }
          : undefined,
      });
      router.push("/console/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save.");
      setSaving(false);
    }
  }

  const inp =
    "w-full border border-line bg-page px-3.5 py-2.5 text-[0.9rem] text-ink " +
    "placeholder:text-muted/50 transition-all " +
    "focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent/20";

  return (
    <div className="min-h-dvh bg-page">

      {/* ── Nav ──────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-10 border-b border-line"
        style={{ background: "color-mix(in srgb, var(--page) 90%, transparent)", backdropFilter: "blur(12px)" }}>
        <div className="frame">
          <div className="row">
            <div className="cell col-span-6 flex items-center px-5 h-14">
              <Brand />
            </div>
            <div className="cell col-span-6 flex items-center justify-end px-5 gap-3">
              <Link
                href="/console/"
                className="font-mono text-[0.78rem] text-muted transition-colors hover:text-ink"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ── Page ─────────────────────────────────────────────────────── */}
      <div className="frame">
        <form onSubmit={submit}>

          {/* Page title row */}
          <div className="row">
            <div className="cell col-span-12 pad-lg">
              <p className="kicker">New goal</p>
              <h1 className="display mt-3 text-[clamp(2rem,4vw,3rem)]">
                What do you want to do?
              </h1>
            </div>
          </div>

          {/* ── Section 1: The idea ─────────────────────────────────── */}
          <div className="row">

            {/* Title + emoji — 8 cols */}
            <div className="cell col-span-12 lg:col-span-8 pad-lg">
              <FieldLabel
                htmlFor="goal-title"
                label="The idea"
                tip="Write it in full. 'Save 100,000 BDT for Japan trip' is better than 'Save money'. The more specific, the more real it feels."
              />
              <div className="flex gap-3 items-start">
                <div className="flex flex-col gap-1">
                  <Tip tip="Optional emoji or symbol to represent this goal">
                    <input
                      id="goal-emoji"
                      type="text"
                      maxLength={4}
                      placeholder="✦"
                      value={draft.emoji}
                      onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
                      className={`${inp} w-14 text-center text-xl`}
                      aria-label="Emoji (optional)"
                    />
                  </Tip>
                </div>
                <textarea
                  id="goal-title"
                  ref={titleRef}
                  required
                  maxLength={120}
                  rows={3}
                  placeholder={"Save 100,000 BDT for a trip to Japan\nLearn to make my grandmother's recipe\nRun a half marathon before turning 30"}
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className={`${inp} flex-1 resize-none leading-relaxed`}
                />
              </div>
              <div className="flex justify-between mt-1.5">
                <span className="font-mono text-[0.65rem] text-muted">
                  Be specific — it makes the goal feel more real
                </span>
                <span className="font-mono text-[0.65rem] text-muted tabular-nums">
                  {draft.title.length}/120
                </span>
              </div>
            </div>

            {/* Notes — 4 cols */}
            <div className="cell col-span-12 lg:col-span-4 pad-lg">
              <FieldLabel
                htmlFor="goal-notes"
                label="Why does this matter?"
                tip="A note to your future self. Why do you want this? What will it feel like when it happens?"
                optional
              />
              <textarea
                id="goal-notes"
                maxLength={2000}
                rows={5}
                placeholder="Write to your future self. Why does this matter? What changes when it happens?"
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                className={`${inp} resize-none w-full leading-relaxed`}
              />
            </div>
          </div>

          {/* ── Section 2: When + Category + Priority ───────────────── */}
          <div className="row">

            {/* Time horizon — 6 cols */}
            <div className="cell col-span-12 lg:col-span-6 pad-lg">
              <FieldLabel
                label="When?"
                tip="Pick the horizon that fits. This year = before December. Someday = no deadline. Life goal = shapes a decade. Milestone = a one-time occasion."
              />
              <div className="grid grid-cols-2 gap-2">
                {goalTimeHorizons.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setDraft({ ...draft, timeHorizon: h })}
                    className={`border p-3 text-left transition-all ${
                      draft.timeHorizon === h
                        ? "border-accent bg-accent-wash"
                        : "border-line hover:border-line-strong hover:bg-surface"
                    }`}
                  >
                    <p className={`font-mono text-[0.72rem] font-semibold ${draft.timeHorizon === h ? "text-accent" : "text-ink"}`}>
                      {timeHorizonLabels[h]}
                    </p>
                    <p className="mt-1 text-[0.72rem] text-muted leading-snug">
                      {HORIZON_DESC[h]}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Category + Priority + Date — 6 cols */}
            <div className="cell col-span-12 lg:col-span-6 pad-lg flex flex-col gap-5">

              {/* Category */}
              <div>
                <FieldLabel
                  label="Category"
                  tip="Tag it once so you can filter later. Pick what fits best."
                />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {goalCategories.map((c) => (
                    <Tip key={c} tip={CAT_DESC[c]}>
                      <button
                        type="button"
                        onClick={() => setDraft({ ...draft, category: c })}
                        className={`w-full border px-2.5 py-2 text-left font-mono text-[0.72rem] transition-all ${
                          draft.category === c
                            ? "border-accent bg-accent-wash text-accent"
                            : "border-line text-muted hover:border-line-strong hover:text-ink"
                        }`}
                      >
                        {c}
                      </button>
                    </Tip>
                  ))}
                </div>
              </div>

              {/* Priority */}
              <div>
                <FieldLabel
                  label="Priority"
                  tip="High = this must happen. Medium = want it. Low = nice to have someday."
                />
                <div className="flex gap-2">
                  {(["high", "medium", "low"] as GoalPriority[]).map((pr) => (
                    <button
                      key={pr}
                      type="button"
                      onClick={() => setDraft({ ...draft, priority: pr })}
                      className={`flex-1 border py-2 font-mono text-[0.72rem] capitalize transition-all ${
                        draft.priority === pr
                          ? pr === "high"
                            ? "border-danger bg-danger-wash text-danger"
                            : pr === "medium"
                            ? "border-accent bg-accent-wash text-accent"
                            : "border-line-strong bg-surface text-ink"
                          : "border-line text-muted hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      {pr}
                    </button>
                  ))}
                </div>
              </div>

              {/* Target date */}
              <div>
                <FieldLabel
                  htmlFor="goal-date"
                  label="Target date"
                  tip="Optional. Set a date and Buck will warn you when it's close or overdue."
                  optional
                />
                <input
                  id="goal-date"
                  type="date"
                  value={draft.targetDate}
                  onChange={(e) => setDraft({ ...draft, targetDate: e.target.value })}
                  className={inp}
                />
              </div>
            </div>
          </div>

          {/* ── Section 3: Progress tracker ─────────────────────────── */}
          <div className="row">
            <div className="cell col-span-12 pad-lg">

              {/* Toggle header */}
              <div className="flex items-center justify-between gap-4 mb-5">
                <div>
                  <FieldLabel
                    label="Progress tracker"
                    tip="For goals with a measurable target — savings, distance, pages, anything with a number."
                    optional
                  />
                  <p className="text-[0.82rem] text-muted -mt-1">
                    For goals with a number — savings, distance, pages, weight, anything countable.
                  </p>
                </div>
                {/* Toggle switch */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={p.enabled}
                  onClick={() =>
                    setDraft({ ...draft, progress: { ...p, enabled: !p.enabled } })
                  }
                  className="flex-none"
                >
                  <div className={`relative h-6 w-11 border transition-all duration-200 ${p.enabled ? "border-accent bg-accent" : "border-line-strong bg-page"}`}>
                    <span className={`absolute top-0.5 h-4 w-4 bg-white shadow transition-all duration-200 ${p.enabled ? "left-[23px]" : "left-0.5"}`} />
                  </div>
                </button>
              </div>

              {/* Tracker fields */}
              {p.enabled && (
                <div className="border border-line p-5 grid gap-6">

                  {/* Unit + Target + Current in a row */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

                    <div>
                      <FieldLabel
                        htmlFor="prog-unit"
                        label="Unit"
                        tip="What are you measuring? BDT, km, kg, pages, books, hours — anything."
                      />
                      <input
                        id="prog-unit"
                        type="text"
                        maxLength={16}
                        placeholder="BDT"
                        value={p.unit}
                        onChange={(e) =>
                          setDraft({ ...draft, progress: { ...p, unit: e.target.value } })
                        }
                        className={inp}
                      />
                    </div>

                    <div>
                      <FieldLabel
                        htmlFor="prog-target"
                        label="Target"
                        tip="The finish line. The number you're aiming for."
                      />
                      <input
                        id="prog-target"
                        type="number"
                        min={0}
                        step="any"
                        placeholder="100000"
                        value={p.target || ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            progress: { ...p, target: parseFloat(e.target.value) || 0 },
                          })
                        }
                        className={inp}
                      />
                    </div>

                    <div>
                      <FieldLabel
                        htmlFor="prog-current"
                        label="Current"
                        tip="Where you are right now. Update this whenever you make progress."
                      />
                      <input
                        id="prog-current"
                        type="number"
                        min={0}
                        step="any"
                        placeholder="0"
                        value={p.current || ""}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            progress: { ...p, current: parseFloat(e.target.value) || 0 },
                          })
                        }
                        className={inp}
                      />
                    </div>
                  </div>

                  {/* Slider */}
                  {p.target > 0 && (
                    <div>
                      <div className="flex justify-between items-baseline mb-3">
                        <span className="font-mono text-[0.72rem] text-muted">
                          {fmt(p.current)} {p.unit}
                        </span>
                        <span
                          className="font-mono text-[1.4rem] font-semibold tracking-[-0.05em] tabular-nums"
                          style={{
                            color:
                              percent >= 100
                                ? "var(--accent)"
                                : percent >= 60
                                ? "var(--gold)"
                                : "var(--ink)",
                          }}
                        >
                          {percent}%
                        </span>
                        <span className="font-mono text-[0.72rem] text-muted">
                          {fmt(p.target)} {p.unit}
                        </span>
                      </div>

                      {/* The actual slider */}
                      <input
                        type="range"
                        min={0}
                        max={p.target}
                        step={p.target > 1000 ? Math.round(p.target / 100) : 1}
                        value={p.current}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            progress: { ...p, current: parseFloat(e.target.value) },
                          })
                        }
                        className="buck-slider"
                        style={{ background: sliderBg }}
                        aria-label={`Progress: ${percent}% of ${fmt(p.target)} ${p.unit}`}
                      />

                      {/* Tick marks */}
                      <div className="flex justify-between mt-2">
                        {[0, 25, 50, 75, 100].map((tick) => (
                          <span key={tick} className="font-mono text-[0.6rem] text-muted">
                            {tick}%
                          </span>
                        ))}
                      </div>

                      {/* Remaining */}
                      {percent < 100 && (
                        <p className="mt-3 font-mono text-[0.72rem] text-muted">
                          {fmt(p.target - p.current)} {p.unit} remaining
                        </p>
                      )}
                      {percent >= 100 && (
                        <p className="mt-3 font-mono text-[0.72rem] text-accent">
                          Target reached.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Section 4: Options ───────────────────────────────────── */}
          <div className="row">
            <div className="cell col-span-12 pad">
              <div
                className="flex cursor-pointer items-center gap-3 select-none w-fit"
                onClick={() => setDraft({ ...draft, pinned: !draft.pinned })}
              >
                <div className={`relative h-5 w-9 flex-none border transition-all duration-150 ${draft.pinned ? "border-accent bg-accent" : "border-line-strong bg-page"}`}>
                  <span className={`absolute top-0.5 h-3.5 w-3.5 bg-white shadow-sm transition-all duration-150 ${draft.pinned ? "left-[18px]" : "left-0.5"}`} />
                </div>
                <Tip tip="Pinned goals always appear at the top of your list.">
                  <span className="text-[0.84rem] text-ink-soft">Pin to top of list</span>
                </Tip>
              </div>
            </div>
          </div>

          {/* ── Error + Submit ───────────────────────────────────────── */}
          <div className="row">
            <div className="cell col-span-12 pad-lg flex flex-col gap-4">
              {error && (
                <p role="alert" className="border border-danger/25 bg-danger-wash px-4 py-3 font-mono text-[0.82rem] text-danger">
                  {error}
                </p>
              )}
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-fill h-11 px-8 text-[0.9rem] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Add goal"}
                </button>
                <Link
                  href="/console/"
                  className="font-mono text-[0.82rem] text-muted transition-colors hover:text-ink"
                >
                  Cancel
                </Link>
              </div>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}
