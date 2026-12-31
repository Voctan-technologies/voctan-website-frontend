"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

/*
 * The O of the wordmark, falling: E2 (no matches) and X2 (page not found), picked on 31 December
 * (Projects/voctan-experiment, js/fall-o.js, ported almost line for line). Each move is a Web Animation; when it ends,
 * its last frame is written onto the element, so the next move starts from wherever the O really is. The resting
 * pictures are in globals.css ("Logo motion"); with less motion asked for, they stay as they are.
 */

const T = (x: number, y: number, r: number) => `translate(${x}px, ${y}px) rotate(${r}deg)`;
const FALL = "cubic-bezier(0.55, 0, 1, 0.45)"; // speeds up, like gravity
const RISE = "cubic-bezier(0, 0.55, 0.45, 1)"; // slows down at the top of a bounce
const SWAY = "cubic-bezier(0.45, 0, 0.55, 1)";

type Point = [offset: number, x: number, y: number, rotate: number, easing?: string];
const path = (points: Point[]): Keyframe[] =>
  points.map(([offset, x, y, r, easing]) => ({ offset, transform: T(x, y, r), easing: easing || "linear" }));

const isStill = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays keyframes, then keeps the last frame as the element's own style. Cancelled ones end quietly. */
function useMoves() {
  const running = useRef(new Set<Animation>());
  useEffect(() => {
    const all = running.current;
    return () => all.forEach((a) => a.cancel());
  }, []);
  return (el: Element | null, frames: Keyframe[], duration: number) => {
    if (!el) return Promise.resolve();
    const a = el.animate(frames, { duration, fill: "forwards" });
    running.current.add(a);
    return a.finished.then(
      () => {
        a.commitStyles();
        a.cancel();
        running.current.delete(a);
      },
      () => running.current.delete(a),
    );
  };
}

/** Runs `fn` once, when at least half of `el` can be seen. */
function whenSeen(el: Element, fn: () => void) {
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fn();
    },
    { threshold: 0.5 },
  );
  io.observe(el);
  return () => io.disconnect();
}

/* ---------------- E2 · No matches ---------------- */

// the O falls to a row, looks right and left along it, falls to the next...
const LOOK = path([
  [0, 150, -60, 0, FALL],
  [0.11, 150, 26, 0, SWAY],
  [0.18, 184, 26, 40, SWAY],
  [0.26, 116, 26, -30, SWAY],
  [0.31, 150, 26, 0, FALL],
  [0.38, 150, 70, 0, SWAY],
  [0.45, 188, 70, 45, SWAY],
  [0.53, 112, 70, -35, SWAY],
  [0.58, 150, 70, 0, FALL],
  [0.65, 150, 114, 0, SWAY],
  [0.72, 190, 114, 48, SWAY],
  [0.8, 118, 114, -30, SWAY],
  [0.84, 150, 114, 0, FALL],
  // ...finds nothing, drops out of the list, bounces once and lies down
  [0.91, 172, 210, 50, RISE],
  [0.95, 184, 186, 66, FALL],
  [0.98, 194, 210, 82, "ease-out"],
  [1, 198, 210, 90],
]);
const LOOK_MS = 4200;
// each row lights up while the O looks along it
const lit = (a: number, b: number): Keyframe[] => [
  { offset: 0, opacity: 0 },
  { offset: a, opacity: 0 },
  { offset: a + 0.02, opacity: 1 },
  { offset: b, opacity: 1 },
  { offset: b + 0.04, opacity: 0 },
  { offset: 1, opacity: 0 },
];
const WINDOWS = [
  [0.11, 0.29],
  [0.38, 0.56],
  [0.65, 0.82],
];
const ROWS = [
  { y: 8, title: 124, sub: 80 },
  { y: 52, title: 100, sub: 64 },
  { y: 96, title: 138, sub: 90 },
];

/**
 * A list with nothing in it for you: the O drops into it, looks along each row, finds nothing, falls out of the
 * bottom and lies there as a zero. It plays when it is seen, and again when it is pointed at.
 */
