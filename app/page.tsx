import type { Metadata } from "next";
import Link from "next/link";
import { Brand } from "@/components/brand";
import { InstallButton } from "@/components/install-button";

export const metadata: Metadata = {
  title: "Buck — Private bucket list on your device",
  description:
    "A private, offline-ready bucket list. No account. No server. Your goals stay in IndexedDB on your device.",
};

const features = [
  {
    title: "Private by design",
    body: "Every goal lives in IndexedDB on this device. No account, no server, no telemetry.",
  },
  {
    title: "Works offline",
    body: "Install Buck as a PWA and open your list with no signal.",
  },
  {
    title: "Calendar view",
    body: "See goals and completions on a month grid. Move forward and back.",
  },
  {
    title: "Priority and pins",
    body: "Mark High, Medium, or Low. Pin the ones you want at the top.",
  },
  {
    title: "Progress notes",
    body: "Add timestamped notes to a goal and keep the story in one place.",
  },
  {
    title: "Backup and restore",
    body: "Export a JSON snapshot. Restore it on any browser that can run Buck.",
  },
];

const steps = [
  { title: "Add one idea", body: "A trip, a recipe, an afternoon. Name it and leave it." },
  { title: "Keep it here", body: "The list lives in this browser. Clear site data and it can still persist if you protect storage." },
  { title: "Come back later", body: "Mark it done, pin it, or write what happened. No streak. No score." },
];

