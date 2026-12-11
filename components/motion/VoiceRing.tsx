"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { Mark } from "@/components/site/Logo";
import { ALL_LANGUAGES } from "@/lib/languages";
import { liveState, onRing, setRing, type RingState } from "./ringBus";
import { onPage } from "@/lib/dom";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
  The voice ring: the one object that moves through the whole page.

  It starts as the dial in the hero's top-right corner. As the page scrolls
  it travels to wherever the next section asks for (a `data-ring` attribute
  on that section), turning like a wheel as it goes, and the content of the
  section is revealed around it. Sections can also change what the ring
  shows: the word in its centre, and which language names are lit. A stop
  can declare that with `data-ring-label`, `data-ring-sub` and
  `data-ring-lit` (see ringData in ringBus); the ring switches to it halfway
  through the journey there, and back again on the way up.

  Drawn on a 1000 x 1000 canvas, centre (500, 500):
  - the outer bars pulse like speech, in the logo's short-tall-medium rhythm;
  - an inner tick ring turns the other way;
  - the ten languages circle between them, each in its own script.

  Pose syntax, for `data-ring` (desktop) and `data-ring-m` (below 1024px):
    "x:.72 y:.5 r:.3 rot:-60 c:1 o:1 f:1 dx:0 dy:0"
  x, y   centre, as a fraction of the viewport (dx, dy add pixels)
  r      outer radius, as a fraction of the viewport's shorter side
  rot    turn of the dial, in degrees
  c      opacity of the centre disc and its label
  o      opacity of the whole ring
  f      opacity of the purple disc (lower it on dark backgrounds)
*/

const C = 500;
const R_FILL = 400;
const R_BARS = 408;
const R_REF = 432; // outer edge of the bars, for sizing
const N = 120;
const GROUP = [11, 24, 17];
const R_WORDS = 330;
const ANGLES = Array.from({ length: N }, (_, i) => (i / N) * Math.PI * 2);

const INNER = Array.from({ length: 96 }, (_, i) => {
  const a = (i / 96) * Math.PI * 2;
  const r0 = R_FILL - 96;
  const r1 = i % 4 === 0 ? r0 + 16 : r0 + 9;
  // rounded: the server and the browser disagree in the last digits, which React reports as a mismatch
  return [C + r0 * Math.cos(a), C + r0 * Math.sin(a), C + r1 * Math.cos(a), C + r1 * Math.sin(a)].map(
    (n) => Math.round(n * 100) / 100,
  );
});

/** Two rounds of the ten languages, evenly spaced. */
const WORDS = [...ALL_LANGUAGES, ...ALL_LANGUAGES];
const WORD_STEP = 360 / WORDS.length;
/** The bottom of the word track, left to right: a word on it stands upright. Each word is turned into place. */
const WORD_ARC = `M ${C - R_WORDS} ${C} A ${R_WORDS} ${R_WORDS} 0 0 0 ${C + R_WORDS} ${C}`;

function barEnd(i: number, extra: number) {
  const r = R_BARS + Math.max(4, GROUP[i % 3] + extra);
  return [C + r * Math.cos(ANGLES[i]), C + r * Math.sin(ANGLES[i])];
}

type Pose = {
  x: number;
  y: number;
  r: number;
  rot: number;
  c: number;
  o: number;
  f: number;
  dx: number;
  dy: number;
};
const BASE: Pose = {
  x: 0.5,
  y: 0.5,
  r: 0.3,
  rot: 0,
  c: 1,
  o: 1,
  f: 1,
  dx: 0,
  dy: 0,
};

function parsePose(spec: string | undefined, fallback: Partial<Pose> = {}): Pose {
  const pose: Pose = { ...BASE, ...fallback };
  for (const part of (spec ?? "").trim().split(/\s+/)) {
    const [k, v] = part.split(":");
    if (k in pose && v !== undefined) pose[k as keyof Pose] = Number(v);
  }
  return pose;
}

const CODES = ALL_LANGUAGES.map((l) => l.code);

function stateOf(el: HTMLElement): RingState | null {
  const { ringLabel, ringSub, ringLit } = el.dataset;
  if (ringLabel === undefined && ringSub === undefined && ringLit === undefined) return null;
  return {
    label: ringLabel ?? "",
    sub: ringSub ?? "",
    lit: ringLit === "all" ? CODES : ringLit ? ringLit.split(",") : [],
  };
}

const vw = () => window.innerWidth;
const vh = () => window.innerHeight;

