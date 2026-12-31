/*
  Voctan Display — the Voctan wordmark, extended into a full set of capitals.

  It is a headline face: capitals only. Lowercase letters map to the same
  capital glyphs, so text shows in the logo's form however it is typed.

  The rules, read from the wordmark:
  1. Heavy, even strokes on a geometric skeleton: round O, C, G, S; straight stems.
  2. Soft corners: every outer corner is rounded a little, never fully round.
  3. One stencil cut per letter at most. Where a minor stroke would run into a
     major one, it stops short, leaving a gap G, and its end is cut parallel
     to the major stroke: the T stem under its bar, the A bar short of the
     right leg, the N stems against the diagonal, the V's short left arm.
     The O is split top and bottom. Everything else joins solidly, with no
     notch or step where the strokes meet.
  4. Diagonals end flat, parallel to the baseline.

  Joins are made seamless in one of three ways: the letter is drawn as one
  outline (A, E, H, L, M, W, Y, Z), a stroke ends buried inside another
  (the bowls of B, D, P, R start inside the stem), or two strokes share an
  edge with sharp corners (the spine of S).

  Shapes may overlap here, but never in the finished font: mergeShapes.mjs turns each
  character into clean outlines before it is saved. Windows cuts overlaps out, which
  showed 3 and 9 with pieces missing on the pricing page.

  Letters that lean away from each other (AY, LT, TA) are pulled together by pairSpacing.mjs.

  usage: npm run font
  writes app/fonts/VoctanDisplay.woff2 (used by the site, see app/layout.tsx)
  and public/brand/VoctanDisplay.otf (to install in Figma, Keynote and so on).
  Optional arguments: the woff2 folder, then the otf folder.
*/
import opentype from "opentype.js";
import { compress } from "wawoff2";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { mergeShapes } from "./mergeShapes.mjs";
import { addPairSpacing, pairSpacing } from "./pairSpacing.mjs";

const WOFF_OUT = process.argv[2] ?? "app/fonts";
const OTF_OUT = process.argv[3] ?? "public/brand";

const UPM = 1000;
const H = 700; // cap height
const W = 160; // stems
const B = 146; // top and bottom bars
const BM = 140; // middle bars (A, B, E, F, H, P, R)
const WD = 156; // diagonals, measured square to the stroke
const WO = 164; // round strokes, at the sides
const BO = 150; // round strokes, at the top and bottom
const G = 40; // stencil gap
const R = 34; // corner radius
const RI = 6; // inner (concave) corners
const OS = 12; // overshoot of round letters
const SB = 40; // side bearing next to a straight stem

const TAU = Math.PI * 2;
const rad = (d) => (d * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;

/* ------------------------------------------------------------------
   Contour model: a closed list of edges, each a line or an elliptical arc.
------------------------------------------------------------------- */
const L = (a, b) => ({ t: "L", a, b });
const A = (c, rx, ry, a0, a1) => ({ t: "A", c, rx, ry, a0, a1 });
const ptA = (e, th) => [e.c[0] + e.rx * Math.cos(th), e.c[1] + e.ry * Math.sin(th)];
const start = (e) => (e.t === "L" ? e.a : ptA(e, e.a0));
const end = (e) => (e.t === "L" ? e.b : ptA(e, e.a1));
const poly = (pts) => pts.map((p, i) => L(p, pts[(i + 1) % pts.length]));

function tangent(e, atEnd) {
  if (e.t === "L") {
    const d = [e.b[0] - e.a[0], e.b[1] - e.a[1]];
    const l = Math.hypot(...d);
    return [d[0] / l, d[1] / l];
  }
  const th = atEnd ? e.a1 : e.a0;
  const s = Math.sign(e.a1 - e.a0);
  const d = [-e.rx * Math.sin(th) * s, e.ry * Math.cos(th) * s];
  const l = Math.hypot(...d);
  return [d[0] / l, d[1] / l];
}

const edgeLen = (e) =>
  e.t === "L" ? Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]) : (Math.abs(e.a1 - e.a0) * (e.rx + e.ry)) / 2;

function trim(e, r0, r1) {
  if (e.t === "L") {
    const l = edgeLen(e);
    const dx = (e.b[0] - e.a[0]) / l;
    const dy = (e.b[1] - e.a[1]) / l;
    return L([e.a[0] + dx * r0, e.a[1] + dy * r0], [e.b[0] - dx * r1, e.b[1] - dy * r1]);
  }
  const k = (e.rx + e.ry) / 2;
  const s = Math.sign(e.a1 - e.a0);
  return A(e.c, e.rx, e.ry, e.a0 + (s * r0) / k, e.a1 - (s * r1) / k);
}

function samplePts(c, n = 24) {
  const out = [];
  for (const e of c) {
    if (e.t === "L") out.push(e.a);
    else for (let i = 0; i < n; i++) out.push(ptA(e, e.a0 + ((e.a1 - e.a0) * i) / n));
  }
  return out;
}

function area(c) {
  const p = samplePts(c);
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const [x1, y1] = p[i];
    const [x2, y2] = p[(i + 1) % p.length];
    s += x1 * y2 - x2 * y1;
  }
  return s / 2;
}

const reverse = (c) => c.slice().reverse().map((e) => (e.t === "L" ? L(e.b, e.a) : A(e.c, e.rx, e.ry, e.a1, e.a0)));

