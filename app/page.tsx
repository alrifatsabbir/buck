import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { InstallButton } from "@/components/install-button";
import { ScrollReveal } from "@/components/scroll-reveal";

export const metadata: Metadata = {
  title: "Buck — Private bucket list on your device",
  description:
    "A private, offline-ready bucket list. No account. No server. Your goals stay in IndexedDB on your device.",
};

const features = [
  {
    num: "01",
    title: "Private by design",
    body: "Every goal lives in IndexedDB on this device. No account, no server, no telemetry of any kind.",
  },
  {
    num: "02",
    title: "Works offline",
    body: "Install Buck as a PWA and open your list with no signal. It works the same as online.",
  },
  {
    num: "03",
    title: "Calendar view",
    body: "See goals and completions on a month grid. Navigate forward and back at will.",
  },
  {
    num: "04",
    title: "Priority and pins",
    body: "Mark High, Medium, or Low. Pin the ones you want at the top of the list.",
  },
  {
    num: "05",
    title: "Progress notes",
    body: "Add timestamped notes to any goal and keep the whole story in one place.",
  },
  {
    num: "06",
    title: "Backup and restore",
    body: "Export a JSON snapshot. Restore it in any browser that can run Buck.",
  },
];

const steps = [
  {
    num: "01",
    title: "Name one idea",
    body: "A trip, a recipe, an afternoon. Write it down and leave it here.",
  },
  {
    num: "02",
    title: "It stays put",
    body: "The list lives in this browser. No cloud, no account. Just you and the page.",
  },
  {
    num: "03",
    title: "Come back later",
    body: "Mark it done, write what happened, pin what matters. No streak, no score.",
  },
];