export function LookingO({ className }: { className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const o = useRef<SVGGElement>(null);
  const busy = useRef(false);
  const play = useMoves();

  const run = async () => {
    if (busy.current || isStill()) return;
    busy.current = true;
    const lights = Array.from(svg.current?.querySelectorAll(".look-o-hl") ?? []);
    await Promise.all([
      play(o.current, LOOK, LOOK_MS),
      play(o.current, [{ opacity: 0 }, { offset: 0.04, opacity: 1 }, { opacity: 1 }], LOOK_MS),
      ...lights.map((hl, i) => play(hl, lit(WINDOWS[i][0], WINDOWS[i][1]), LOOK_MS)),
    ]);
    busy.current = false;
  };
  const start = useRef(run);
  useLayoutEffect(() => {
    start.current = run;
  });

  // hidden until it falls in, before the first paint
  useLayoutEffect(() => {
    const el = svg.current;
    if (!el || !o.current || isStill()) return;
    o.current.style.opacity = "0";
    return whenSeen(el, () => void start.current());
  }, []);

  return (
    <svg
      ref={svg}
      viewBox="0 0 320 250"
      aria-hidden
      onMouseEnter={() => void run()}
      className={cn("look-o", className)}
    >
      {ROWS.map((r) => (
        <g key={r.y}>
          <rect className="look-o-row" x="10" y={r.y} width="300" height="36" rx="11" />
          <rect className="look-o-hl" x="10" y={r.y} width="300" height="36" rx="11" />
          <rect className="look-o-txt" x="22" y={r.y + 8} width="30" height="20" rx="5" />
          <rect className="look-o-txt" x="62" y={r.y + 11} width={r.title} height="6" rx="3" />
          <rect className="look-o-txt" x="62" y={r.y + 21} width={r.sub} height="5" rx="2.5" />
        </g>
      ))}
      <line className="look-o-floor" x1="40" y1="238" x2="280" y2="238" />
      <g ref={o} className="look-o-o">
        <g transform="scale(0.125) translate(-790.5 -232)">
          <use href="#w-ol" />
          <use href="#w-or" />
        </g>
      </g>
    </svg>
  );
}

/* ---------------- X2 · Page not found ---------------- */

// it wobbles loose, pops out, falls, bounces twice, rolls to a stop
const FALL_PATH = path([
  [0, 0, 0, 0, SWAY],
  [0.08, 0, 0, -7, SWAY],
  [0.16, 0, 0, 6, SWAY],
  [0.22, 0, -24, 0, "ease-out"],
  [0.3, 10, -34, 6, FALL],
  [0.52, 70, 455, 25, RISE],
  [0.64, 150, 300, 45, FALL],
  [0.76, 220, 455, 60, RISE],
  [0.83, 255, 395, 68, FALL],
  [0.9, 285, 455, 74, "ease-out"],
  [1, 300, 455, 77],
]);
// the halves come apart when it hits the floor
const split = (d: number): Keyframe[] => [
  { offset: 0, transform: "none" },
  { offset: 0.51, transform: "none", easing: "ease-out" },
  { offset: 0.57, transform: `translateX(${d * 22}px)`, easing: SWAY },
  { offset: 0.68, transform: `translateX(${d * 13}px)` },
  { offset: 1, transform: `translateX(${d * 16}px)` },
];
// home: it rolls back along the floor, jumps up and clicks shut in its place
const BACK_PATH = path([
  [0, 300, 455, 77, SWAY],
  [0.36, 180, 455, 46, "ease-out"],
  [0.72, 26, -70, 6, FALL],
  [0.86, 0, 10, -3, "ease-out"],
  [1, 0, 0, 0],
]);
const close = (d: number): Keyframe[] => [
  { offset: 0, transform: `translateX(${d * 16}px)` },
  { offset: 0.8, transform: `translateX(${d * 16}px)`, easing: "ease-in" },
  { offset: 0.88, transform: `translateX(${d * -4}px)`, easing: "ease-out" },
  { offset: 1, transform: "none" },
];
const WORD = ["b1", "b2", "b3", "vl", "vr", "c", "tb", "ts", "a", "nl", "nd", "nr"];

/**
 * VOCTAN with its O lost: on the page it falls out, bounces and rolls away. With `isHome` it rolls back and jumps into
 * place; without, it falls again. One move at a time; a change of mind waits for the move under way.
 */
export function LostO({ isHome, className }: { isHome: boolean; className?: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const o = useRef<SVGGElement>(null);
  const ol = useRef<SVGUseElement>(null);
  const or = useRef<SVGUseElement>(null);
  const slot = useRef<SVGCircleElement>(null);
  const play = useMoves();
  // where the O is, where it should be, and whether it has been seen yet
  const at = useRef<"home" | "fallen">("home");
  const want = useRef<"home" | "fallen">("home");
  const busy = useRef(false);
  const seen = useRef(false);

  const fall = () =>
    Promise.all([
      play(o.current, FALL_PATH, 2600),
      play(ol.current, split(-1), 2600),
      play(or.current, split(1), 2600),
      play(
        slot.current,
        [{ opacity: 0 }, { offset: 0.3, opacity: 0 }, { offset: 0.5, opacity: 0.7 }, { opacity: 0.7 }],
        2600,
      ),
    ]);
  const back = () =>
    Promise.all([
      play(o.current, BACK_PATH, 1300),
      play(ol.current, close(-1), 1300),
      play(or.current, close(1), 1300),
      play(
        slot.current,
        [{ opacity: 0.7 }, { offset: 0.7, opacity: 0.7 }, { offset: 0.86, opacity: 0 }, { opacity: 0 }],
        1300,
      ),
    ]);
  const drive = async () => {
    if (busy.current || !seen.current) return;
    busy.current = true;
    while (at.current !== want.current) {
      if (want.current === "fallen") {
        await fall();
        at.current = "fallen";
      } else {
        await back();
        at.current = "home";
      }
    }
    busy.current = false;
  };
  const go = useRef(drive);
  useLayoutEffect(() => {
    go.current = drive;
  });

  // it starts whole, in the word, and falls once it is seen
  useEffect(() => {
    const el = svg.current;
    if (!el || isStill()) return;
    el.dataset.live = "";
    return whenSeen(el, () => {
      seen.current = true;
      void go.current();
    });
  }, []);

  useEffect(() => {
    want.current = isHome ? "home" : "fallen";
    void go.current();
  }, [isHome]);

  return (
    <svg ref={svg} viewBox="0 -70 2648 1000" aria-hidden className={cn("lost-o", className)}>
      <g className="lost-o-word">
        {WORD.map((p) => (
          <use key={p} href={`#w-${p}`} />
        ))}
      </g>
      <circle ref={slot} className="lost-o-slot" cx="790.5" cy="232" r="212" />
      <line className="lost-o-floor" x1="420" y1="910" x2="1560" y2="910" />
      <g ref={o} className="lost-o-lost">
        <use ref={ol} className="lost-o-l" href="#w-ol" />
        <use ref={or} className="lost-o-r" href="#w-or" />
      </g>
    </svg>
  );
}

/**
 * The page-not-found page: VOCTAN loses its O. Pointing at Go home, or tabbing to it, brings the O back; moving away
 * lets it fall again.
 */
export function LostPage() {
  const [isHome, setIsHome] = useState(false);
  return (
    <div data-lost className="grid justify-items-center text-center">
      <LostO isHome={isHome} className="w-full max-w-[520px] text-ink" />
      <h1 className="mt-8 h-display text-h2 text-ink">Page not found</h1>
      <span
        data-lost-home
        onMouseEnter={() => setIsHome(true)}
        onMouseLeave={() => setIsHome(false)}
        onFocus={() => setIsHome(true)}
        onBlur={() => setIsHome(false)}
        className="mt-8"
      >
        <ButtonLink href="/" arrow>
          Go home
        </ButtonLink>
      </span>
    </div>
  );
}
