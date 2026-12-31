"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type CSSProperties } from "react";
import { liveRing, ringData, setRing, type RingState } from "@/components/motion/ringBus";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES } from "@/lib/languages";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/* a picture always stays on the line of the word it follows */
type Piece = string | { word: string; scripts: true } | { mark: string[] };

/** The statement: two quiet lines that set it up, then the line that answers them. */
const LINES: Piece[][] = [
  ["India", "speaks", "in", { word: "many", scripts: true }, "languages."],
  ["Digital", "content", "should", "too."],
  ["Voctan", "carries", "your", "voice", "into", { mark: ["ten", "languages."] }],
];

/** Three numbers under it. Only what is true today: no user counts, nothing that differs from plan to plan. */
const METRICS = [
  { value: ALL_LANGUAGES.length, unit: "", label: "Languages" },
  { value: 1, unit: "", label: "Voice, your own" },
  { value: 100, unit: "%", label: "With consent" },
];

const CODES = ALL_LANGUAGES.map((l) => l.code);

/* first letters of four scripts, then the rest as a count */
const BADGES = ["हि", "த", "বা", "తె"];

/**
 * Script badges the height of a capital, set in the line. The box holds no text
 * of its own, so its baseline is its bottom edge and it centres on the capitals.
 */
function ScriptBadges() {
  return (
    <span
      aria-hidden
      data-word
      className="relative mx-[0.04em] inline-block h-[0.8em] w-[3.04em] align-[-0.04em] text-[1.15em] sm:text-[1em]"
    >
      <span className="absolute inset-0 flex">
        {BADGES.map((b, i) => (
          <span
            key={b}
            className={cn(
              "grid size-[0.8em] flex-none place-items-center rounded-full border-[0.045em] border-page bg-white shadow-[0_6px_14px_-8px_rgb(31_30_38/0.45)]",
              i > 0 && "ml-[-0.24em]",
            )}
          >
            <span className="font-sans text-[0.32em] leading-none font-semibold tracking-normal text-ink normal-case">
              {b}
            </span>
          </span>
        ))}
        <span className="charcoal ml-[-0.24em] grid size-[0.8em] flex-none place-items-center rounded-full border-[0.045em] border-page">
          <span className="font-mono text-[0.26em] leading-none font-medium tracking-normal">+6</span>
        </span>
      </span>
    </span>
  );
}

/* as many as on the dub page (components/dub/WorkPage) */
const TERRACES = 6;

/**
 * The dub page's staircase, the same drawing in the other corner (the ring has
 * the right side): paper-white levels rising into the top left of the screen
 * (globals.css, .corner-terraces). They settle in one after another as the page
 * takes hold, and are all there before the statement is half lit.
 */
function Terraces() {
  return (
    <div aria-hidden className="corner-terraces is-left pointer-events-none absolute top-0 left-0">
      {Array.from({ length: TERRACES }, (_, i) => (
        <span key={i} data-terrace className="terrace gs-hide" style={{ "--i": i } as CSSProperties} />
      ))}
    </div>
  );
}

/**
 * The page holds still while the statement lights up word by word, and the
 * ring beside it goes through the languages one at a time until all ten are lit.
 */
