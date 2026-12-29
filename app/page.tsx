import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { InstallButton } from "@/components/install-button";
import { ScrollReveal, TextSwap } from "@/components/scroll-reveal";

export const metadata: Metadata = {
  title: "Buck — Private bucket list on your device",
  description:
    "A private, offline-ready bucket list. No account. No server. Your goals stay on your device.",
};

/* ─── Data ──────────────────────────────────────────────────────────────── */

const horizons = [
  {
    id: "this-year",
    label: "This year",
    desc: "Things you want to do before December. A trip, a habit, a first time.",
    examples: ["Run a half marathon", "Learn sourdough", "Weekend in Kyoto"],
  },
  {
    id: "someday",
    label: "Someday",
    desc: "No deadline. A place to keep it so it never disappears.",
    examples: ["Write a short story", "See the northern lights", "Learn a language"],
  },
  {
    id: "life",
    label: "Life goal",
    desc: "The kind that defines a decade or shapes who you become.",
    examples: ["Own a home", "Build something people use", "Live abroad for a year"],
  },
  {
    id: "milestone",
    label: "Milestone",
    desc: "A fixed occasion. The kind you only get one shot at.",
    examples: ["30th birthday trip", "Anniversary dive", "First marathon at 40"],
  },
];

const features = [
  { num: "01", title: "Four time horizons",  body: "This year, Someday, Life goal, Milestone. Everything fits — the impulsive idea and the decade-long plan." },
  { num: "02", title: "Eight categories",    body: "Explore, Create, Connect, Learn, Health, Career, Family, Everyday. Tag and filter without overcomplicating." },
  { num: "03", title: "Progress notes",      body: "Add timestamped notes to any goal. Document the attempt, not just the finish." },
  { num: "04", title: "Four statuses",       body: "Planned, In progress, Completed, Dropped. Dropped is not failure — it is honesty." },
  { num: "05", title: "Calendar view",       body: "See goals and completions on a month grid. Navigate any month." },
  { num: "06", title: "Priority and pins",   body: "High, Medium, Low. Pin the ones that belong at the top." },
  { num: "07", title: "Offline-first PWA",   body: "Install and use it with no signal. Everything lives in IndexedDB on this device." },
  { num: "08", title: "JSON backup",         body: "Export a full snapshot. Restore it in any browser. No account needed ever." },
];

/* ─── Inline SVG decorations ─────────────────────────────────────────────── */

/** Sparse dot-grid pattern — renders as a large SVG background texture */
function DotGrid() {
  return (
    <svg
      className="vec-deco"
      style={{ width: "100%", height: "100%", top: 0, left: 0 }}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id="dot-grid" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dot-grid)" />
    </svg>
  );
}

