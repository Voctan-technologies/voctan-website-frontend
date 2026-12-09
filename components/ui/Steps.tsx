import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";

/*
  Levels rising into a corner, like terraces or a staircase seen from above.
  Each level is one softly curved block pinned to the top-right corner, a step
  smaller and a shade lighter than the one under it, with a soft drop and a
  thin lit edge. Plain blocks, no image. As the card scrolls in, the levels
  settle into place one after another (globals.css, .steps-level).
*/

/** Mix two hex colours, t from 0 (a) to 1 (b). */
function mix(a: string, b: string, t: number) {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const c = [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Size and place the corner with `className` (it grows from its top-right).
 * `width` × `height` is the bottom level; each level above is `step` × `rise` smaller.
 */
export function Steps({
  className,
  levels = 6,
  width = 300,
  height = 300,
  step = 36,
  rise = 36,
  curve = 0.6,
  from = "#3e3d48",
  to = "#9a99a6",
}: {
  className?: string;
  levels?: number;
  width?: number;
  height?: number;
  step?: number;
  rise?: number;
  /** How round each level's inner corner is: 0 square, 1 a full quarter ellipse. */
  curve?: number;
  from?: string;
  to?: string;
}) {
  return (
    <div aria-hidden className={cn("pointer-events-none", className)} style={{ width, height }}>
      {Array.from({ length: levels }, (_, i) => (
        <span
          key={i}
          className="steps-level absolute top-0 right-0"
          style={
            {
              "--i": i,
              width: width - i * step,
              height: height - i * rise,
              borderBottomLeftRadius: `${(width - i * step) * curve}px ${(height - i * rise) * curve}px`,
              background: mix(from, to, i / (levels - 1)),
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