function values(p: Pose) {
  return {
    x: () => p.x * vw() + p.dx,
    y: () => p.y * vh() + p.dy,
    scale: () => (p.r * Math.min(vw(), vh())) / R_REF,
    autoAlpha: p.o,
    "--rot": p.rot,
    "--c": p.c,
    "--f": p.f,
  };
}

export function VoiceRing() {
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const bars = useRef<(SVGLineElement | null)[]>([]);
  const label = useRef<HTMLSpanElement>(null);
  const sub = useRef<HTMLSpanElement>(null);

  // what the sections ask the ring to show
  useEffect(() => {
    return onRing((s) => {
      if (label.current && s.label !== undefined && label.current.textContent !== s.label) {
        label.current.textContent = s.label;
        label.current.animate(
          [
            { opacity: 0, transform: "translateY(30%)" },
            { opacity: 1, transform: "none" },
          ],
          {
            duration: 450,
            easing: "cubic-bezier(.2,.7,.2,1)",
          },
        );
      }
      if (sub.current && s.sub !== undefined) sub.current.textContent = s.sub;
      const lit = new Set(s.lit ?? []);
      svg.current?.querySelectorAll<SVGTextElement>("text[data-code]").forEach((t) => {
        const on = lit.has(t.dataset.code ?? "");
        t.setAttribute("fill-opacity", on ? "1" : "0.55");
        t.setAttribute("font-weight", on ? "700" : "500");
      });
    });
  }, []);

  // the bars pulse like speech
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || el.style.visibility === "hidden") return;
      const t = (now - t0) / 1000;
      for (let i = 0; i < N; i++) {
        const wave = 8 * Math.sin(t * 2.3 - i * 0.26) + 4.5 * Math.sin(t * 3.7 + i * 0.55);
        const [x, y] = barEnd(i, wave);
        const line = bars.current[i];
        if (line) {
          line.setAttribute("x2", x.toFixed(1));
          line.setAttribute("y2", y.toFixed(1));
        }
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  // the journey through the page
  useGSAP(() => {
    const ring = root.current;
    if (!ring) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stops = onPage("[data-ring]");
    if (!stops.length) return;
    const first = stateOf(stops[0]);
    if (first) setRing(first);

    if (!reduce && inner.current) {
      gsap.from(inner.current, {
        scale: 0.82,
        rotate: -35,
        autoAlpha: 0,
        duration: 1.8,
        ease: "expo.out",
        delay: 0.05,
      });
    }

    const mm = gsap.matchMedia();
    const travel = (mobile: boolean) => {
      // Small screens use `data-ring-m`. A stop without one keeps the ring
      // faint and out of the way; the first stop falls back to its desktop pose.
      const poses = stops.map((el, i) => {
        if (!mobile) return parsePose(el.dataset.ring);
        if (el.dataset.ringM) return parsePose(el.dataset.ringM);
        if (i === 0) return parsePose(el.dataset.ring);
        return parsePose(undefined, { x: 0.5, y: 0.18, r: 0.42, o: 0.2, c: 0 });
      });
      gsap.set(ring, values(poses[0]));

      // Without motion the ring stays in the hero and fades as the page moves on.
      if (reduce) {
        if (stops[1]) {
          gsap.to(ring, {
            autoAlpha: 0,
            ease: "none",
            scrollTrigger: {
              trigger: stops[1],
              start: "top bottom",
              end: "top 40%",
              scrub: true,
            },
          });
        }
        return;
      }

      // One measuring trigger per stop: where its journey starts and ends on
      // the page. They are measured after every pin, so the numbers include it.
      const marks = stops
        .slice(1)
        .map((el) => ScrollTrigger.create({ trigger: el, start: "top bottom", end: "top 15%", refreshPriority: -1 }));
      const ease = gsap.parseEase("sine.inOut");
      let stateAt = -1;

      // The ring's pose is worked out from the scroll position alone, so any
      // jump (a link, the End key) lands on exactly the right pose. Lenis
      // smooths the scroll itself, as on Bharat Dub.
      const render = (y: number) => {
        let i = marks.length - 1;
        let t = 1;
        let prevEnd = -Infinity;
        for (let k = 0; k < marks.length; k++) {
          const start = Math.max(marks[k].start, prevEnd);
          const end = Math.max(start + 1, marks[k].end);
          if (y < end) {
            i = k;
            t = Math.max(0, (y - start) / (end - start));
            break;
          }
          prevEnd = end;
        }
        if (!marks.length) {
          i = 0;
          t = 0;
        }
        const a = poses[i];
        const b = poses[Math.min(i + 1, poses.length - 1)];
        const e = ease(t);
        const pose = { ...a };
        (Object.keys(a) as (keyof Pose)[]).forEach((key) => {
          pose[key] = a[key] + (b[key] - a[key]) * e;
        });
        gsap.set(ring, values(pose));

        // halfway there, the ring starts talking about the new section
        const at = t >= 0.5 ? Math.min(i + 1, stops.length - 1) : i;
        if (at !== stateAt) {
          stateAt = at;
          const state = liveState(stops[at]) ?? stateOf(stops[at]);
          if (state) setRing(state);
        }
      };

      ScrollTrigger.create({
        start: 0,
        end: "max",
        refreshPriority: -2,
        onUpdate: (self) => render(self.scroll()),
        onRefresh: (self) => render(self.scroll()),
      });
      render(window.scrollY);
    };
    mm.add("(min-width: 1024px)", () => travel(false));
    mm.add("(max-width: 1023.98px)", () => travel(true));
  });

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-0 -mt-[500px] -ml-[500px] size-[1000px] will-change-transform"
      style={{ visibility: "hidden" }}
    >
      <div ref={inner} className="absolute inset-0">
        {/* soft glow around the disc */}
        <div
          className="absolute inset-[-10%] rounded-full bg-[radial-gradient(closest-side,rgb(136_141_218/0.45),transparent_72%)]"
          style={{ opacity: "var(--f, 1)" }}
        />

        <div className="absolute inset-0" style={{ transform: "rotate(calc(var(--rot, 0) * 1deg))" }}>
          <svg
            ref={svg}
            viewBox="0 0 1000 1000"
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
          >
            <defs>
              <radialGradient id="ring-fill" cx={C} cy={C} r={R_FILL} gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#8e93d7" />
                <stop offset="80%" stopColor="#a3a9e5" />
                <stop offset="100%" stopColor="#c2c6f0" />
              </radialGradient>
              <path id="ring-word-arc" d={WORD_ARC} />
            </defs>

            <circle cx={C} cy={C} r={R_FILL} fill="url(#ring-fill)" style={{ opacity: "var(--f, 1)" }} />
            {/* a darker track under the languages, so they read */}
            <circle cx={C} cy={C} r={R_WORDS} stroke="#4d5186" strokeOpacity="0.2" strokeWidth="40" />
            {[26, 50, 96, 154, 218, 290, 360].map((d, k) => (
              <circle
                key={d}
                cx={C}
                cy={C}
                r={R_FILL - d}
                stroke="#fff"
                strokeOpacity={k === 1 ? 0.34 : 0.15}
                strokeWidth="1.4"
              />
            ))}

            <g className="dial-spin">
              {ANGLES.map((a, i) => {
                const [x2, y2] = barEnd(i, 0);
                return (
                  <line
                    key={i}
                    ref={(el) => {
                      bars.current[i] = el;
                    }}
                    x1={(C + R_BARS * Math.cos(a)).toFixed(1)}
                    y1={(C + R_BARS * Math.sin(a)).toFixed(1)}
                    x2={x2.toFixed(1)}
                    y2={y2.toFixed(1)}
                    stroke="#6c71c6"
                    strokeOpacity="0.95"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>

            <g className="dial-spin-rev">
              {INNER.map(([x1, y1, x2, y2], i) => (
                <line
                  key={i}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#fff"
                  strokeOpacity="0.4"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              ))}
            </g>

            <g className="dial-words">
              {WORDS.map((l, k) => (
                <text
                  key={`${k}-${l.code}`}
                  data-code={l.code}
                  transform={`rotate(${(k * WORD_STEP).toFixed(2)} ${C} ${C})`}
                  fill="#fff"
                  fillOpacity="0.55"
                  fontSize="18"
                  fontWeight="500"
                  letterSpacing="0.4"
                  className="ring-lang"
                >
                  <textPath href="#ring-word-arc" startOffset="50%" textAnchor="middle" dominantBaseline="middle">
                    {l.native}
                  </textPath>
                </text>
              ))}
            </g>
          </svg>
        </div>

        {/* the centre: the voice, and what the section is about */}
        <div
          className="absolute top-1/2 left-1/2 grid size-[380px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow-[0_30px_70px_-30px_rgb(40_40_90/0.6)]"
          style={{ opacity: "var(--c, 0)" }}
        >
          <div className="flex flex-col items-center text-center">
            <Mark live className="w-[104px] text-charcoal" />
            <span ref={label} className="h-display mt-6 block max-w-[310px] text-[40px] leading-none text-ink" />
            <span ref={sub} className="eyebrow mt-3.5 block text-[15px] text-faint" />
          </div>
        </div>
      </div>
    </div>
  );
}