export default function Home() {
  return (
    <div className="min-h-dvh bg-page">
      {/* Skip link */}
      <a
        href="#hero-title"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-page"
      >
        Skip to content
      </a>

      <div className="frame">

        {/* ═══════════════════════════════════════════════════════════════
            NAV
        ═══════════════════════════════════════════════════════════════ */}
        <header className="row">
          {/* Logo */}
          <div className="cell col-span-5 sm:col-span-4 flex items-center px-5 h-14 hero-logo">
            <Brand />
          </div>

          {/* Nav links + CTAs */}
          <nav
            aria-label="Site navigation"
            className="cell col-span-7 sm:col-span-8 nav-anim flex items-stretch justify-end"
          >
            <a
              href="#features"
              className="hidden h-full items-center border-l border-line px-5 text-[0.84rem] text-muted transition-colors duration-150 hover:bg-surface hover:text-ink lg:inline-flex"
            >
              Features
            </a>
            <Link
              href="/console/"
              prefetch={false}
              className="hidden h-full items-center border-l border-line px-5 text-[0.84rem] text-muted transition-colors duration-150 hover:bg-surface hover:text-ink md:inline-flex"
            >
              App
            </Link>
            <InstallButton className="btn-line h-full min-h-14 rounded-none border-0 border-l border-line px-4 sm:px-5 text-[0.84rem] text-muted hover:text-ink hover:bg-surface">
              Install
            </InstallButton>
            <Link
              href="/console/"
              prefetch={false}
              className="btn-fill h-full min-h-14 rounded-none border-0 px-5 sm:px-6 text-[0.84rem]"
            >
              Open Buck
            </Link>
          </nav>
        </header>

        {/* ═══════════════════════════════════════════════════════════════
            HERO
        ═══════════════════════════════════════════════════════════════ */}
        <main>
          <section aria-labelledby="hero-title" className="row">

            {/* Hero copy — 8 cols on sm+, full width on mobile */}
            <div className="cell col-span-12 sm:col-span-8 pad-lg" style={{ minHeight: "22rem" }}>

              {/* Buck logo mark — prominent in hero */}
              <div className="hero-logo mb-5 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/buck.svg"
                  alt="Buck mark"
                  width={44}
                  height={44}
                  style={{ display: "block" }}
                />
              </div>

              <p className="kicker hero-logo">On this device - Offline - No account</p>

              <h1
                id="hero-title"
                className="display hero-h1 mt-5 text-[clamp(2.6rem,6.5vw,5rem)]"
              >
                Your bucket list stays on your device.
              </h1>

              <p className="lede hero-lede mt-5">
                Keep the plans that do not belong in a productivity app. No cloud. No expiry. Nobody else in the room.
              </p>

              <div className="hero-ctas mt-8 flex flex-wrap">
                <InstallButton className="btn-fill">Install Buck</InstallButton>
                <Link
                  href="/console/"
                  prefetch={false}
                  className="btn-line -ml-px"
                >
                  Open without installing
                </Link>
              </div>
            </div>

            {/* Hero sidebar — 4 cols: 3 stat cells stacked */}
            <aside
              className="cell col-span-12 sm:col-span-4 hero-aside flex flex-col max-sm:hidden"
              aria-label="How Buck stores your list"
            >
              <div className="cell-anim-1 flex flex-1 flex-col justify-between border-b border-line pad cell-hover">
                <p className="kicker">Storage</p>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>IndexedDB</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">On this origin only</p>
              </div>
              <div className="cell-anim-2 flex flex-1 flex-col justify-between border-b border-line pad cell-hover">
                <p className="kicker">Account</p>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>None</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">Zero signup required</p>
              </div>
              <div className="cell-anim-3 flex flex-1 flex-col justify-between pad cell-hover">
                <p className="kicker">Sync</p>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.4vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>You export it</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">JSON backup anytime</p>
              </div>
            </aside>
          </section>

          <ScrollReveal>

            {/* ═══════════════════════════════════════════════════════════
                SAMPLE LIST STRIP
            ═══════════════════════════════════════════════════════════ */}
            <section aria-label="Sample list items" className="row reveal-stagger">

              <div className="cell col-span-12 sm:col-span-3 pad">
                <p className="kicker">In practice</p>
                <p className="mt-3 text-[1rem] font-medium tracking-[-0.03em]">
                  What it looks like in use
                </p>
              </div>

              {[
                { title: "See the northern lights", tag: "Explore", state: "Planned" },
                { title: "Learn a family recipe", tag: "Everyday", state: "In progress" },
                { title: "Write a letter I never sent", tag: "Connect", state: "Pinned" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="cell col-span-12 sm:col-span-3 pad cell-hover"
                >
                  <p className="kicker">{item.state}</p>
                  <p className="mt-3 text-[0.95rem] font-medium leading-snug tracking-[-0.03em]">
                    {item.title}
                  </p>
                  <p className="mt-2 font-mono text-[0.72rem] text-muted">{item.tag}</p>
                </div>
              ))}
            </section>

            {/* ═══════════════════════════════════════════════════════════
                FEATURES
            ═══════════════════════════════════════════════════════════ */}
            <section id="features" aria-labelledby="features-title">

              {/* Section heading */}
              <div className="row">
                <div className="cell col-span-12 sm:col-span-7 pad-lg reveal">
                  <h2
                    id="features-title"
                    className="display text-[clamp(1.9rem,3.2vw,2.9rem)] max-w-[22ch]"
                  >
                    Built to hold a plan without turning it into a race.
                  </h2>
                </div>
                <div className="cell col-span-12 sm:col-span-5 flex flex-col justify-end pad max-sm:hidden reveal">
                  <p className="text-[0.88rem] leading-relaxed text-ink-soft max-w-[32ch]">
                    Six tools, each doing one thing. Nothing you did not ask for.
                  </p>
                </div>
              </div>

              {/* Feature grid: 6 cells, 4-col each at lg, 6-col at sm, full at xs */}
              <div className="row reveal-stagger">
                {features.map((f) => (
                  <article
                    key={f.num}
                    className="cell col-span-6 sm:col-span-6 lg:col-span-4 feature-cell pad"
                  >
                    <p className="feature-num font-mono text-[0.65rem] text-muted tracking-[0.1em] transition-colors duration-200">
                      {f.num}
                    </p>
                    <h3 className="mt-3 text-[0.95rem] font-semibold tracking-[-0.03em]">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-[0.86rem] leading-relaxed text-ink-soft">
                      {f.body}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════
                HOW IT WORKS
            ═══════════════════════════════════════════════════════════ */}
            <section aria-labelledby="steps-title">
              <div className="row">

                {/* Left: heading */}
                <div className="cell col-span-12 sm:col-span-5 pad-lg reveal">
                  <h2
                    id="steps-title"
                    className="display text-[clamp(1.9rem,3vw,2.7rem)]"
                  >
                    Start with one thing. The list grows from there.
                  </h2>
                </div>

                {/* Right: steps */}
                <div className="cell col-span-12 sm:col-span-7 reveal-stagger flex flex-col">
                  {steps.map((s, i) => (
                    <div
                      key={s.num}
                      className={`pad cell-hover flex gap-5 items-start${
                        i < steps.length - 1 ? " border-b border-line" : ""
                      }`}
                    >
                      <span className="font-mono text-[0.65rem] text-muted pt-0.5 flex-none w-5 tabular-nums">
                        {s.num}
                      </span>
                      <div>
                        <h3 className="text-[1rem] font-semibold tracking-[-0.03em]">
                          {s.title}
                        </h3>
                        <p className="mt-1.5 text-[0.88rem] leading-relaxed text-ink-soft">
                          {s.body}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ═══════════════════════════════════════════════════════════
                CTA
            ═══════════════════════════════════════════════════════════ */}
            <section aria-labelledby="cta-title" className="row">

              <div className="cell col-span-12 sm:col-span-8 pad-lg reveal">
                <h2
                  id="cta-title"
                  className="display text-[clamp(2rem,3.8vw,3.2rem)] max-w-[18ch]"
                >
                  Keep the list where you already are.
                </h2>
                <p className="lede mt-4">
                  Free to use in the browser. Install it if you want it on the home screen.
                </p>
                <div className="mt-8 flex flex-wrap">
                  <InstallButton className="btn-fill">Install Buck</InstallButton>
                  <Link
                    href="/console/"
                    prefetch={false}
                    className="btn-line -ml-px"
                  >
                    Open in browser
                  </Link>
                </div>
              </div>

              <div className="cell col-span-12 sm:col-span-4 pad-lg flex flex-col justify-between reveal max-sm:hidden">
                <p className="kicker">Belief</p>
                <p className="text-[1.2rem] font-medium leading-snug tracking-[-0.04em]">
                  Some plans are a long way off. They still deserve a place.
                </p>
              </div>
            </section>

          </ScrollReveal>
        </main>

        {/* ═══════════════════════════════════════════════════════════════
            FOOTER
        ═══════════════════════════════════════════════════════════════ */}
        <footer className="row">
          <div
            className="cell col-span-6 flex items-center px-5"
            style={{ minHeight: "3.5rem" }}
          >
            <Brand />
          </div>
          <div
            className="cell col-span-6 flex items-center justify-end px-5"
            style={{ minHeight: "3.5rem" }}
          >
            <Link
              href="/console/"
              prefetch={false}
              className="font-mono text-[0.78rem] text-muted transition-colors duration-150 hover:text-ink"
            >
              Open your list
            </Link>
          </div>
        </footer>

      </div>
    </div>
  );
}
