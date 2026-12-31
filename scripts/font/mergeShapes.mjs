/*
  Merges the overlapping shapes of a character into one clean outline.

  Why: a character such as 3 or 9 is drawn from shapes laid over each other. Some computers
  (Windows, mostly) cut the overlap out instead of filling it, so the character shows with
  pieces missing. A font has to be saved without any overlap to look the same everywhere.

  How: every edge is cut where it meets another edge, the pieces that lie inside the character
  are dropped, and the rest are joined up again. Curves stay curves.

  Every shape must have its solid side on the left: outlines counter-clockwise, holes clockwise.
*/

const STEPS = 200; // chords per curve, for finding crossings and telling inside from outside
const NEAR = 0.02; // font units: two points this close are one point
const JOIN = 1.5; // font units: the largest gap closed when the pieces are joined again
const SPECK = 30; // square units: anything smaller is left over from rounding, not a shape

const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* An edge is a list of 2, 3 or 4 points: a line, a quadratic or a cubic curve. */

/** Cuts an edge at t, into the part before and the part after. */
function cut(edge, t) {
  const before = [edge[0]];
  const after = [edge.at(-1)];
  let row = edge;
  while (row.length > 1) {
    row = row.slice(1).map((p, i) => mix(row[i], p, t));
    before.push(row[0]);
    after.unshift(row.at(-1));
  }
  return [before, after];
}

const at = (edge, t) => cut(edge, t)[0].at(-1);
const between = (edge, t0, t1) => cut(cut(edge, t1)[0], t1 === 0 ? 0 : t0 / t1)[1];

/** The direction of travel at t. */
function heading(edge, t) {
  const a = at(edge, Math.max(0, t - 1e-4));
  const b = at(edge, Math.min(1, t + 1e-4));
  const l = gap(a, b) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
}

function chords(edge) {
  if (edge.length === 2) return edge;
  return Array.from({ length: STEPS + 1 }, (_, i) => at(edge, i / STEPS));
}

const bounds = (pts) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
const apart = (a, b) => a[2] < b[0] - NEAR || b[2] < a[0] - NEAR || a[3] < b[1] - NEAR || b[3] < a[1] - NEAR;

/** Turns path commands into closed loops of edges. */
function readLoops(commands) {
  const loops = [];
  let now;
  for (const c of commands) {
    if (c.type === "M") {
      loops.push([]);
      now = [c.x, c.y];
      continue;
    }
    if (c.type === "Z") continue;
    const to = [c.x, c.y];
    const edge = [now];
    if (c.type !== "L") edge.push([c.x1, c.y1]);
    if (c.type === "C") edge.push([c.x2, c.y2]);
    edge.push(to);
    if (gap(now, to) > NEAR) loops.at(-1).push(edge);
    now = to;
  }
  for (const loop of loops) {
    const last = loop.at(-1).at(-1);
    if (gap(last, loop[0][0]) > NEAR) loop.push([last, loop[0][0]]);
  }
  return loops;
}

/** Adds to a.cuts and b.cuts every place where the two edges cross or touch. */
function findCuts(a, b) {
  if (apart(a.box, b.box)) return;

  // an end of one edge lying on the other: corners that touch, and edges that run along each other
  for (const [one, other] of [
    [a, b],
    [b, a],
  ]) {
    for (const p of [one.edge[0], one.edge.at(-1)]) {
      const n = other.pts.length - 1;
      for (let i = 0; i < n; i++) {
        const [q, r] = [other.pts[i], other.pts[i + 1]];
        const len = gap(q, r) ** 2;
        const s = ((p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1])) / len;
        if (s >= 0 && s <= 1 && gap(p, mix(q, r, s)) < NEAR) other.cuts.push((i + s) / n);
      }
    }
  }

  const na = a.pts.length - 1;
  const nb = b.pts.length - 1;
  for (let i = 0; i < na; i++) {
    const [p, p2] = [a.pts[i], a.pts[i + 1]];
    if (apart(bounds([p, p2]), b.box)) continue;
    for (let j = 0; j < nb; j++) {
      const [q, q2] = [b.pts[j], b.pts[j + 1]];
      const d = [p2[0] - p[0], p2[1] - p[1]];
      const e = [q2[0] - q[0], q2[1] - q[1]];
      const den = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(den) < 1e-9) continue; // parallel: handled by the ends above
      const s = ((q[0] - p[0]) * e[1] - (q[1] - p[1]) * e[0]) / den;
      const u = ((q[0] - p[0]) * d[1] - (q[1] - p[1]) * d[0]) / den;
      if (s < 0 || s > 1 || u < 0 || u > 1) continue;
      a.cuts.push((i + s) / na);
      b.cuts.push((j + u) / nb);
    }
  }
}