export default function Home() {
  return (
    <div className="min-h-dvh bg-page">
      <a
        href="#hero-title"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-page"
      >
        Skip to content
      </a>

      <div className="frame">
        <header className="row">
          <div className="cell col-span-4 flex items-center px-5 max-sm:col-span-6 max-sm:px-4" style={{ minHeight: "3.5rem" }}>
            <Brand />
          </div>
          <nav
            aria-label="Site navigation"
            className="cell col-span-8 flex items-center justify-end gap-0 max-sm:col-span-6"
          >
            <a href="#features" className="hidden h-full items-center border-l border-line px-5 text-[0.88rem] text-ink-soft hover:bg-surface hover:text-ink md:inline-flex">
              Features
            </a>
            <Link href="/console/" prefetch={false} className="hidden h-full items-center border-l border-line px-5 text-[0.88rem] text-ink-soft hover:bg-surface hover:text-ink md:inline-flex">
              Open app
            </Link>
            <InstallButton className="btn-line h-full min-h-14 rounded-none border-0 border-l border-line px-5">
              Install
            </InstallButton>
            <Link href="/console/" prefetch={false} className="btn-fill h-full min-h-14 rounded-none px-5">
              Open Buck
            </Link>
          </nav>
        </header>

        <main>
          <section aria-labelledby="hero-title" className="row">
            <div className="cell col-span-12 pad-lg sm:col-span-8" style={{ minHeight: "22rem" }}>
              <p className="kicker">On this device · Offline · No account</p>
              <h1 id="hero-title" className="display mt-5 text-[clamp(2.75rem,7.4vw,5.6rem)]">
                Your bucket list stays on your device.
              </h1>
              <p className="lede mt-6">
                Keep the plans that do not belong in a productivity app. No cloud. No expiry. Nobody else in the room.
              </p>
              <div className="mt-8 flex flex-wrap">
                <InstallButton className="btn-fill">Install Buck</InstallButton>
                <Link href="/console/" prefetch={false} className="btn-line -ml-px">
                  Open without installing
                </Link>
              </div>
            </div>
            <aside className="cell col-span-12 flex flex-col sm:col-span-4" aria-label="How Buck stores your list">
              <div className="flex flex-1 flex-col justify-between border-b border-line pad">
                <p className="kicker">Storage</p>
                <p className="mt-6 text-[clamp(1.8rem,3vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.05em]">
                  IndexedDB on this origin
                </p>
              </div>
              <div className="flex flex-1 flex-col justify-between border-b border-line pad">
                <p className="kicker">Account</p>
                <p className="mt-6 text-[clamp(1.8rem,3vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.05em]">
                  None
                </p>
              </div>
              <div className="flex flex-1 flex-col justify-between pad">
                <p className="kicker">Sync</p>
                <p className="mt-6 text-[clamp(1.8rem,3vw,2.4rem)] font-medium leading-[1.05] tracking-[-0.05em]">
                  You export it
                </p>
              </div>
            </aside>
          </section>

          <section aria-label="Sample list" className="row">
            <div className="cell col-span-12 pad sm:col-span-3">
              <p className="kicker">List</p>
              <p className="mt-3 text-[1.15rem] font-medium tracking-[-0.03em]">What it looks like in use</p>
            </div>
            {[
              { title: "See the northern lights", tag: "Explore", state: "Planned" },
              { title: "Learn a family recipe", tag: "Everyday", state: "Notes" },
              { title: "Write a letter I never sent", tag: "Connect", state: "Pinned" },
            ].map((item) => (
              <div key={item.title} className="cell col-span-12 pad sm:col-span-3">
                <p className="kicker">{item.state}</p>
                <p className="mt-3 text-[1.05rem] font-medium leading-snug tracking-[-0.03em]">{item.title}</p>
                <p className="mt-2 text-[0.82rem] text-muted">{item.tag}</p>
              </div>
            ))}
          </section>

          <section id="features" aria-labelledby="features-title">
            <div className="row">
              <div className="cell col-span-12 pad-lg">
                <h2 id="features-title" className="display text-[clamp(1.8rem,3.4vw,3rem)] max-w-[20ch]">
                  Built to hold a plan without turning it into a race.
                </h2>
              </div>
            </div>
            <div className="row">
              {features.map((f) => (
                <article key={f.title} className="cell col-span-12 pad sm:col-span-6 lg:col-span-4">
                  <h3 className="text-[1.15rem] font-medium tracking-[-0.03em]">{f.title}</h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-soft">{f.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section aria-labelledby="use-title">
            <div className="row">
              <div className="cell col-span-12 pad-lg sm:col-span-5">
                <h2 id="use-title" className="display text-[clamp(1.8rem,3.2vw,2.8rem)]">
                  Start with one thing. The list grows from there.
                </h2>
              </div>
              <div className="cell col-span-12 sm:col-span-7">
                {steps.map((s, i) => (
                  <div
                    key={s.title}
                    className={`pad ${i < steps.length - 1 ? "border-b border-line" : ""}`}
                  >
                    <p className="kicker">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-2 text-[1.15rem] font-medium tracking-[-0.03em]">{s.title}</h3>
                    <p className="mt-1.5 text-[0.92rem] leading-relaxed text-ink-soft">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section aria-labelledby="cta-title" className="row">
            <div className="cell col-span-12 pad-lg sm:col-span-8">
              <h2 id="cta-title" className="display text-[clamp(2rem,4vw,3.4rem)] max-w-[16ch]">
                Keep the list where you already are.
              </h2>
              <p className="lede mt-4">
                Free to use in the browser. Install it if you want it on the home screen.
              </p>
              <div className="mt-8 flex flex-wrap">
                <InstallButton className="btn-fill">Install Buck</InstallButton>
                <Link href="/console/" prefetch={false} className="btn-line -ml-px">
                  Open in browser
                </Link>
              </div>
            </div>
            <div className="cell col-span-12 flex flex-col justify-end pad-lg sm:col-span-4">
              <p className="kicker">Belief</p>
              <p className="mt-4 text-[1.35rem] font-medium leading-snug tracking-[-0.04em]">
                Some plans are a long way off. They still deserve a place.
              </p>
            </div>
          </section>
        </main>

        <footer className="row">
          <div className="cell col-span-6 flex items-center px-5 max-sm:col-span-8" style={{ minHeight: "3.5rem" }}>
            <Brand />
          </div>
          <div className="cell col-span-6 flex items-center justify-end px-5 text-[0.82rem] text-muted max-sm:col-span-4">
            <Link href="/console/" prefetch={false} className="hover:text-ink">
              Open your list
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