/** Diagonal hash lines — section texture */
function HashLines({ id = "hash" }: { id?: string }) {
  return (
    <svg
      className="vec-deco"
      style={{ width: "100%", height: "100%", top: 0, left: 0 }}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={id} x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M-2 18L18-2M-2 10L10-2M6 18L18 6" stroke="currentColor" strokeWidth="0.6" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Cross / plus grid marks */
function CrossGrid({ id = "cross" }: { id?: string }) {
  return (
    <svg
      className="vec-deco"
      style={{ width: "100%", height: "100%", top: 0, left: 0 }}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern id={id} x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M20 16v8M16 20h8" stroke="currentColor" strokeWidth="0.7" strokeLinecap="round" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

/** Concentric arc ornament for CTA section */
function ArcOrnament() {
  return (
    <svg
      className="vec-deco"
      style={{ width: "280px", height: "280px", bottom: "-40px", right: "-40px", opacity: 0.06 }}
      viewBox="0 0 280 280"
      fill="none"
      aria-hidden="true"
    >
      {[40, 80, 120, 160, 200, 240].map((r) => (
        <circle key={r} cx="280" cy="280" r={r} stroke="currentColor" strokeWidth="1" />
      ))}
    </svg>
  );
}

/* ─── Page ──────────────────────────────────────────────────────────────── */

export default function Home() {
  return (
    <div className="min-h-dvh bg-page">
      <a href="#hero-title" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-page">
        Skip to content
      </a>

      <div className="frame">

        {/* ═══════════════════════════════ NAV ════════════════════════════ */}
        <header className="row">
          <div className="cell col-span-5 sm:col-span-4 flex items-center px-5 h-14 hero-logo">
            <Brand />
          </div>
          <nav aria-label="Site navigation" className="cell col-span-7 sm:col-span-8 nav-anim flex items-stretch justify-end">
            <a href="#horizons" className="hidden h-full items-center border-l border-line px-5 text-[0.84rem] text-muted transition-colors hover:bg-surface hover:text-ink lg:inline-flex">
              How it works
            </a>
            <a href="#features" className="hidden h-full items-center border-l border-line px-5 text-[0.84rem] text-muted transition-colors hover:bg-surface hover:text-ink md:inline-flex">
              Features
            </a>
            <InstallButton className="btn-line h-full min-h-14 rounded-none border-0 border-l border-line px-4 sm:px-5 text-[0.84rem] text-muted hover:bg-surface hover:text-ink">
              Install
            </InstallButton>
            <Link href="/console/" prefetch={false} className="btn-fill h-full min-h-14 rounded-none border-0 px-5 sm:px-6 text-[0.84rem]">
              Open Buck
            </Link>
          </nav>
        </header>

        {/* ═══════════════════════════════ HERO ═══════════════════════════ */}
        <section aria-labelledby="hero-title" className="row" style={{ minHeight: "clamp(26rem, 56vh, 44rem)" }}>

          {/* Copy — 8 cols */}
          <div className="cell col-span-12 sm:col-span-8 pad-xl relative overflow-hidden">
            {/* Dot grid texture behind hero copy */}
            <div className="text-ink" style={{ position: "absolute", inset: 0, opacity: 0.045 }}>
              <DotGrid />
            </div>

            <div className="relative">
              <div className="hero-logo mb-7">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/buck.svg" alt="Buck" width={48} height={48} style={{ display: "block" }} />
              </div>

              <p className="kicker hero-logo">Private - Offline - No account</p>

              {/* Headline with text-swap emphasis */}
              <h1 id="hero-title" className="display hero-h1 mt-5 text-[clamp(2.6rem,6.5vw,5rem)]">
                The list for the life{" "}
                <br className="hidden sm:block" />
                <TextSwap
                  words={["you actually want.", "you keep putting off.", "you are building.", "that belongs to you."]}
                  interval={3000}
                  className="text-accent"
                />
              </h1>

              <p className="lede hero-lede mt-6">
                Not a task manager. Not a habit tracker. A quiet place for the trips, ideas, and moments you do not want to forget.
              </p>

              <div className="hero-ctas mt-10 flex flex-wrap">
                <InstallButton className="btn-fill">Install Buck</InstallButton>
                <Link href="/console/" prefetch={false} className="btn-line -ml-px">
                  Open in browser
                </Link>
              </div>
            </div>
          </div>

          {/* Aside — 4 cols */}
          <aside className="cell col-span-12 sm:col-span-4 hero-aside flex flex-col max-sm:hidden" aria-label="Storage facts">
            <div className="cell-anim-1 flex flex-1 flex-col justify-between border-b border-line pad cell-hover spotlight">
              <p className="kicker">Storage</p>
              <div>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.2vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>IndexedDB</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">On this origin only</p>
              </div>
            </div>
            <div className="cell-anim-2 flex flex-1 flex-col justify-between border-b border-line pad cell-hover spotlight">
              <p className="kicker">Account</p>
              <div>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.2vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>None</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">Zero signup ever</p>
              </div>
            </div>
            <div className="cell-anim-3 flex flex-1 flex-col justify-between pad cell-hover spotlight">
              <p className="kicker">Sync</p>
              <div>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.2vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>You export it</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">JSON backup anytime</p>
              </div>
            </div>
          </aside>
        </section>

        <ScrollReveal>

          {/* ═══════════════════ WHAT IS A BUCKET LIST ══════════════════ */}
          <section aria-label="Concept" className="row">
            <div className="cell col-span-12 pad-xl relative overflow-hidden">
              <div className="text-ink" style={{ position: "absolute", inset: 0, opacity: 0.04 }}>
                <CrossGrid id="cross-concept" />
              </div>
              <span className="section-num" aria-hidden="true">01</span>
              <div className="relative z-10 max-w-[46rem] reveal">
                <p className="kicker">The idea</p>
                <p className="mt-5 text-[clamp(1.5rem,3vw,2.4rem)] font-medium leading-[1.2] tracking-[-0.04em]">
                  A bucket list is not one kind of thing. This year is different from someday. A milestone is not the same as a life goal.
                </p>
                <p className="mt-5 text-[1rem] leading-relaxed text-ink-soft">
                  Most apps force everything into the same list. Buck gives each horizon its own space — so a half-marathon this October and a move abroad at 40 can sit beside each other without competing.
                </p>
              </div>
            </div>
          </section>

          {/* ═══════════════════ FOUR HORIZONS ══════════════════════════ */}
          <section id="horizons" aria-labelledby="horizons-title">
            <div className="row">
              <div className="cell col-span-12 sm:col-span-5 pad-xl relative overflow-hidden reveal">
                <span className="section-num" aria-hidden="true">02</span>
                <p className="kicker relative z-10">Time horizons</p>
                <h2 id="horizons-title" className="display relative z-10 mt-4 text-[clamp(2rem,4vw,3.4rem)]">
                  Four ways to hold a plan.
                </h2>
              </div>
              <div className="cell col-span-12 sm:col-span-7 flex items-end pad reveal max-sm:hidden">
                <p className="text-[1rem] text-ink-soft leading-relaxed max-w-[38ch]">
                  Every idea gets the horizon it deserves. The impulsive idea and the decade-long plan finally belong in the same place.
                </p>
              </div>
            </div>

            {/* 4 horizon cells */}
            <div className="row reveal-stagger">
              {horizons.map((h) => (
                <div key={h.id} className="cell col-span-12 sm:col-span-6 lg:col-span-3 pad-lg cell-hover spotlight">
                  <p className="kicker">{h.label}</p>
                  <p className="mt-4 text-[0.95rem] font-semibold tracking-[-0.025em] leading-snug">
                    {h.desc}
                  </p>
                  <ul className="mt-5 space-y-2">
                    {h.examples.map((ex) => (
                      <li key={ex} className="flex items-start gap-2.5">
                        <span className="mt-[0.4rem] flex-none h-[5px] w-[5px] bg-accent" aria-hidden="true" />
                        <span className="font-mono text-[0.76rem] text-muted leading-snug">{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* ═══════════════════ DIVIDER LINE ════════════════════════════ */}
          <div className="row">
            <div className="cell col-span-12">
              <span className="h-rule" />
            </div>
          </div>

          {/* ═══════════════════ FEATURES ════════════════════════════════ */}
          <section id="features" aria-labelledby="features-title">
            <div className="row">
              <div className="cell col-span-12 sm:col-span-6 pad-xl relative overflow-hidden reveal">
                <span className="section-num" aria-hidden="true">03</span>
                <p className="kicker relative z-10">Features</p>
                <h2 id="features-title" className="display relative z-10 mt-4 text-[clamp(2rem,3.8vw,3.2rem)] max-w-[18ch]">
                  Built to hold a plan without turning it into a race.
                </h2>
              </div>
              <div className="cell col-span-12 sm:col-span-6 flex flex-col justify-end pad reveal max-sm:hidden relative overflow-hidden">
                <div className="text-ink" style={{ position: "absolute", inset: 0, opacity: 0.04 }}>
                  <HashLines id="hash-feat" />
                </div>
                <p className="relative text-[1rem] leading-relaxed text-ink-soft max-w-[34ch]">
                  Eight features. Each one earns its place. Nothing that tracks your streaks, scores your progress, or judges your pace.
                </p>
              </div>
            </div>

            {/* 8-cell feature grid: 2 cols mobile, 4 cols desktop */}
            <div className="row reveal-stagger">
              {features.map((f) => (
                <article key={f.num} className="cell col-span-6 lg:col-span-3 feature-cell pad-lg spotlight">
                  <p className="feature-num font-mono text-[0.65rem] text-muted tracking-[0.1em]">{f.num}</p>
                  <h3 className="mt-4 text-[0.95rem] font-semibold tracking-[-0.025em]">{f.title}</h3>
                  <p className="mt-2 text-[0.86rem] leading-relaxed text-ink-soft">{f.body}</p>
                </article>
              ))}
            </div>
          </section>

          {/* ═══════════════════ PRIVACY STATEMENT ══════════════════════ */}
          <section aria-labelledby="privacy-title" className="row">
            <div className="cell col-span-12 sm:col-span-7 pad-xl relative overflow-hidden reveal">
              <span className="section-num" aria-hidden="true">04</span>
              <p className="kicker relative z-10">Privacy</p>
              <h2 id="privacy-title" className="display relative z-10 mt-4 text-[clamp(2rem,3.8vw,3rem)] max-w-[22ch]">
                Your plans are yours. The browser keeps them.
              </h2>
              <p className="lede relative z-10 mt-5">
                No server ever sees your list. No account means no password to forget, no data to breach, no company to sell your goals to a marketing firm.
              </p>
            </div>
            <div className="cell col-span-12 sm:col-span-5 pad-xl flex flex-col justify-between reveal max-sm:hidden relative overflow-hidden">
              <div className="text-ink" style={{ position: "absolute", inset: 0, opacity: 0.045 }}>
                <DotGrid />
              </div>
              <div className="relative space-y-6">
                {[
                  { label: "Data sent to server", value: "0 bytes" },
                  { label: "Account required",    value: "None" },
                  { label: "Third-party SDKs",    value: "Zero" },
                  { label: "Export format",       value: "JSON" },
                ].map((row) => (
                  <div key={row.label} className="count-reveal">
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-muted">{row.label}</p>
                    <p className="mt-1 text-[1.6rem] font-semibold tracking-[-0.06em]">{row.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ═══════════════════ CTA ═════════════════════════════════════ */}
          <section aria-labelledby="cta-title" className="row">
            <div className="cell col-span-12 sm:col-span-8 pad-xl reveal">
              <h2 id="cta-title" className="display text-[clamp(2.2rem,4.5vw,3.8rem)] max-w-[16ch]">
                Keep the list where you already are.
              </h2>
              <p className="lede mt-5">
                Free in the browser. Install it for home screen access. No account. No expiry.
              </p>
              <div className="mt-10 flex flex-wrap">
                <InstallButton className="btn-fill">Install Buck</InstallButton>
                <Link href="/console/" prefetch={false} className="btn-line -ml-px">
                  Open in browser
                </Link>
              </div>
            </div>

            <div className="cell col-span-12 sm:col-span-4 pad-xl flex flex-col justify-between reveal max-sm:hidden relative overflow-hidden">
              <ArcOrnament />
              <p className="kicker relative">The rule</p>
              <p className="relative text-[1.2rem] font-medium leading-snug tracking-[-0.04em] mt-auto">
                Some plans are a long way off. They still deserve a place.
              </p>
            </div>
          </section>

        </ScrollReveal>

        {/* ═══════════════════════════════ FOOTER ═════════════════════════ */}
        <footer className="row">
          <div className="cell col-span-6 flex items-center px-5" style={{ minHeight: "3.5rem" }}>
            <Brand />
          </div>
          <div className="cell col-span-6 flex items-center justify-end px-5" style={{ minHeight: "3.5rem" }}>
            <Link href="/console/" prefetch={false} className="font-mono text-[0.78rem] text-muted transition-colors hover:text-ink ul-link">
              Open your list
            </Link>
          </div>
        </footer>

      </div>
    </div>
  );
}
