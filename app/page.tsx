import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { InstallButton } from "@/components/install-button";
import { ScrollReveal } from "@/components/scroll-reveal";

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
    desc: "No deadline. Just a place to keep it so it does not disappear.",
    examples: ["Write a short story", "See the northern lights", "Learn a new language"],
  },
  {
    id: "life",
    label: "Life goal",
    desc: "The ones that define a decade or shape who you become.",
    examples: ["Own a home", "Build something people use", "Live abroad for a year"],
  },
  {
    id: "milestone",
    label: "Milestone",
    desc: "A fixed occasion or age. The kind you only get one shot at.",
    examples: ["30th birthday trip", "Wedding anniversary dive", "First marathon at 40"],
  },
];

const features = [
  { num: "01", title: "Four time horizons", body: "This year, Someday, Life goal, Milestone. Everything fits — the impulsive idea and the decade-long plan." },
  { num: "02", title: "Eight categories", body: "Explore, Create, Connect, Learn, Health, Career, Family, Everyday. Tag and filter without overcomplicating." },
  { num: "03", title: "Progress notes", body: "Add timestamped notes to any goal. Document the attempt, not just the finish." },
  { num: "04", title: "Four statuses", body: "Planned, In progress, Completed, Dropped. Dropped is not failure — it is honesty." },
  { num: "05", title: "Calendar view", body: "See goals and completions on a month grid. Navigate any month in any year." },
  { num: "06", title: "Priority + pins", body: "High, Medium, Low. Pin the ones that belong at the top. The rest stay in order." },
  { num: "07", title: "Offline-first", body: "Install as a PWA and use it with no signal. Everything is in IndexedDB on this device." },
  { num: "08", title: "JSON backup", body: "Export a full snapshot. Restore it in any browser that runs Buck. No account needed ever." },
];

/* Logos that symbolise the kind of tech Buck is built against:
   open web stack, no server, no cloud. SVG paths from Simple Icons. */
const techStack = [
  {
    name: "Next.js",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.572 0c-.176 0-.31.001-.358.007a19.76 19.76 0 0 1-.364.033C7.443.346 4.25 2.185 2.228 5.012a11.875 11.875 0 0 0-2.119 5.243c-.096.659-.108.854-.108 1.747s.012 1.089.108 1.748c.652 4.506 3.86 8.292 8.209 9.695.779.25 1.6.422 2.534.525.363.04 1.935.04 2.299 0 1.611-.178 2.977-.577 4.323-1.264.207-.106.247-.134.219-.158-.02-.013-.9-1.193-1.955-2.62l-1.919-2.592-2.404-3.558a338.739 338.739 0 0 0-2.422-3.556c-.009-.002-.018 1.579-.023 3.51-.007 3.38-.01 3.515-.052 3.595a.426.426 0 0 1-.206.214c-.075.037-.14.044-.495.044H7.81l-.108-.068a.438.438 0 0 1-.157-.171l-.05-.106.006-4.703.007-4.705.072-.092a.645.645 0 0 1 .174-.143c.096-.047.134-.051.54-.051.478 0 .558.018.682.154.035.038 1.337 1.999 2.895 4.361a10760.433 10760.433 0 0 0 4.735 7.17l1.9 2.879.096-.063a12.317 12.317 0 0 0 2.466-2.163 11.944 11.944 0 0 0 2.824-6.134c.096-.66.108-.854.108-1.748 0-.893-.012-1.088-.108-1.747-.652-4.506-3.859-8.292-8.208-9.695a12.597 12.597 0 0 0-2.499-.523A33.119 33.119 0 0 0 11.573 0zm4.069 7.217c.347 0 .408.005.486.047a.473.473 0 0 1 .237.277c.018.06.023 1.365.018 4.304l-.006 4.218-.744-1.14-.746-1.14v-3.066c0-1.982.01-3.097.023-3.15a.478.478 0 0 1 .233-.296c.096-.05.13-.054.5-.054z"/></svg>`,
  },
  {
    name: "TypeScript",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z"/></svg>`,
  },
  {
    name: "IndexedDB",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 4.24 2 7v10c0 2.76 4.48 5 10 5s10-2.24 10-5V7c0-2.76-4.48-5-10-5zm0 2c4.42 0 8 1.79 8 3s-3.58 3-8 3-8-1.79-8-3 3.58-3 8-3zm8 13c0 1.21-3.58 3-8 3s-8-1.79-8-3v-2.23C5.61 15.78 8.67 16.5 12 16.5s6.39-.72 8-1.73V17zm0-5c0 1.21-3.58 3-8 3s-8-1.79-8-3v-2.23C5.61 10.78 8.67 11.5 12 11.5s6.39-.72 8-1.73V12z"/></svg>`,
  },
  {
    name: "PWA",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 2.1L11.57 14H8.5l1.5-4H6.5l-4 12h5l1.5-4.5L10.5 22H22l-6.5-10 2.5-2-2.5-7.9zM5.5 6l-3 9h2l1-3h3l-1 3h2l3-9h-2l-1 3H7.5l1-3H5.5z"/></svg>`,
  },
  {
    name: "Tailwind CSS",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z"/></svg>`,
  },
  {
    name: "Vercel",
    svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 22.525H0l12-21.05 12 21.05z"/></svg>`,
  },
];