/** How many times the loops go around a point. Zero means the point is outside. */
function turns(parts, [x, y]) {
  let n = 0;
  for (const { pts, box } of parts) {
    if (y < box[1] || y > box[3] || x > box[2]) continue;
    for (let i = 0; i < pts.length - 1; i++) {
      const [p, q] = [pts[i], pts[i + 1]];
      if (p[1] <= y === q[1] <= y) continue;
      if (p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]) > x) n += q[1] > p[1] ? 1 : -1;
    }
  }
  return n;
}

const loopArea = (loop) => {
  const pts = loop.flatMap((e) => chords(e).slice(0, -1));
  return pts.reduce((sum, p, i) => {
    const q = pts[(i + 1) % pts.length];
    return sum + (p[0] * q[1] - q[0] * p[1]) / 2;
  }, 0);
};

/** Joins straight edges that carry on in the same direction, which cutting leaves behind. */
function tidy(loop) {
  const out = [];
  for (const edge of loop) {
    const last = out.at(-1);
    if (edge.length === 2 && gap(edge[0], edge[1]) < NEAR) continue;
    if (last?.length === 2 && edge.length === 2 && sameWay(last, edge)) last[1] = edge[1];
    else out.push(edge.slice());
  }
  if (out.length > 2 && out[0].length === 2 && out.at(-1).length === 2 && sameWay(out.at(-1), out[0])) {
    out[0][0] = out.pop()[0];
  }
  return out;
}

function sameWay(a, b) {
  const [p, q] = [heading(a, 0.5), heading(b, 0.5)];
  return p[0] * q[0] + p[1] * q[1] > 0 && Math.abs(p[0] * q[1] - p[1] * q[0]) < 1e-6;
}

/** Redraws the path without overlaps. A path that has none is left exactly as it was. */
export function mergeShapes(path, name) {
  const loops = readLoops(path.commands);
  if (loops.length < 2) return;

  const parts = loops.flatMap((loop, shape) =>
    loop.map((edge) => ({ edge, shape, pts: chords(edge), box: bounds(chords(edge)), cuts: [] })),
  );
  parts.forEach((a, i) => {
    for (const b of parts.slice(i + 1)) if (a.shape !== b.shape) findCuts(a, b);
  });

  // keep the pieces that have the character on their left and nothing on their right
  const kept = [];
  const seen = []; // the middle of every kept piece: two edges along the same line count once
  let dropped = 0;
  for (const part of parts) {
    const stops = [0];
    for (const t of [...part.cuts].sort((p, q) => p - q)) {
      const p = at(part.edge, t);
      if (gap(p, at(part.edge, stops.at(-1))) > NEAR && gap(p, part.edge.at(-1)) > NEAR) stops.push(t);
    }
    stops.push(1);
    const pieces = [];
    for (let i = 0; i < stops.length - 1; i++) {
      const [t0, t1] = [stops[i], stops[i + 1]];
      const mid = at(part.edge, (t0 + t1) / 2);
      const [dx, dy] = heading(part.edge, (t0 + t1) / 2);
      const off = NEAR * 2;
      const left = turns(parts, [mid[0] - dy * off, mid[1] + dx * off]) !== 0;
      const right = turns(parts, [mid[0] + dy * off, mid[1] - dx * off]) !== 0;
      const twin = seen.some((p) => gap(p, mid) < NEAR);
      if (!left || right || twin) {
        dropped++;
        continue;
      }
      seen.push(mid);
      const before = pieces.at(-1);
      if (before?.t1 === t0)
        before.t1 = t1; // nothing was dropped here, so the cut is not needed
      else pieces.push({ t0, t1 });
    }
    kept.push(...pieces.map((k) => between(part.edge, k.t0, k.t1)));
  }
  if (!dropped) return;

  const merged = [];
  const rest = [...kept];
  while (rest.length) {
    const loop = [rest.shift()];
    for (;;) {
      const end = loop.at(-1).at(-1);
      const home = gap(end, loop[0][0]);
      let best = -1;
      let near = Math.min(home, JOIN);
      rest.forEach((edge, i) => {
        const g = gap(end, edge[0]);
        if (g < near) [best, near] = [i, g];
      });
      if (best < 0) {
        if (home > JOIN) throw new Error(`${name}: an outline does not close, at ${end.map(Math.round)}`);
        break;
      }
      loop.push(...rest.splice(best, 1));
    }
    if (Math.abs(loopArea(loop)) > SPECK) merged.push(loop);
  }

  // whole units only, and each edge starts exactly where the last one ended
  path.commands = [];
  for (const loop of merged) {
    const whole = tidy(loop.map((edge) => edge.map((p) => p.map(Math.round))));
    path.moveTo(...whole[0][0]);
    for (const edge of whole) {
      const to = edge.slice(1).flat();
      if (edge.length === 2) path.lineTo(...to);
      else if (edge.length === 3) path.quadraticCurveTo(...to);
      else path.curveTo(...to);
    }
    path.close();
  }
}
