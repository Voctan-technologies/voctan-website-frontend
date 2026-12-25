"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check } from "lucide-react";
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
  ["Voctan", "carries", "your", "voice", "into", { mark: ["all", "languages."] }],
];

type Art = "dots" | "wave" | "dial" | "tag";

/** Every figure here is a rule of the product, not a measurement that can drift. */
const FACTS: Array<{ value: number; unit: string; label: string; note: string; art: Art }> = [
  { value: 10, unit: "", label: "Languages", note: "Indian Languages + English", art: "dots" },
  { value: 1, unit: "voice", label: "Your Voice", note: "Voice cloning with explicit user consent", art: "wave" },
  {
    value: 30,
    unit: "d",
    label: "30-Day Data Retention",
    note: "Uploaded files and generated dubs are deleted after 30 days, unless saved.",
    art: "dial",
  },
  { value: 100, unit: "%", label: "AI Transparency", note: "AI-generated dubs are clearly identified.", art: "tag" },
];

const CODES = ALL_LANGUAGES.map((l) => l.code);

/* first letters of four scripts, then the rest as a count */
const BADGES = ["हि", "த", "বা", "తె"];
const FACT_WAVE = [0.3, 0.55, 0.85, 0.6, 1, 0.7, 0.45, 0.75, 0.35];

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

/* fewer, deeper levels: each steps in by a fifth of the largest (globals.css, .journey-terraces) */
const TERRACES = 4;

/**
 * The closing card's staircase (components/ui/Steps), in light: paper-white
 * levels rising into the top-left corner of the screen. Each level is a little
 * whiter than the one under it and casts a soft drop. They settle in one after
 * another while the statement lights up (globals.css, .terrace).
 */
function Terraces() {
  return (
    <div aria-hidden data-terraces className="journey-terraces pointer-events-none absolute inset-x-0 top-0 bottom-0">
      {Array.from({ length: TERRACES }, (_, i) => (
        <span key={i} data-terrace className="terrace gs-hide" style={{ "--i": i } as CSSProperties} />
      ))}
    </div>
  );
}

/** The small picture on each fact card; it fills as the number counts up. */
function FactArt({ art }: { art: Art }) {
  if (art === "dots")
    return (
      <span aria-hidden className="grid grid-cols-5 gap-1.25 pt-1.5">
        {CODES.map((c) => (
          <i
            key={c}
            data-dot
            data-on="1"
            className="block size-1.75 rounded-full bg-ink/10 transition-colors duration-300 data-[on=1]:bg-violet-500"
          />
        ))}
      </span>
    );
  if (art === "wave")
    return (
      <span aria-hidden className="flex h-7 items-center gap-0.75 text-violet-500">
        {FACT_WAVE.map((h, i) => (
          <i key={i} className="block w-0.75 rounded-full bg-current" style={{ height: `${h * 100}%` }} />
        ))}
      </span>
    );
  if (art === "dial")
    return (
      <svg aria-hidden viewBox="0 0 32 32" className="size-8 flex-none">
        <circle cx="16" cy="16" r="13" fill="none" strokeWidth="2.5" className="stroke-ink/10" />
        <circle
          data-arc
          cx="16"
          cy="16"
          r="13"
          fill="none"
          strokeWidth="2.5"
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={0}
          transform="rotate(-90 16 16)"
          className="stroke-violet-500"
        />
        <line data-hand x1="16" y1="16" x2="16" y2="9" strokeWidth="2.2" strokeLinecap="round" className="stroke-ink" />
        <circle cx="16" cy="16" r="1.9" className="fill-ink" />
      </svg>
    );
  return (
    <span
      aria-hidden
      className="mt-1 inline-flex flex-none items-center gap-1 rounded-full whitespace-nowrap border border-violet-200 bg-violet-50 p-1 font-mono text-[10px] sm:pr-2 sm:pl-1.5 leading-none text-violet-700"
    >
      <Check className="size-3" strokeWidth={2.5} />
      <span className="hidden sm:inline">AI-dubbed</span>
    </span>
  );
}

/* the fixed nav covers the top of the screen down to about here */
const NAV_CLEAR = 80;

/**
 * Where the section holds still: centred on the screen, unless that would put
 * its first line behind the fixed nav (a short screen, or a section taller than
 * it). Then its content is centred in the space under the nav instead.
 */