/* ─── Page ──────────────────────────────────────────────────────────────── */

export default function Home() {
  return (
    <div className="min-h-dvh bg-page">
      <a href="#hero-title" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-page">
        Skip to content
      </a>

      <div className="frame">

        {/* ═══ NAV ═══════════════════════════════════════════════════════ */}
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

        {/* ═══ HERO ═══════════════════════════════════════════════════════ */}
        <section aria-labelledby="hero-title" className="row">

          {/* Copy — 8 cols */}
          <div className="cell col-span-12 sm:col-span-8 pad-lg" style={{ minHeight: "24rem" }}>
            <div className="hero-logo mb-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/buck.svg" alt="Buck" width={52} height={52} style={{ display: "block" }} />
            </div>
            <p className="kicker hero-logo">Private - Offline - No account</p>
            <h1 id="hero-title" className="display hero-h1 mt-4 text-[clamp(2.8rem,7vw,5.2rem)]">
              The list for the life you actually want.
            </h1>
            <p className="lede hero-lede mt-5">
              Not a task manager. Not a habit tracker. A quiet place for the trips, ideas, and moments you do not want to forget.
            </p>
            <div className="hero-ctas mt-8 flex flex-wrap">
              <InstallButton className="btn-fill">Install Buck</InstallButton>
              <Link href="/console/" prefetch={false} className="btn-line -ml-px">
                Open in browser
              </Link>
            </div>
          </div>

          {/* Aside — 4 cols: 3 stat cells */}
          <aside className="cell col-span-12 sm:col-span-4 hero-aside flex flex-col max-sm:hidden" aria-label="Storage facts">
            <div className="cell-anim-1 flex flex-1 flex-col justify-between border-b border-line pad cell-hover">
              <p className="kicker">Storage</p>
              <div>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.2vw,1.8rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>IndexedDB</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">On this origin only</p>
              </div>
            </div>
            <div className="cell-anim-2 flex flex-1 flex-col justify-between border-b border-line pad cell-hover">
              <p className="kicker">Account</p>
              <div>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.2vw,1.8rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>None</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">Zero signup ever</p>
              </div>
            </div>
            <div className="cell-anim-3 flex flex-1 flex-col justify-between pad cell-hover">
              <p className="kicker">Sync</p>
              <div>
                <p className="stat-num mt-5 text-[clamp(1.4rem,2.2vw,1.8rem)] font-semibold leading-[1.1] tracking-[-0.05em]">
                  <span>You export it</span>
                </p>
                <p className="mt-1.5 font-mono text-[0.72rem] text-muted">JSON backup anytime</p>
              </div>
            </div>
          </aside>
        </section>

        <ScrollReveal>

          {/* ═══ TECH LOGOS ═════════════════════════════════════════════ */}
          <section aria-label="Built on" className="row">
            <div className="cell col-span-12 sm:col-span-3 pad flex flex-col justify-center">
              <p className="kicker">Built on</p>
              <p className="mt-2 text-[0.88rem] text-ink-soft leading-snug">Open web standards. No server. No SDK.</p>
            </div>
            <div className="cell col-span-12 sm:col-span-9 pad reveal">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
                {techStack.map((t) => (
                  <div
                    key={t.name}
                    title={t.name}
                    className="flex items-center gap-2 text-muted transition-colors hover:text-ink-soft"
                    style={{ width: "1.3rem", height: "1.3rem" }}
                  >
                    <span
                      className="block w-full h-full"
                      dangerouslySetInnerHTML={{ __html: t.svg }}
                      aria-label={t.name}
                      role="img"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ═══ FOUR HORIZONS ══════════════════════════════════════════ */}
          <section id="horizons" aria-labelledby="horizons-title">
            <div className="row">
              <div className="cell col-span-12 sm:col-span-6 pad-lg reveal">
                <h2 id="horizons-title" className="display text-[clamp(2rem,3.5vw,3rem)]">
                  Four ways to hold a plan.
                </h2>
              </div>
              <div className="cell col-span-12 sm:col-span-6 flex items-end pad reveal max-sm:hidden">
                <p className="text-[0.88rem] text-ink-soft leading-relaxed max-w-[34ch]">
                  A bucket list is not just one kind of thing. This year is different from someday. A milestone is not the same as a life goal.
                </p>
              </div>
            </div>
            <div className="row reveal-stagger">
              {horizons.map((h) => (
                <div key={h.id} className="cell col-span-12 sm:col-span-6 lg:col-span-3 pad-lg cell-hover">
                  <p className="kicker">{h.label}</p>
                  <p className="mt-3 text-[0.95rem] font-semibold tracking-[-0.03em]">{h.desc}</p>
                  <ul className="mt-4 space-y-1.5">
                    {h.examples.map((ex) => (
                      <li key={ex} className="flex items-start gap-2">
                        <span className="mt-[0.35rem] flex-none w-1 h-1 bg-accent" aria-hidden="true" />
                        <span className="font-mono text-[0.78rem] text-muted leading-snug">{ex}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* ═══ FEATURES ═══════════════════════════════════════════════ */}
          <section id="features" aria-labelledby="features-title">
            <div className="row">
              <div className="cell col-span-12 sm:col-span-7 pad-lg reveal">
                <h2 id="features-title" className="display text-[clamp(1.9rem,3.2vw,2.9rem)] max-w-[22ch]">
                  Built to hold a plan without turning it into a race.
                </h2>
              </div>
              <div className="cell col-span-12 sm:col-span-5 flex flex-col justify-end pad reveal max-sm:hidden">
                <p className="text-[0.88rem] leading-relaxed text-ink-soft max-w-[32ch]">
                  Eight features. Each one earns its place.
                </p>
              </div>
            </div>
            <div className="row reveal-stagger">
              {features.map((f) => (
                <article key={f.num} className="cell col-span-6 lg:col-span-3 feature-cell pad">
                  <p className="feature-num font-mono text-[0.65rem] text-muted tracking-[0.1em] transition-colors duration-200">{f.num}</p>
                  <h3 className="mt-3 text-[0.95rem] font-semibold tracking-[-0.03em]">{f.title}</h3>
                  <p className="mt-1.5 text-[0.86rem] leading-relaxed text-ink-soft">{f.body}</p>
                </article>
              ))}
            </div>
          </section>

          {/* ═══ CTA ════════════════════════════════════════════════════ */}
          <section aria-labelledby="cta-title" className="row">
            <div className="cell col-span-12 sm:col-span-8 pad-lg reveal">
              <h2 id="cta-title" className="display text-[clamp(2rem,3.8vw,3.2rem)] max-w-[18ch]">
                Keep the list where you already are.
              </h2>
              <p className="lede mt-4">
                Free in the browser. Install it for home screen access. No account ever.
              </p>
              <div className="mt-8 flex flex-wrap">
                <InstallButton className="btn-fill">Install Buck</InstallButton>
                <Link href="/console/" prefetch={false} className="btn-line -ml-px">
                  Open in browser
                </Link>
              </div>
            </div>
            <div className="cell col-span-12 sm:col-span-4 pad-lg flex flex-col justify-between reveal max-sm:hidden">
              <p className="kicker">The rule</p>
              <p className="text-[1.15rem] font-medium leading-snug tracking-[-0.04em]">
                Some plans are a long way off. They still deserve a place.
              </p>
            </div>
          </section>

        </ScrollReveal>

        {/* ═══ FOOTER ═════════════════════════════════════════════════════ */}
        <footer className="row">
          <div className="cell col-span-6 flex items-center px-5" style={{ minHeight: "3.5rem" }}>
            <Brand />
          </div>
          <div className="cell col-span-6 flex items-center justify-end px-5" style={{ minHeight: "3.5rem" }}>
            <Link href="/console/" prefetch={false} className="font-mono text-[0.78rem] text-muted transition-colors hover:text-ink">
              Open your list
            </Link>
          </div>
        </footer>

      </div>
    </div>
  );
}
