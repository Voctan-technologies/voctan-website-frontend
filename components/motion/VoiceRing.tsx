"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";
import { Mark } from "@/components/site/Logo";
import { ALL_LANGUAGES } from "@/lib/languages";
import {
  forgetRingMove,
  GONE,
  LANDS,
  liveState,
  moveRing,
  onRing,
  onRingClip,
  setRing,
  type RingState,
} from "./ringBus";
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
/** The disc in the centre. */
const CENTRE = 380;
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

/** Where each bar starts, on the inner edge of the dial. */
const BAR_FROM = ANGLES.map(
  (a) => `M${(C + R_BARS * Math.cos(a)).toFixed(1)} ${(C + R_BARS * Math.sin(a)).toFixed(1)}`,
);

/** All the bars as one path, so that a frame changes one element, not a hundred and twenty. `wave(i)`: how far bar i
    reaches past its rest. */
function barsPath(wave: (i: number) => number) {
  let d = "";
  for (let i = 0; i < N; i++) {
    const [x, y] = barEnd(i, wave(i));
    d += `${BAR_FROM[i]}L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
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

/** On desktop the ring is drawn a little smaller than its poses say, in step with the 90% root size (globals.css). */
const DESKTOP_SIZE = 0.9;

/** On the way to a section it rides with, the ring first goes out where it was, and then comes in at its seat. */
const GOES_OUT = 0.22;
const COMES_IN = 0.12;

const CODES = ALL_LANGUAGES.map((l) => l.code);

function stateOf(el: HTMLElement): RingState | null {
  const { ringLabel, ringSub, ringLit } = el.dataset;
  if (ringLabel === undefined && ringSub === undefined && ringLit === undefined) return null;
  return {
    label: ringLabel ?? "",
    sub: ringSub ?? "",
    lit: ringLit === "all" ? CODES : ringLit ? ringLit.split(",") : [],
    flip: false,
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
  };
}

export function VoiceRing() {
  const frame = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const bars = useRef<SVGPathElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const sub = useRef<HTMLSpanElement>(null);
  const centre = useRef<HTMLDivElement>(null);
  /* The turn (rot), the faint disc (f) and the centre (c) are written straight onto the parts that use them. As
     variables on the ring they were inherited by every bar and name, so each scroll step restyled the whole wheel,
     which made phones stutter (31 December). */
  const glow = useRef<HTMLDivElement>(null);
  const disc = useRef<HTMLDivElement>(null);
  const grain = useRef<HTMLDivElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const shown = useRef({ rot: NaN, c: NaN, f: NaN });
  const dress = (p: Pose) => {
    const was = shown.current;
    if (p.rot !== was.rot) {
      const turn = `rotate(${p.rot.toFixed(2)}deg)`;
      if (grain.current) grain.current.style.transform = turn;
      if (spin.current) spin.current.style.transform = turn;
    }
    if (p.f !== was.f) {
      if (glow.current) glow.current.style.opacity = String(p.f);
      if (disc.current) disc.current.style.opacity = String(p.f);
    }
    if (p.c !== was.c && centre.current) centre.current.style.opacity = String(p.c);
    shown.current = { rot: p.rot, c: p.c, f: p.f };
  };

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
      centre.current?.toggleAttribute("data-flip", s.flip === true);
      centre.current?.toggleAttribute("data-alone", !s.label);
      const lit = new Set(s.lit ?? []);
      svg.current?.querySelectorAll<SVGTextElement>("text[data-code]").forEach((t) => {
        const on = lit.has(t.dataset.code ?? "");
        t.setAttribute("fill-opacity", on ? "1" : "0.55");
        t.setAttribute("font-weight", on ? "700" : "500");
      });
    });
  }, []);

  // where the page is dark behind one section only, the ring stays inside the dark
  useEffect(
    () =>
      onRingClip((path) => {
        if (frame.current) frame.current.style.clipPath = path;
      }),
    [],
  );

  // the bars pulse like speech
  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const t0 = performance.now();
    // phones and tablets, where the wheel is small: half as often, which nobody sees and the phone feels
    const isSmall = window.matchMedia("(max-width: 1023.98px)").matches;
    let skip = false;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || el.style.visibility === "hidden") return;
      skip = isSmall && !skip;
      if (skip) return;
      const t = (now - t0) / 1000;
      bars.current?.setAttribute(
        "d",
        barsPath((i) => 8 * Math.sin(t * 2.3 - i * 0.26) + 4.5 * Math.sin(t * 3.7 + i * 0.55)),
      );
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
        if (!mobile) {
          const pose = parsePose(el.dataset.ring);
          return { ...pose, r: pose.r * DESKTOP_SIZE };
        }
        if (el.dataset.ringM) return parsePose(el.dataset.ringM);
        if (i === 0) return parsePose(el.dataset.ring);
        return parsePose(undefined, { x: 0.5, y: 0.18, r: 0.42, o: 0.2, c: 0 });
      });
      gsap.set(ring, values(poses[0]));
      dress(poses[0]);
      const states = stops.map((el) => () => liveState(el) ?? stateOf(el));
      // the square each riding stop keeps free for the ring
      const riders = stops.map((el) =>
        el.dataset.ringRides === undefined ? null : el.querySelector<HTMLElement>("[data-ring-seat]"),
      );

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
      const marks: { start: number; end: number }[] = stops
        .slice(1)
        .map((el) => ScrollTrigger.create({ trigger: el, start: "top bottom", end: "top 15%", refreshPriority: -1 }));
      const ease = gsap.parseEase("sine.inOut");

      // The first section may hold the page still while the ring moves on: one more pose, right after its first
      // one. There the ring says everything at once: all languages, and the V alone in a black centre.
      const { ringHoldAt, ringHoldM } = stops[0].dataset;
      const hasHold = ringHoldAt !== undefined;
      if (hasHold) {
        const pose = parsePose(mobile ? ringHoldM : ringHoldAt);
        poses.splice(1, 0, mobile ? pose : { ...pose, r: pose.r * DESKTOP_SIZE });
        riders.splice(1, 0, null);
        states.splice(1, 0, () => ({ label: "", sub: "", lit: CODES, flip: true }));
        // the section's own pin says when
        const pin = () => ScrollTrigger.getAll().find((st) => st.pin === stops[0]);
        marks.unshift({
          get start() {
            return pin()?.start ?? 0;
          },
          get end() {
            return pin()?.end ?? 0;
          },
        });
      }
      let stateAt = -1;

      /* Phones and tablets: while the ring sits in a seat, its frame is laid on the page instead of the screen, so the
         page carries it. Moved to the seat on every scroll step, it trailed a finger's scroll on a real phone and the
         section jittered (the author, 1 January 2027); now each step only turns and fades it. Returns where the
         frame's top is on screen. */
      const box = frame.current;
      let isCarried = false;
      const carry = (on: boolean) => {
        if (!box || !mobile) return 0;
        if (on !== isCarried) {
          isCarried = on;
          box.style.position = on ? "absolute" : "";
        }
        return on ? box.getBoundingClientRect().top : 0;
      };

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
        const isHold = hasHold && i === 0;
        // in a hold it arrives a little early, and rests there until the page moves on
        const e = ease(isHold ? Math.min(1, t / LANDS) : t);
        const pose = { ...a };
        (Object.keys(a) as (keyof Pose)[]).forEach((key) => {
          pose[key] = a[key] + (b[key] - a[key]) * e;
        });
        // a section it rides with: wherever its seat there is now
        const from = riders[i];
        const to = riders[Math.min(i + 1, riders.length - 1)];
        const rider = from ?? to;
        let isSeated = false;
        if (rider && !from && a.o > 0 && t < GOES_OUT) {
          // it was on screen elsewhere: it goes out there first, before it comes in with its seat
          Object.assign(pose, a, { o: a.o * (1 - t / GOES_OUT) });
        } else if (rider) {
          const place = from ? a : b;
          isSeated = true;
          const lift = carry(true);
          const seat = rider.getBoundingClientRect();
          Object.assign(pose, place, {
            rot: pose.rot,
            x: (seat.left + seat.width / 2) / vw(),
            y: (seat.top + seat.height / 2 - lift) / vh(),
            r: seat.width / 2 / Math.min(vw(), vh()),
          });
          if (from && b !== a) pose.o = place.o * gsap.utils.clamp(0, 1, (1 - t) / 0.3);
          // a seat near the top of its section is in sight already
          else if (!from && a.o > 0) pose.o = place.o * gsap.utils.clamp(0, 1, (t - GOES_OUT) / COMES_IN);
        }
        // it crosses the next section's words, so it turns faint on the way and comes back.
        // A short first journey (the wheel hardly moves down) crosses nothing.
        // After a hold it stands where it is, whole, while the next section slides over it, and goes out behind that.
        if (!isSeated) carry(false);
        const isCovered = hasHold && i === 1 && b.o === 0;
        if (rider) {
          // it crosses nothing
        } else if (isCovered) pose.o = gsap.utils.clamp(0, 1, (1 - t) / 0.1);
        else if (i > 0 || b.y - a.y > 0.5) pose.o *= 1 - 0.75 * Math.sin(Math.PI * t);
        // the centre is not faded in: it takes the place of what has just landed on it
        if (isHold) pose.c = gsap.utils.clamp(0, 1, (t - LANDS) / ((GONE - LANDS) / 2));
        gsap.set(ring, values(pose));
        dress(pose);
        if (hasHold) {
          // past the hold: where it ended
          const at = values(isHold ? pose : poses[1]);
          moveRing({
            x: at.x(),
            y: at.y(),
            centre: at.scale() * CENTRE,
            home: { x: poses[0].x * vw(), y: poses[0].y * vh() },
            // the pin starts a hair above the page's top: that is not scrolling yet
            held: isHold ? (t < 0.002 ? 0 : t) : 1,
            moved: isHold ? e : 1,
          });
        }

        // halfway there, the ring starts talking about the new section (once it is out of sight, if it leaves with the old one)
        const at = t >= (isHold ? LANDS : isCovered || from ? 0.95 : 0.5) ? Math.min(i + 1, states.length - 1) : i;
        if (at !== stateAt) {
          stateAt = at;
          const state = states[at]();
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
    mm.add("(max-width: 1023.98px)", () => {
      travel(true);
      return () => {
        if (frame.current) frame.current.style.position = "";
      };
    });
    return forgetRingMove;
  });

  return (
    <div ref={frame} aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div
        ref={root}
        className="absolute top-0 left-0 -mt-[500px] -ml-[500px] size-[1000px] will-change-transform"
        style={{ visibility: "hidden" }}
      >
        <div ref={inner} className="absolute inset-0">
          {/* soft glow around the disc */}
          <div
            ref={glow}
            className="absolute inset-[-10%] rounded-full bg-[radial-gradient(closest-side,rgb(136_141_218/0.45),transparent_72%)]"
          />

          {/* the disc: lit from the top right and standing still, with the sparkle and grain of our charcoal turning on it */}
          <div ref={disc} className="ring-disc absolute inset-[10%] rounded-full">
            <div ref={grain} className="ring-grain absolute inset-0 rounded-full will-change-transform" />
          </div>

          <div ref={spin} className="absolute inset-0">
            <svg
              ref={svg}
              viewBox="0 0 1000 1000"
              className="absolute inset-0 h-full w-full overflow-visible"
              fill="none"
            >
              <defs>
                <path id="ring-word-arc" d={WORD_ARC} />
              </defs>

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
                <path
                  ref={bars}
                  d={barsPath(() => 0)}
                  stroke="#6c71c6"
                  strokeOpacity="0.95"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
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
            ref={centre}
            className="group/centre absolute top-1/2 left-1/2 grid size-[380px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 shadow-[0_30px_70px_-30px_rgb(40_40_90/0.6)]"
            style={{ opacity: 0 }}
          >
            {/* swapped contrast (`flip`): black grows out from behind the V until it fills the disc */}
            <span className="charcoal absolute inset-0 scale-0 rounded-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-data-flip/centre:scale-100" />
            <div className="relative flex flex-col items-center text-center">
              <Mark
                live
                className="w-[104px] text-charcoal transition-colors duration-500 group-data-alone/centre:w-[193px] group-data-flip/centre:text-white"
              />
              <span
                ref={label}
                className="h-display mt-6 block max-w-[19.375rem] empty:hidden text-[40px] leading-none text-ink transition-colors duration-500 group-data-flip/centre:text-white"
              />
              <span
                ref={sub}
                className="eyebrow mt-3.5 block text-[15px] empty:hidden text-faint transition-colors duration-500 group-data-flip/centre:text-white/65"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
