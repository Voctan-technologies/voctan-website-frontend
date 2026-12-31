"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

/** The white line, then its echoes, each smaller, later and fainter. */
const STRANDS = 8;
const POINTS = 72;
/** How fast it runs into the wheel. */
const SPEED = 1.9;
/** How tall it stays once the sentence has been said. */
const QUIET = 0.4;

/**
 * Strand `k` in a box of 100 by 100: still at both ends, and moving like speech between them. `time` in seconds.
 * Rounded, so that the server and the browser write the same path.
 */
function strand(k: number, time: number, level: number, isDown: boolean) {
  const late = k / (STRANDS - 1);
  const size = 40 * level * (1 - 0.72 * late);
  // it has less room on the way down
  const waves = isDown ? 0.62 : 1;
  let d = "";
  for (let i = 0; i <= POINTS; i++) {
    const t = i / POINTS;
    const swell = Math.sin(Math.PI * t) ** 1.4;
    const voice =
      0.7 * Math.sin(t * 15 * waves - time * SPEED + late * 1.5) +
      0.3 * Math.sin(t * 26 * waves - time * SPEED * 1.5 - late * 1.1 + 1);
    const along = (t * 100).toFixed(1);
    const across = (50 + size * swell * voice).toFixed(1);
    d += `${i ? "L" : "M"}${isDown ? `${across} ${along}` : `${along} ${across}`}`;
  }
  return d;
}

/**
 * One voice as a line, with its echoes in violet, drawn like the lines on the other side of the wheel. It runs to the
 * right, or down with `isDown`. `isQuiet`: the sentence has been said, and it calms down.
 */
export function VoiceLine({
  isDown = false,
  isQuiet,
  className,
}: {
  isDown?: boolean;
  isQuiet: boolean;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const goal = useRef(1);

  useEffect(() => {
    goal.current = isQuiet ? QUIET : 1;
  }, [isQuiet]);

  useEffect(() => {
    const el = svg.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = Array.from(el.querySelectorAll("path"));
    let frame = 0;
    let time = 0;
    let level = 1;
    let last = 0;
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      // after a pause it goes on where it was
      const passed = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += passed;
      level += (goal.current - level) * Math.min(1, passed * 3);
      const breath = 0.86 + 0.14 * Math.sin(time * 1.3);
      paths.forEach((path) => path.setAttribute("d", strand(Number(path.dataset.k), time, level * breath, isDown)));
    };
    // only while it is on the screen
    const watch = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting) frame = requestAnimationFrame(draw);
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [isDown]);

  return (
    <svg
      ref={svg}
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block overflow-visible", className)}
    >
      {/* the white line last, so that it lies on top */}
      {Array.from({ length: STRANDS }, (_, i) => STRANDS - 1 - i).map((k) => (
        <path
          key={k}
          data-k={k}
          d={strand(k, 0, 1, isDown)}
          vectorEffect="non-scaling-stroke"
          strokeWidth={k ? 1.5 : 2.6}
          strokeOpacity={k ? Math.round((0.8 - (k / STRANDS) * 0.55) * 100) / 100 : 1}
          className={k ? "stroke-violet-300" : "stroke-white"}
        />
      ))}
    </svg>
  );
}
