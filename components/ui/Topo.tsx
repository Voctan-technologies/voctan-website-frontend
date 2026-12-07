import { cn } from "@/lib/cn";

/*
  Layered contour shapes, like stacked cut paper: each layer is a soft,
  wobbly loop a little smaller than the one under it, lit a shade lighter,
  with a shadow so it lifts off the layer below. Drawn once on the server.
*/

type Layer = { d: string; fill: string };

/** A closed, smooth loop through points on r(θ), as cubic Béziers (Catmull-Rom). */
function loop(cx: number, cy: number, r: (a: number) => number, steps = 72) {
  const pts = Array.from({ length: steps }, (_, i) => {
    const a = (i / steps) * Math.PI * 2;
    const rr = r(a);
    return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
  });
  const at = (i: number) => pts[(i + steps) % steps];
  let d = `M ${at(0)[0].toFixed(1)} ${at(0)[1].toFixed(1)}`;
  for (let i = 0; i < steps; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return `${d} Z`;
}

/** Mix two hex colours, t from 0 (a) to 1 (b). */
function mix(a: string, b: string, t: number) {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  const c = [0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function layers(count: number, from: string, to: string, seed: number): Layer[] {
  return Array.from({ length: count }, (_, k) => {
    const t = k / (count - 1);
    const R = 470 * (1 - t * 0.86);
    // the centre drifts as the layers shrink, so they bunch up on one side like contour lines
    const cx = 500 + 60 * t * Math.cos(seed);
    const cy = 500 + 60 * t * Math.sin(seed);
    const p = seed + k * 0.35;
    const wobble = (a: number) =>
      R * (1 + 0.09 * Math.sin(2 * a + p) + 0.06 * Math.sin(3 * a - p * 1.3) + 0.03 * Math.sin(5 * a + p * 0.7));
    return { d: loop(cx, cy, wobble), fill: mix(from, to, t) };
  });
}

/**
 * Decorative contour stack. Size and place it with `className`;
 * `from` is the outer (darkest) layer, `to` the innermost.
 */
export function Topo({
  className,
  count = 9,
  from = "#2f2e37",
  to = "#9a99a6",
  seed = 0.8,
}: {
  className?: string;
  count?: number;
  from?: string;
  to?: string;
  seed?: number;
}) {
  const id = `topo-shadow-${Math.round(seed * 100)}`;
  return (
    <svg aria-hidden viewBox="0 0 1000 1000" className={cn("pointer-events-none", className)} fill="none">
      <defs>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="-6" dy="12" stdDeviation="12" floodColor="#0d0d12" floodOpacity="0.55" />
        </filter>
      </defs>
      {layers(count, from, to, seed).map((l, i) => (
        <path key={i} d={l.d} fill={l.fill} filter={`url(#${id})`} />
      ))}
    </svg>
  );
}