export function Journey() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      // how far through the languages the ring is, for a given point in the story
      const stateAt = (p: number): RingState => {
        const k = Math.min(ALL_LANGUAGES.length, Math.floor(p * 1.35 * ALL_LANGUAGES.length));
        if (k >= ALL_LANGUAGES.length) return { label: "10", sub: "languages, one voice", lit: CODES };
        const l = ALL_LANGUAGES[k];
        const count = `${String(k + 1).padStart(2, "0")} / 10`;
        return {
          label: l.native,
          sub: l.native === l.name ? count : `${l.name}, ${count}`,
          lit: CODES.slice(0, k + 1),
        };
      };
      const show = (p: number) => setRing(stateAt(p));

      const words = gsap.utils.toArray<HTMLElement>("[data-word]");
      const underline = el.querySelector<SVGPathElement>("[data-underline]");
      const terraces = gsap.utils.toArray<HTMLElement>("[data-terrace]");

      // on the way in, the ring starts at the first language
      ScrollTrigger.create({
        trigger: el,
        start: "top 52%",
        onEnter: () => show(0),
      });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        ScrollTrigger.create({
          trigger: el,
          start: "top 60%",
          onEnter: () => show(1),
          onEnterBack: () => show(1),
        });
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          // the section fills the screen, so it holds still the moment its top meets the top
          start: "top top",
          end: "+=90%",
          pin: true,
          scrub: 0.3,
          onUpdate: (self) => show(self.progress),
        },
      });
      liveRing(el, () => stateAt(tl.scrollTrigger?.progress ?? 0));
      // the staircase settles in first, largest level first, so it is whole for most of the hold
      tl.fromTo(
        terraces,
        { autoAlpha: 0, x: -24, y: -24 },
        { autoAlpha: 1, x: 0, y: 0, duration: 0.3, stagger: 0.08 },
        0,
      );
      tl.fromTo(words, { opacity: 0.13 }, { opacity: 1, duration: 0.35, stagger: 0.1 }, 0);
      if (underline)
        tl.fromTo(
          underline,
          { strokeDashoffset: 1, opacity: 0 },
          { strokeDashoffset: 0, opacity: 1, duration: 0.4 },
          ">-0.2",
        );
      // then the numbers. Only the languages count up: half of "100% with consent" would say something wrong
      tl.fromTo(
        "[data-metric]",
        { autoAlpha: 0, y: 18 },
        { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.14, ease: "power2.out" },
        ">-0.15",
      );
      const num = el.querySelector<HTMLElement>("[data-num]");
      if (num) {
        const count = { v: 0 };
        const write = () => {
          num.textContent = String(Math.round(count.v));
        };
        tl.to(count, { v: ALL_LANGUAGES.length, duration: 0.5, onUpdate: write }, "<");
      }
      tl.to({}, { duration: 0.3 });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-label="Why Voctan"
      {...ringData({
        at: "x:.75 y:.5 r:.34 rot:-110 c:1",
        m: "x:.88 y:.13 r:.36 o:.5 c:0",
        label: "10",
        sub: "languages, one voice",
        lit: "all",
      })}
      className="relative flex min-h-[100svh] items-center gutter section-y"
    >
      <Terraces />
      <div data-content className="relative mx-auto w-full max-w-page">
        <div className="max-w-[40rem]">
          <p className="text-balance">
            {LINES.map((line, li) => (
              <span
                key={li}
                className={cn(
                  "block",
                  li < LINES.length - 1
                    ? "text-h3 leading-[1.2] font-medium tracking-[-0.022em] text-muted"
                    : "mt-[0.5em] text-h2 leading-[1.08] font-semibold tracking-[-0.03em] text-ink",
                  li === 1 && "mt-[0.1em]",
                )}
              >
                {line.map((piece, i) => {
                  if (typeof piece === "string")
                    return (
                      <span key={i}>
                        <span data-word className="inline-block">
                          {piece}
                        </span>{" "}
                      </span>
                    );
                  if ("scripts" in piece)
                    return (
                      <span key={i}>
                        <span className="whitespace-nowrap">
                          <span data-word className="inline-block">
                            {piece.word}
                          </span>{" "}
                          <ScriptBadges />
                        </span>{" "}
                      </span>
                    );
                  return (
                    <span key={i}>
                      <span className="relative inline-block whitespace-nowrap">
                        {piece.mark.map((w, k) => (
                          <span key={k}>
                            {k > 0 ? " " : null}
                            <span data-word className="inline-block">
                              {w}
                            </span>
                          </span>
                        ))}
                        {/* a brush stroke that arches under the words, its middle nearest to them but clear of the descenders; the mask path draws it in */}
                        <svg
                          aria-hidden
                          viewBox="0 0 300 30"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute top-[calc(100%+0.01em)] left-[-0.02em] h-[0.6em] w-[calc(100%+0.04em)] overflow-visible"
                        >
                          <defs>
                            <linearGradient id="journey-ink" x1="0" x2="1" y1="0" y2="0">
                              <stop offset="0" stopColor="#888dda" />
                              <stop offset="1" stopColor="#5d60a2" />
                            </linearGradient>
                            <mask id="journey-mark" maskUnits="userSpaceOnUse" x="-4" y="-4" width="308" height="40">
                              <path
                                data-underline
                                d="M0 22C75 3 218 1 300 23"
                                fill="none"
                                stroke="#fff"
                                strokeWidth="18"
                                pathLength={1}
                                strokeDasharray="1 1"
                                strokeDashoffset={0}
                              />
                            </mask>
                          </defs>
                          <path
                            d="M4.6 22.8C75 7.5 216 5.5 295 23.8C297.6 24.4 298.6 22.2 296.2 21.2C220 -2.5 78 -1 3.6 19.8C1.2 20.6 2.2 23.3 4.6 22.8Z"
                            fill="url(#journey-ink)"
                            mask="url(#journey-mark)"
                          />
                        </svg>
                      </span>{" "}
                    </span>
                  );
                })}
              </span>
            ))}
          </p>

          <dl className="mt-14 flex gap-x-8 sm:gap-x-14 lg:mt-[4.5rem]">
            {METRICS.map((m) => (
              <div key={m.label} data-metric className="flex flex-col-reverse justify-end">
                <dt className="mt-2 text-caption text-muted sm:text-ui">{m.label}</dt>
                <dd className="h-display text-h2 text-ink tabular-nums">
                  {m.unit ? m.value : <span data-num>{m.value}</span>}
                  {m.unit}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="sr-only">Supported Languages: {ALL_LANGUAGES.map((l) => l.name).join(", ")}.</p>
      </div>
    </section>
  );
}
