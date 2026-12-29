"use client";

import { useEffect, useRef } from "react";

/**
 * Handles all scroll-driven and pointer-driven animations:
 *  - .reveal / .reveal-stagger  → fade+rise on viewport entry (IntersectionObserver)
 *  - .h-rule / .v-rule          → line draw on entry
 *  - .section-num               → decorative giant numbers on entry
 *  - .count-reveal              → scale pop on entry
 *  - .spotlight                 → radial gradient follows mouse (--mx / --my CSS vars)
 *
 * No external dependencies.
 */
export function ScrollReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ── IntersectionObserver for reveal classes ── */
    const revealTargets = Array.from(
      root.querySelectorAll<HTMLElement>(
        ".reveal, .reveal-stagger, .h-rule, .v-rule, .section-num, .count-reveal"
      )
    );

    if (reduced) {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("is-visible");
              io.unobserve(e.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
      );
      revealTargets.forEach((el) => io.observe(el));

      /* ── Spotlight pointer tracking ── */
      const spotlights = Array.from(
        root.querySelectorAll<HTMLElement>(".spotlight")
      );

      function handleMove(this: HTMLElement, e: MouseEvent) {
        const rect = this.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width)  * 100;
        const y = ((e.clientY - rect.top)  / rect.height) * 100;
        this.style.setProperty("--mx", `${x}%`);
        this.style.setProperty("--my", `${y}%`);
      }

      const handlers = spotlights.map((el) => {
        const fn = handleMove.bind(el);
        el.addEventListener("mousemove", fn);
        return { el, fn };
      });

      return () => {
        io.disconnect();
        handlers.forEach(({ el, fn }) => el.removeEventListener("mousemove", fn));
      };
    }
  }, []);

  return <div ref={ref}>{children}</div>;
}

/**
 * TextSwap — cycles through an array of words in-place (Mistral-style).
 * Renders as an inline element so it flows with surrounding text.
 */
export function TextSwap({
  words,
  interval = 2800,
  className = "",
}: {
  words: string[];
  interval?: number;
  className?: string;
}) {
  const ref   = useRef<HTMLSpanElement>(null);
  const idx   = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || words.length < 2) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    function cycle() {
      if (!el) return;
      /* slide current word up and out */
      el.style.transition = "opacity 0.3s ease, transform 0.3s ease";
      el.style.opacity    = "0";
      el.style.transform  = "translateY(-12px)";

      setTimeout(() => {
        if (!el) return;
        idx.current = (idx.current + 1) % words.length;
        el.textContent  = words[idx.current];
        el.style.transition = "none";
        el.style.transform  = "translateY(14px)";
        el.style.opacity    = "0";

        /* next frame: slide in */
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (!el) return;
            el.style.transition = "opacity 0.35s ease, transform 0.35s var(--ease-spring, cubic-bezier(0.16,1,0.3,1))";
            el.style.opacity    = "1";
            el.style.transform  = "translateY(0)";
          });
        });
      }, 320);

      timer.current = setTimeout(cycle, interval);
    }

    timer.current = setTimeout(cycle, interval);
    return () => { if (timer.current) clearTimeout(timer.current); };
  }, [words, interval]);

  return (
    <span
      ref={ref}
      className={className}
      style={{ display: "inline-block", willChange: "transform, opacity" }}
    >
      {words[0]}
    </span>
  );
}