function pinStart(el: HTMLElement) {
  const h = window.innerHeight;
  const pad = parseFloat(getComputedStyle(el).paddingTop);
  let at = (h - el.offsetHeight) / 2;
  let start = "center center";
  if (el.offsetHeight > h || at + pad < NAV_CLEAR) {
    const inner = el.querySelector<HTMLElement>("[data-content]")?.offsetHeight ?? 0;
    at = Math.round(NAV_CLEAR + Math.max(0, (h - NAV_CLEAR - inner) / 2) - pad);
    start = `top ${at}px`;
  }
  // the terraces reach up to the top of the screen while the section holds still
  el.querySelector<HTMLElement>("[data-terraces]")?.style.setProperty("top", `${-Math.round(at)}px`);
  return start;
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
      const facts = gsap.utils.toArray<HTMLElement>("[data-fact]");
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
          // the section keeps the page's usual spacing and holds still once it is centred
          start: () => pinStart(el),
          end: "+=190%",
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => show(self.progress),
        },
      });
      liveRing(el, () => stateAt(tl.scrollTrigger?.progress ?? 0));
      // the staircase settles in, largest level first, while the words light up
      tl.fromTo(
        terraces,
        { autoAlpha: 0, x: -40, y: -40 },
        { autoAlpha: 1, x: 0, y: 0, duration: 0.7, stagger: 0.3 },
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
      tl.addLabel("facts", ">-0.05").fromTo(
        facts,
        { autoAlpha: 0, y: 28 },
        { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.12 },
        "facts",
      );
      // each card counts up as it arrives, and its picture fills with the number
      facts.forEach((card, i) => {
        const num = card.querySelector<HTMLElement>("[data-num]");
        if (!num) return;
        const to = Number(num.dataset.num);
        const dots = card.querySelectorAll<HTMLElement>("[data-dot]");
        const arc = card.querySelector<SVGElement>("[data-arc]");
        const hand = card.querySelector<SVGElement>("[data-hand]");
        const box = { v: 0 };
        tl.to(
          box,
          {
            v: to,
            duration: 0.75,
            onUpdate: () => {
              const v = Math.round(box.v);
              num.textContent = String(v);
              dots.forEach((d, k) => (d.dataset.on = k < v ? "1" : "0"));
              if (arc) arc.style.strokeDashoffset = String(1 - box.v / to);
              hand?.setAttribute("transform", `rotate(${(box.v / to) * 360} 16 16)`);
            },
          },
          `facts+=${0.1 + i * 0.12}`,
        );
      });
      tl.to({}, { duration: 0.5 });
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
      className="relative gutter section-y"
    >
      <Terraces />
      <div data-content className="relative mx-auto w-full max-w-page">
        <div className="max-w-[640px]">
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
                        {/* a brush stroke under the words, clear of the descenders; the mask path draws it in */}
                        <svg
                          aria-hidden
                          viewBox="0 0 300 16"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute top-[calc(100%-0.04em)] left-[-0.02em] h-[0.34em] w-[calc(100%+0.04em)] overflow-visible"
                        >
                          <defs>
                            <linearGradient id="journey-ink" x1="0" x2="1" y1="0" y2="0">
                              <stop offset="0" stopColor="#888dda" />
                              <stop offset="1" stopColor="#5d60a2" />
                            </linearGradient>
                            <mask id="journey-mark" maskUnits="userSpaceOnUse" x="-4" y="-4" width="308" height="24">
                              <path
                                data-underline
                                d="M0 12.6C90 10.6 190 8.6 300 7.2"
                                fill="none"
                                stroke="#fff"
                                strokeWidth="10"
                                pathLength={1}
                                strokeDasharray="1 1"
                                strokeDashoffset={0}
                              />
                            </mask>
                          </defs>
                          <path
                            d="M3 10.8C80 7.6 190 5.8 296 6.6C298.6 6.7 298.6 7.9 296.2 8C190 10.6 90 14 5 14.2C2.2 14.4 0.8 11.2 3 10.8Z"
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

          <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-4">
            {FACTS.map((f) => (
              <li
                key={f.label}
                data-fact
                className="gs-hide flex flex-col rounded-[20px] border border-ink/[0.07] bg-white/80 p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_18px_36px_-28px_rgb(31_30_38/0.4)] backdrop-blur-sm sm:px-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="h-display text-h3 text-ink">
                    <span data-num={f.value}>{f.value}</span>
                    {f.unit ? <span className="ml-1 text-[0.5em] text-muted">{f.unit}</span> : null}
                  </p>
                  <FactArt art={f.art} />
                </div>
                <p className="mt-3 text-base font-medium text-ink sm:mt-4">{f.label}</p>
                {/* short phones keep the number, label and picture, so the pinned view fits under the nav */}
                <p className="mt-1 text-sm text-muted [@media(max-width:639px)_and_(max-height:760px)]:hidden">
                  {f.note}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <p className="sr-only">Supported Languages: {ALL_LANGUAGES.map((l) => l.name).join(", ")}.</p>
      </div>
    </section>
  );
}