function arcTo(path, e) {
  const span = e.a1 - e.a0;
  const n = Math.max(1, Math.ceil(Math.abs(span) / (Math.PI / 2)));
  const d = span / n;
  const k = (4 / 3) * Math.tan(d / 4);
  for (let i = 0; i < n; i++) {
    const t0 = e.a0 + d * i;
    const t1 = t0 + d;
    const p0 = ptA(e, t0);
    const p3 = ptA(e, t1);
    const d0 = [-e.rx * Math.sin(t0), e.ry * Math.cos(t0)];
    const d1 = [-e.rx * Math.sin(t1), e.ry * Math.cos(t1)];
    path.curveTo(
      r1(p0[0] + k * d0[0]), r1(p0[1] + k * d0[1]),
      r1(p3[0] - k * d1[0]), r1(p3[1] - k * d1[1]),
      r1(p3[0]), r1(p3[1]),
    );
  }
}

// Whole units only: opentype.js rounds each curve delta on its own, so fractional points
// drift as an outline goes on and shared corners stop meeting.
function r1(n) {
  return Math.round(n);
}

/**
 * Draws one contour with soft corners: counter-clockwise, or clockwise for a hole.
 * `corners` lists [x, y, radius] for corners that need their own radius (0 = sharp).
 */
function draw(path, contour, radius = R, corners = [], hole = false) {
  const c = area(contour) >= 0 === !hole ? contour : reverse(contour);
  const n = c.length;
  const own = (p) => corners.find((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5)?.[2];
  const cut = c.map((e, i) => {
    const nx = c[(i + 1) % n];
    const t0 = tangent(e, true);
    const t1 = tangent(nx, false);
    if (t0[0] * t1[0] + t0[1] * t1[1] > 0.985) return 0; // smooth already
    return Math.min(own(end(e)) ?? radius, edgeLen(e) * 0.42, edgeLen(nx) * 0.42);
  });
  const tr = c.map((e, i) => trim(e, cut[(i - 1 + n) % n], cut[i]));
  const s0 = start(tr[0]);
  path.moveTo(r1(s0[0]), r1(s0[1]));
  tr.forEach((e, i) => {
    if (e.t === "L") path.lineTo(r1(e.b[0]), r1(e.b[1]));
    else arcTo(path, e);
    const ns = start(tr[(i + 1) % n]);
    if (cut[i] > 0) {
      const v = end(c[i]);
      path.quadraticCurveTo(r1(v[0]), r1(v[1]), r1(ns[0]), r1(ns[1]));
    } else path.lineTo(r1(ns[0]), r1(ns[1]));
  });
  path.close();
}

/* ------------------------------------------------------------------
   Lines, for intersections and stencil cuts
------------------------------------------------------------------- */
const ln = (p, q) => ({ p, d: [q[0] - p[0], q[1] - p[1]] });
const hl = (y) => ({ p: [0, y], d: [1, 0] });
const vl = (x) => ({ p: [x, 0], d: [0, 1] });
const flip = (l) => ({ p: l.p, d: [-l.d[0], -l.d[1]] });

/** Signed distance from line l; positive on its left. */
function side(l, q) {
  return (l.d[0] * (q[1] - l.p[1]) - l.d[1] * (q[0] - l.p[0])) / Math.hypot(...l.d);
}

/** Line l moved g to its left. */
function shift(l, g) {
  const n = Math.hypot(...l.d);
  return { p: [l.p[0] - (l.d[1] / n) * g, l.p[1] + (l.d[0] / n) * g], d: l.d };
}

function meet(a, b) {
  const den = a.d[0] * b.d[1] - a.d[1] * b.d[0];
  const t = ((b.p[0] - a.p[0]) * b.d[1] - (b.p[1] - a.p[1]) * b.d[0]) / den;
  return [a.p[0] + t * a.d[0], a.p[1] + t * a.d[1]];
}

/** The part of a convex polygon lying at least g to the left of line l: a stencil cut. */
function keepLeft(pts, l, g = 0) {
  const cl = shift(l, g);
  const out = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    const sa = side(cl, a);
    const sb = side(cl, b);
    if (sa >= 0) out.push(a);
    if (sa >= 0 !== sb >= 0) {
      const t = sa / (sa - sb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out.filter((p, i) => Math.hypot(p[0] - out[(i + 1) % out.length][0], p[1] - out[(i + 1) % out.length][1]) > 0.01);
}
const keepRight = (pts, l, g = 0) => keepLeft(pts, flip(l), g);

/* ------------------------------------------------------------------
   Primitives
------------------------------------------------------------------- */
const box = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const rect = (x0, y0, x1, y1) => poly(box(x0, y0, x1, y1));

/** A polygon. A point may carry a third value, its own corner radius. */
const P = (pts, opts = {}) => ({
  shape: poly(pts.map(([x, y]) => [x, y])),
  corners: pts.filter((p) => p.length > 2),
  ...opts,
});

/** A full ellipse; with hole = true it cuts a counter out of the shape around it. */
const oval = (cx, cy, rx, ry, hole = false) => ({ shape: [A([cx, cy], rx, ry, 0, TAU)], hole });

/**
 * A diagonal stroke with flat (horizontal) ends and an even weight, measured square to the stroke.
 * b and t place the bottom and top ends by their left edge, right edge or centre.
 * L and Rt are its left and right edges as lines, pointing up.
 */
function slant({ yb, yt, b, t, w = WD }) {
  let wh = w;
  let xb = 0;
  let xt = 0;
  for (let i = 0; i < 12; i++) {
    xb = b.center ?? (b.left !== undefined ? b.left + wh / 2 : b.right - wh / 2);
    xt = t.center ?? (t.left !== undefined ? t.left + wh / 2 : t.right - wh / 2);
    wh = w / Math.abs(Math.sin(Math.atan2(yt - yb, xt - xb)));
  }
  const at = (y) => xb + ((xt - xb) * (y - yb)) / (yt - yb);
  const left = (y) => at(y) - wh / 2;
  const right = (y) => at(y) + wh / 2;
  const pts = (y0 = yb, y1 = yt) => [[left(y0), y0], [right(y0), y0], [right(y1), y1], [left(y1), y1]];
  return {
    wh,
    at,
    left,
    right,
    pts,
    shape: (y0, y1) => poly(pts(y0, y1)),
    L: ln([left(yb), yb], [left(yt), yt]),
    Rt: ln([right(yb), yb], [right(yt), yt]),
  };
}

function cutAngle(cx, cy, rx, ry, spec) {
  if (spec.a !== undefined) return rad(spec.a);
  const near = rad(spec.near);
  let cands;
  if (spec.x !== undefined) {
    const t = Math.acos(Math.max(-1, Math.min(1, (spec.x - cx) / rx)));
    cands = [t, -t];
  } else if (spec.y !== undefined) {
    const t = Math.asin(Math.max(-1, Math.min(1, (spec.y - cy) / ry)));
    cands = [t, Math.PI - t];
  } else {
    // where a straight line crosses the ellipse
    const { p, d } = spec.line;
    const ax = (p[0] - cx) / rx;
    const bx = d[0] / rx;
    const ay = (p[1] - cy) / ry;
    const by = d[1] / ry;
    const qa = bx * bx + by * by;
    const qb = 2 * (ax * bx + ay * by);
    const qc = ax * ax + ay * ay - 1;
    const disc = Math.sqrt(Math.max(0, qb * qb - 4 * qa * qc));
    cands = [(-qb + disc) / (2 * qa), (-qb - disc) / (2 * qa)].map((t) => Math.atan2(ay + t * by, ax + t * bx));
  }
  return cands
    .map((t) => t + TAU * Math.round((near - t) / TAU))
    .sort((p, q) => Math.abs(p - near) - Math.abs(q - near))[0];
}

const wrap = (d) => d - TAU * Math.round(d / TAU);

/**
 * A stroke along an ellipse, from `s` to `e` counter-clockwise.
 * Ends are cut by angle ({a}), by a vertical line ({x, near}), a horizontal line ({y, near})
 * or any line ({line, near}).
 */
function ring(cx, cy, rxo, ryo, s, e, wx = WO, wy = BO) {
  const rxi = rxo - wx;
  const ryi = ryo - wy;
  const ao0 = cutAngle(cx, cy, rxo, ryo, s);
  let ao1 = cutAngle(cx, cy, rxo, ryo, e);
  while (ao1 <= ao0) ao1 += TAU;
  const ai0 = ao0 + wrap(cutAngle(cx, cy, rxi, ryi, s) - ao0);
  const ai1 = ao1 + wrap(cutAngle(cx, cy, rxi, ryi, e) - ao1);
  const outer = A([cx, cy], rxo, ryo, ao0, ao1);
  const inner = A([cx, cy], rxi, ryi, ai1, ai0);
  return [outer, L(ptA(outer, ao1), ptA(inner, ai1)), inner, L(ptA(inner, ai0), ptA(outer, ao0))];
}

/** A ring split into two halves by vertical gaps, top and bottom: the logo's O. */
const splitRing = (cx, cy, rx, ry, wx = WO, wy = BO) => [
  { shape: ring(cx, cy, rx, ry, { x: cx - G / 2, near: 90 }, { x: cx - G / 2, near: 270 }, wx, wy), r: 16 },
  { shape: ring(cx, cy, rx, ry, { x: cx + G / 2, near: -90 }, { x: cx + G / 2, near: 90 }, wx, wy), r: 16 },
];

/**
 * A bowl: straight arms from the left, then a half ellipse on the right.
 * Used by B, D, P, R (starting inside the stem) and by the figures 3 and 5.
 */
function bowl({ x0, x0t = x0, x0b = x0, cx, y0, y1, rx, wx = WO, wb = B, wt = B }) {
  const cy = (y0 + y1) / 2;
  const ry = (y1 - y0) / 2;
  const cyi = (y0 + wb + y1 - wt) / 2;
  const ryi = (y1 - wt - y0 - wb) / 2;
  return [
    L([x0b, y0], [cx, y0]),
    A([cx, cy], rx, ry, -Math.PI / 2, Math.PI / 2),
    L([cx, y1], [x0t, y1]),
    L([x0t, y1], [x0t, y1 - wt]),
    L([x0t, y1 - wt], [cx, y1 - wt]),
    A([cx, cyi], rx - wx, ryi, Math.PI / 2, -Math.PI / 2),
    L([cx, y0 + wb], [x0b, y0 + wb]),
    L([x0b, y0 + wb], [x0b, y0]),
  ];
}

/** Builds one outline from lines and arcs (angles in degrees). */
function path(x, y) {
  const edges = [];
  const corners = [];
  const first = [x, y];
  let cur = first;
  const api = {
    to(x, y, r) {
      edges.push(L(cur, [x, y]));
      cur = [x, y];
      if (r !== undefined) corners.push([x, y, r]);
      return api;
    },
    arc(cx, cy, rx, ry, a0, a1) {
      const e = A([cx, cy], rx, ry, rad(a0), rad(a1));
      const s = start(e);
      if (Math.hypot(s[0] - cur[0], s[1] - cur[1]) > 0.01) edges.push(L(cur, s));
      edges.push(e);
      cur = end(e);
      return api;
    },
    close(opts = {}) {
      if (Math.hypot(cur[0] - first[0], cur[1] - first[1]) > 0.01) edges.push(L(cur, first));
      return { shape: edges, corners, ...opts };
    },
  };
  return api;
}

const norm = (s) => (Array.isArray(s) ? { shape: s } : s);

/** Turns shapes half a turn inside a box w wide: 6 becomes 9. */
function rot180(shapes, w) {
  const f = ([x, y]) => [w - x, H - y];
  return shapes.map(norm).map((s) => ({
    ...s,
    shape: s.shape.map((e) => (e.t === "L" ? L(f(e.a), f(e.b)) : A(f(e.c), e.rx, e.ry, e.a0 + Math.PI, e.a1 + Math.PI))),
    corners: (s.corners ?? []).map(([x, y, r]) => [...f([x, y]), r]),
  }));
}

/* ------------------------------------------------------------------
   Glyphs. def(char, shapes, left side bearing, right side bearing).
   The ink width is measured from the shapes.
------------------------------------------------------------------- */
const glyphs = {};
const def = (ch, shapes, sb = SB, sbR = sb) => (glyphs[ch] = { shapes, sb, sbR });

/* ---- A: the bar hangs off the left leg and stops short of the right leg, as in the logo ---- */
{
  const w = 740;
  const m = w / 2;
  const l = slant({ yb: 0, yt: H, b: { left: 0 }, t: { center: m } });
  const r = slant({ yb: 0, yt: H, b: { right: w }, t: { center: m } });
  const y0 = 150;
  const y1 = y0 + BM;
  const cut = shift(r.L, G); // parallel to the right leg, G inside the counter
  def("A", [
    P([
      [0, 0], [l.right(0), 0],
      [l.right(y0), y0, RI], meet(cut, hl(y0)), meet(cut, hl(y1)), [l.right(y1), y1, RI],
      [...meet(l.Rt, r.L), RI],
      [r.left(0), 0], [w, 0],
      [r.right(H), H, 56], [l.left(H), H, 56],
    ]),
  ], 12);
}

/* ---- B D P R: a stem, with bowls that start inside it ---- */
def("B", [
  rect(0, 0, W, H),
  bowl({ x0: W / 2, cx: 590 - 240, y0: 0, y1: 296 + BM, rx: 240, wt: BM }),
  bowl({ x0: W / 2, cx: 560 - 222, y0: 296, y1: H, rx: 222, wb: BM }),
], SB, 30);
def("D", [rect(0, 0, W, H), bowl({ x0: W / 2, cx: 650 - 330, y0: 0, y1: H, rx: 330 })], SB, 30);
def("P", [rect(0, 0, W, H), bowl({ x0: W / 2, cx: 590 - 240, y0: 262, y1: H, rx: 240, wb: BM })], SB, 28);
{
  // R: the leg stops short of the bowl, its top cut flat
  const y0 = 272;
  const leg = slant({ yb: 0, yt: y0 - G, b: { right: 610 }, t: { center: 340 } });
  def("R", [rect(0, 0, W, H), bowl({ x0: W / 2, cx: 590 - 236, y0, y1: H, rx: 236, wb: BM }), leg.shape()], SB, 16);
}

/* ---- C G O Q: round, from the logo's O and C ---- */
def("C", [{ shape: ring(362, 350, 362, 362, { a: 45 }, { a: 315 }), r: 44 }], 30, 22);
{
  // G: the bar's right end follows the outer circle, so it sits flush with the bowl
  const c = 362;
  const yb0 = 268;
  const yb1 = 400;
  const a0 = deg(Math.asin((yb0 - 350) / c));
  const a1 = deg(Math.asin((yb1 - 350) / c));
  const bar = path(c + 30, yb0)
    .to(c + c * Math.cos(rad(a0)), yb0)
    .arc(c, 350, c, c, a0, a1)
    .to(c + 30, yb1)
    .close();
  def("G", [{ shape: ring(c, 350, c, c, { a: 45 }, { a: 360 }), r: 44 }, bar], 30, 30);
}
def("O", splitRing(362, 350, 362, 362), 30);
{
  // Q: the split O, with a tail that starts inside the ring and ends flat below the baseline
  const c = [362, 350];
  const phi = rad(-50);
  const u = [Math.cos(phi), Math.sin(phi)];
  const n = [-u[1], u[0]];
  const at = (t, s) => [c[0] + u[0] * t + n[0] * s, c[1] + u[1] * t + n[1] * s];
  const e1 = ln(at(0, W / 2), at(1, W / 2));
  const e2 = ln(at(0, -W / 2), at(1, -W / 2));
  const yEnd = -70;
  def("Q", [...splitRing(362, 350, 362, 362), P([at(280, -W / 2), at(280, W / 2), meet(e1, hl(yEnd)), meet(e2, hl(yEnd))])], 30, 10);
}

/* ---- E F H L: one outline each; the middle bar of E, F, H floats ---- */
def("E", [
  P([[0, 0], [520, 0], [520, B], [W, B, RI], [W, H - B, RI], [500, H - B], [500, H], [0, H]]),
  rect(W + G, 280, 470, 280 + BM),
], SB, 26);
def("F", [P([[0, 0], [W, 0], [W, H - B, RI], [500, H - B], [500, H], [0, H]]), rect(W + G, 270, 460, 270 + BM)], SB, 20);
def("H", [
  P([[0, 0], [W, 0], [W, 280, RI], [640 - W - G, 280], [640 - W - G, 280 + BM], [W, 280 + BM, RI], [W, H], [0, H]]),
  rect(640 - W, 0, 640, H),
]);
def("L", [P([[0, 0], [480, 0], [480, B], [W, B, RI], [W, H], [0, H]])], SB, 14);

/* ---- I J ---- */
def("I", [rect(0, 0, W, H)]);
{
  const w = 560;
  const cx = 280;
  const rx = 280;
  const ry = 270;
  const cy = ry - OS;
  def("J", [
    path(w - W, H).to(w, H).to(w, cy).arc(cx, cy, rx, ry, 0, -180).to(cx - rx + W, cy).arc(cx, cy, rx - W, ry - BO, -180, 0).close(),
  ], 24, SB);
}

/* ---- K: the arm joins the stem; the leg stops short of the arm ---- */
{
  const w = 620;
  const arm = slant({ yb: 270, yt: H, b: { center: W / 2 }, t: { right: w } });
  const leg = slant({ yb: 0, yt: 520, b: { right: w }, t: { center: 250 } });
  def("K", [
    rect(0, 0, W, H),
    P(keepRight(arm.pts(0, H), vl(W / 2))),
    P(keepRight(leg.pts(), arm.Rt, G)),
  ], SB, 12);
}

/* ---- M N: the diagonals lead; stems that meet them are cut parallel, as in the logo's N ---- */
{
  // M: the inner V joins the left stem; the right stem stops short of the right diagonal.
  // (A full-height free right stem was tried: it reads as "MI".)
  const w = 840;
  const m = w / 2;
  const d1 = slant({ yb: 0, yt: H, b: { center: m }, t: { left: 0 } });
  const d2 = slant({ yb: 0, yt: H, b: { center: m }, t: { right: w } });
  def("M", [
    P([
      [0, 0], [W, 0], [...meet(vl(W), d1.L), RI],
      [d1.left(0), 0], [d2.right(0), 0], [w, H], [d2.left(H), H],
      [...meet(d2.L, d1.Rt), RI], [d1.right(H), H], [0, H],
    ]),
    P(keepRight(box(w - W, 0, w, H), d2.Rt, G)),
  ]);
}
{
  const w = 680;
  const d = slant({ yb: 0, yt: H, b: { right: w }, t: { left: 0 } });
  def("N", [
    { shape: d.shape(), r: 48 },
    P(keepLeft(box(0, 0, W, H), d.L, G)),
    P(keepRight(box(w - W, 0, w, H), d.Rt, G)),
  ]);
}

/* ---- S: two arcs sharing the spine, joined with sharp corners so the seam disappears. Both ends are cut flat,
   level with the line: cut along the curve they made the letter look tilted ---- */
{
  // lighter horizontals than the other letters, or the counters close up
  const cx = 272;
  const ws = 136;
  const s0 = 286;
  const s1 = s0 + ws;
  const joint = [[cx, s0, 0], [cx, s1, 0]];
  def("S", [
    { shape: ring(cx, (s0 + H + OS) / 2, 258, (H + OS - s0) / 2, { y: 516, near: 10 }, { a: 270 }, WO, ws), corners: joint },
    { shape: ring(cx, (s1 - OS) / 2, cx, (s1 + OS) / 2, { y: 188, near: -170 }, { a: 90 }, WO, ws), corners: joint },
  ], 30);
}

/* ---- T: the stem floats under the bar ---- */
def("T", [{ shape: rect(0, H - B, 640, H), r: 40 }, rect(320 - W / 2, 0, 320 + W / 2, H - B - G)], 14);

/* ---- U: the left stem runs into the bowl; the right stem floats above it ---- */
{
  const w = 640;
  const cx = w / 2;
  const ry = 300;
  const cy = ry - OS;
  def("U", [
    path(W, H).to(0, H).to(0, cy).arc(cx, cy, cx, ry, 180, 360).to(w - W, cy).arc(cx, cy, cx - W, ry - BO, 360, 180).close(),
    rect(w - W, cy + G, w, H),
  ]);
}

/* ---- V W X Y Z ---- */
{
  // V: the right arm runs to the baseline; the left arm stops short of it
  const w = 740;
  const m = w / 2;
  const r = slant({ yb: 0, yt: H, b: { center: m }, t: { right: w } });
  const l = slant({ yb: 0, yt: H, b: { center: m }, t: { left: 0 } });
  def("V", [r.shape(), P(keepLeft(l.pts(), r.L, G))], 12);
}
{
  // W: like V, then a second V joined solidly; all four arms share one slope
  const w = 1040;
  let wh = WD;
  for (let i = 0; i < 12; i++) wh = WD / Math.sin(Math.atan2(H, (w / 2 - wh / 2) / 2));
  const q1 = (wh / 2 + w / 2) / 2;
  const q3 = (w / 2 + w - wh / 2) / 2;
  const arm = (xb, xt) => slant({ yb: 0, yt: H, b: { center: xb }, t: { center: xt } });
  const a = arm(q1, wh / 2);
  const b = arm(q1, w / 2);
  const c = arm(q3, w / 2);
  const d = arm(q3, w - wh / 2);
  def("W", [
    P(keepLeft(a.pts(), b.L, G)),
    P([
      [b.left(0), 0], [b.right(0), 0], [...meet(b.Rt, c.L), RI],
      [c.left(0), 0], [c.right(0), 0], [d.right(H), H], [d.left(H), H],
      [...meet(d.L, c.Rt), RI], [c.right(H), H], [b.left(H), H],
    ]),
  ], 12);
}
{
  // X: one diagonal runs through; the other is split around it
  const w = 720;
  const s1 = slant({ yb: 0, yt: H, b: { left: 0 }, t: { right: w } });
  const s2 = slant({ yb: 0, yt: H, b: { right: w }, t: { left: 0 } });
  def("X", [s1.shape(), P(keepLeft(s2.pts(), s1.L, G)), P(keepRight(s2.pts(), s1.Rt, G))], 12);
}
{
  // Y: the arms join; the stem floats under them
  const w = 720;
  const m = w / 2;
  const yj = 290;
  const l = slant({ yb: yj, yt: H, b: { center: m }, t: { left: 0 } });
  const r = slant({ yb: yj, yt: H, b: { center: m }, t: { right: w } });
  def("Y", [
    P([[l.left(yj), yj], [r.right(yj), yj], [w, H], [r.left(H), H], [...meet(r.L, l.Rt), RI], [l.right(H), H], [0, H]]),
    rect(m - W / 2, 0, m + W / 2, yj - G),
  ], 12);
}
{
  // Z: the diagonal hangs from the top bar and stops short of the bottom one
  const w = 620;
  const d = slant({ yb: B + G, yt: H, b: { left: 0 }, t: { right: w } });
  def("Z", [
    P([
      [0, H], [0, H - B], [...meet(d.L, hl(H - B)), RI], [0, B + G],
      [d.right(B + G), B + G], [...meet(d.Rt, hl(H - B)), RI], [w, H - B], [w, H],
    ]),
    rect(0, 0, w + 10, B),
  ], 30);
}

/* ---- figures: solid, except 4 (free stem) and 7 (free diagonal). The 0 is closed and narrower than the split O ---- */
def("0", [oval(290, 350, 290, 362), oval(290, 350, 290 - WO, 362 - BO, true)], 30);
{
  const w = 400;
  const xs = w - W;
  const flag = slant({ yb: H - 240, yt: H, b: { left: 0 }, t: { right: w - W / 2 } });
  def("1", [
    P([[xs, 0], [w, 0], [w, H], [flag.left(H), H], [0, H - 240], [flag.right(H - 240), H - 240], [...meet(flag.Rt, vl(xs)), RI]]),
  ], 24, SB);
}
{
  // 2: the diagonal leaves the bowl along its tangent, so the curve runs straight into it
  const w = 560;
  const ro = 270;
  const ri = ro - W;
  const c = [w / 2, H + OS - ro];
  const at = (r, phi) => [c[0] + r * Math.cos(phi), c[1] + r * Math.sin(phi)];
  const dir = (phi) => [Math.sin(phi), -Math.cos(phi)];
  const land = (phi) => {
    const p = at(ri, phi);
    const d = dir(phi);
    return p[0] + (d[0] * (B - p[1])) / d[1];
  };
  // find the angle where the diagonal's upper edge reaches the base bar just past its left end,
  // so the diagonal and the bar meet in one corner
  let phi = rad(-80);
  while (land(phi) < -30 && phi < rad(-20)) phi += rad(0.05);
  const po = at(ro, phi);
  const pi = at(ri, phi);
  const d = dir(phi);
  const down = (p) => [p[0] + (d[0] * (B / 2 - p[1])) / d[1], B / 2];
  const seam = [[...po, 0], [...pi, 0]];
  def("2", [
    { shape: ring(c[0], c[1], ro, ro, { a: deg(phi) }, { a: 160 }, W, W), corners: seam },
    { ...P(keepRight([pi, po, down(po), down(pi)], vl(0))), corners: seam },
    rect(0, 0, w, B),
  ], 28);
}
def("3", [
  bowl({ x0t: 30, x0b: 170, cx: 540 - 230, y0: 292, y1: H, rx: 230, wb: BM }),
  bowl({ x0t: 170, x0b: 10, cx: 560 - 250, y0: 0, y1: 292 + BM, rx: 250, wt: BM }),
], 26, 30);
{
  // 4: the bar crosses the stem; the diagonal stops short of the stem, cut parallel to it
  const w = 620;
  const xs = w - 60 - W;
  const xc = xs - G;
  const yb = 150;
  const yt = yb + B;
  const d = slant({ yb, yt: H, b: { left: 0 }, t: { right: xc + 40 } });
  def("4", [
    P([
      [0, yb], [xs, yb, RI], [xs, 0], [xs + W, 0], [xs + W, yb, RI], [w, yb], [w, yt], [xs + W, yt, RI],
      [xs + W, H], [xs, H], [xs, yt, RI], [...meet(d.Rt, hl(yt)), RI], [...meet(d.Rt, vl(xc)), RI],
      [xc, H], [d.left(H), H], [...meet(d.L, hl(yt)), RI], [0, yt],
    ]),
  ], 20, 24);
}
def("5", [
  P([[20, 360], [20 + W, 360], [20 + W, H - B, RI], [560, H - B], [560, H], [20, H]]),
  bowl({ x0t: 20, x0b: 0, cx: 560 - 250, y0: 0, y1: 430, rx: 250, wt: BM }),
], 24, 30);
const six = (() => {
  // a closed bowl, with a stroke leaving it along its tangent
  const w = 580;
  const ro = 280;
  const ri = ro - WO;
  const c = [w / 2, ro - OS];
  const phi = rad(158);
  const po = [c[0] + ro * Math.cos(phi), c[1] + ro * Math.sin(phi)];
  const pi = [c[0] + ri * Math.cos(phi), c[1] + ri * Math.sin(phi)];
  const d = [Math.sin(phi), -Math.cos(phi)];
  const top = (p) => [p[0] + (d[0] * (H - p[1])) / d[1], H];
  return [oval(c[0], c[1], ro, ro), oval(c[0], c[1], ri, ri, true), P([[...pi, 0], [...po, 0], top(po), top(pi)])];
})();
def("6", six, 30);
{
  const w = 560;
  const d = slant({ yb: 0, yt: H - B - G, b: { left: 90 }, t: { right: w } });
  def("7", [rect(0, H - B, w, H), d.shape()], 24, 20);
}
{
  // 8: two closed bowls sharing the middle bar
  const cx = 290;
  const m0 = 282;
  const m1 = 422;
  const lo = { cy: (m1 - OS) / 2, ry: (m1 + OS) / 2, rx: 290 };
  const up = { cy: (m0 + H + OS) / 2, ry: (H + OS - m0) / 2, rx: 262 };
  def("8", [
    oval(cx, lo.cy, lo.rx, lo.ry),
    oval(cx, (BO - OS + m0) / 2, lo.rx - WO, (m0 - BO + OS) / 2, true),
    oval(cx, up.cy, up.rx, up.ry),
    oval(cx, (m1 + H + OS - BO) / 2, up.rx - WO, (H + OS - BO - m1) / 2, true),
  ], 30);
}
def("9", rot180(six, 580), 30);

/* ---- punctuation ---- */
const D = 172; // dot
const dot = (x, y) => ({ shape: rect(x, y, x + D, y + D), r: 40 });
const comma = (y) => P([[40, y + D], [40 + D, y + D], [130, y - 150], [10, y - 150]]);
def(".", [dot(0, 0)], 34);
def(",", [comma(0)], 30);
def(":", [dot(0, 400), dot(0, 0)], 34);
def(";", [dot(40, 400), comma(0)], 30);
def("!", [rect(6, D + G, 6 + W, H), dot(0, 0)], 34);
{
  // ? : one outline, the hook curling into a stem
  const cx = 250;
  const rx = 250;
  const ry = 205;
  const cy = H + OS - ry;
  const ryi = ry - BO;
  def("?", [
    path(cx + rx * Math.cos(rad(160)), cy + ry * Math.sin(rad(160)))
      .arc(cx, cy, rx, ry, 160, -90)
      .to(cx, D + G)
      .to(cx - W, D + G)
      .to(cx - W, cy - ryi)
      .arc(cx, cy, rx - WO, ryi, -90, 160)
      .close(),
    dot(cx - W / 2 - D / 2, 0),
  ], 26);
}
def("'", [rect(0, H - 250, 130, H)], 34);
def('"', [rect(0, H - 250, 130, H), rect(190, H - 250, 320, H)], 34);
{
  const closing = (x) => P([[x + 36, H], [x + 186, H], [x + 106, H - 260], [x, H - 260]]);
  const opening = (x) => P([[x, H - 260], [x + 150, H - 260], [x + 186, H], [x + 80, H]]);
  def("’", [closing(0)], 30);
  def("‘", [opening(0)], 30);
  def("”", [closing(0), closing(216)], 30);
  def("“", [opening(0), opening(216)], 30);
}
def("-", [rect(0, 282, 300, 418)], 30);
def("–", [rect(0, 282, 520, 418)], 24);
def("—", [rect(0, 282, 920, 418)], 24);
def("(", [{ shape: ring(360, 350, 360, 470, { a: 122 }, { a: 238 }, 150, 150), r: 30 }], 40, 24);
def(")", [{ shape: ring(0, 350, 360, 470, { a: -58 }, { a: 58 }, 150, 150), r: 30 }], 24, 40);
def("/", [slant({ yb: -60, yt: H + 60, b: { left: 0 }, t: { right: 420 }, w: 140 }).shape()], 16);
def("+", [rect(0, 280, 520, 420), rect(190, 90, 330, 610)], 30);
{
  // & : a closed loop on top, a bowl below that starts inside the loop's lower band,
  // and a leg from the loop to the bottom right. The bowl stops short of the leg.
  // Lighter strokes than the letters, or the counters close up.
  const leg = slant({ yb: 0, yt: 430, b: { right: 720 }, t: { left: 150 }, w: 136 });
  def("&", [
    oval(240, 510, 205, 202),
    oval(240, 530, 75, 62, true),
    ring(240, 222, 240, 234, { a: 70 }, { line: shift(leg.L, G), near: -40 }, 140, 130),
    leg.shape(),
  ], 26, 14);
}
{
  const w = 760;
  def("%", [
    oval(140, 540, 140, 160), oval(140, 540, 46, 70, true),
    oval(w - 140, 160, 140, 160), oval(w - 140, 160, 46, 70, true),
    slant({ yb: 0, yt: H, b: { left: 250 }, t: { right: w - 250 }, w: 120 }).shape(),
  ], 24);
}
// the voice bars of the logo, short tall medium, on U+E000
def("", [
  { shape: rect(0, 250, 70, 450), r: 35 },
  { shape: rect(130, 80, 200, 620), r: 35 },
  { shape: rect(260, 180, 330, 520), r: 35 },
], 40);

/* ------------------------------------------------------------------
   Build the font
------------------------------------------------------------------- */
const NAMES = {
  ".": "period", ",": "comma", ";": "semicolon", ":": "colon", "!": "exclam", "?": "question",
  "-": "hyphen", "–": "endash", "—": "emdash", "'": "quotesingle", '"': "quotedbl",
  "’": "quoteright", "‘": "quoteleft", "”": "quotedblright", "“": "quotedblleft",
  "(": "parenleft", ")": "parenright", "/": "slash", "+": "plus", "&": "ampersand", "%": "percent",
  "": "voicebars",
};
const DIGITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

const moveEdges = (edges, dx) =>
  edges.map((e) => (e.t === "L" ? L([e.a[0] + dx, e.a[1]], [e.b[0] + dx, e.b[1]]) : A([e.c[0] + dx, e.c[1]], e.rx, e.ry, e.a0, e.a1)));

function inkX(shapes) {
  let x0 = Infinity;
  let x1 = -Infinity;
  for (const s of shapes)
    for (const p of samplePts(s.shape, 180)) {
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
    }
  return [x0, x1];
}

const notdef = new opentype.Path();
draw(notdef, rect(60, 0, 540, H), 0);
draw(notdef, rect(120, 60, 480, H - 60), 0, [], true);

const out = [
  new opentype.Glyph({ name: ".notdef", unicode: 0, advanceWidth: 600, path: notdef }),
  new opentype.Glyph({ name: "space", unicode: 32, advanceWidth: 250, path: new opentype.Path() }),
  new opentype.Glyph({ name: "nbspace", unicode: 160, advanceWidth: 250, path: new opentype.Path() }),
];

for (const [ch, g] of Object.entries(glyphs)) {
  const shapes = g.shapes.map(norm);
  const [x0, x1] = inkX(shapes);
  const dx = g.sb - x0;
  const p = new opentype.Path();
  for (const s of shapes) {
    const corners = (s.corners ?? []).map(([x, y, r]) => [x + dx, y, r]);
    draw(p, moveEdges(s.shape, dx), s.r ?? R, corners, s.hole);
  }
  mergeShapes(p, ch);
  const code = ch.codePointAt(0);
  const name = /[A-Z]/.test(ch) ? ch : /[0-9]/.test(ch) ? DIGITS[+ch] : NAMES[ch];
  const glyph = new opentype.Glyph({ name, unicode: code, advanceWidth: Math.round(g.sb + x1 - x0 + g.sbR), path: p });
  if (/[A-Z]/.test(ch)) glyph.addUnicode(code + 32); // unicase: a-z draw the capitals
  out.push(glyph);
}

const font = new opentype.Font({
  familyName: "Voctan Display",
  styleName: "Bold",
  unitsPerEm: UPM,
  // ascender + descender = 1em, with the capitals centred in it
  ascender: 850,
  descender: -150,
  weightClass: 700,
  designer: "Voctan",
  manufacturer: "Voctan",
  version: "2.000",
  description: "Capitals-only stencil display face drawn from the Voctan wordmark.",
  glyphs: out,
});

// letters and the marks that stand beside them; figures keep their own widths, so prices line up
const pairs = pairSpacing(out, (g) => /^[A-Z]$/.test(g.name) || ["period", "comma", "quoteright", "quotesingle"].includes(g.name));
const otf = addPairSpacing(Buffer.from(font.toArrayBuffer()), pairs);
writeFileSync(join(OTF_OUT, "VoctanDisplay.otf"), otf);
writeFileSync(join(WOFF_OUT, "VoctanDisplay.woff2"), Buffer.from(await compress(otf)));
console.log(`glyphs: ${out.length}, spaced pairs: ${pairs.length}, otf: ${otf.length} bytes`);
