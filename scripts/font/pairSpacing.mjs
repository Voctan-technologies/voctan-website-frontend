/*
  Spacing for letter pairs (kerning).

  Side bearings alone leave holes between slanted letters: in SAY, the A leans away from the Y and the pair falls apart.
  pairSpacing() measures the white between every two letters, row by row, and pulls together the pairs that have clearly
  more of it than two round letters (OO), never closer than NEAREST. Pairs that stand too close (NT, TI, TY: the bar of
  the T runs into its neighbour) are pushed apart to APART.

  opentype.js cannot write this into a font, so addPairSpacing() adds the table (GPOS) itself.
*/

const ROWS = { from: 10, to: 690, step: 10 }; // the height of the capitals
const DEPTH = 190; // white further in than this does not count: it belongs to the letter
const PULL = 1.25; // how strongly the extra white is taken away; judged by eye on SAY, AVATAR and LAYOUT
const LEAST = 15; // smaller corrections are not worth a rule
const NEAREST = 95; // two shapes stay this far apart, also across a few rows
const APART = 78; // the least room between two letters. Titles take 35 back (.h-display), which leaves a little more than a stencil cut (40)
const REACH = 40; // rows above and below that count for NEAREST

/** The path as straight pieces, close enough to measure. */
function lines(commands) {
  const out = [];
  let at;
  let first;
  const add = (x, y) => {
    out.push([at, [x, y]]);
    at = [x, y];
  };
  for (const c of commands) {
    if (c.type === "M") at = first = [c.x, c.y];
    else if (c.type === "L") add(c.x, c.y);
    else if (c.type === "Z") add(...first);
    else {
      const [x0, y0] = at;
      // a quadratic curve as a cubic one
      const [x1, y1, x2, y2] =
        c.type === "C"
          ? [c.x1, c.y1, c.x2, c.y2]
          : [
              x0 + (2 / 3) * (c.x1 - x0),
              y0 + (2 / 3) * (c.y1 - y0),
              c.x + (2 / 3) * (c.x1 - c.x),
              c.y + (2 / 3) * (c.y1 - c.y),
            ];
      for (let i = 1; i <= 12; i++) {
        const t = i / 12;
        const u = 1 - t;
        add(
          u ** 3 * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * c.x,
          u ** 3 * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * c.y,
        );
      }
    }
  }
  return out;
}

/** For each row, the white left and right of the letter inside its own width. Infinity: nothing is drawn there. */
function sides(glyph) {
  const left = [];
  const right = [];
  const all = lines(glyph.path.commands);
  for (let y = ROWS.from; y <= ROWS.to; y += ROWS.step) {
    let x0 = Infinity;
    let x1 = -Infinity;
    for (const [a, b] of all) {
      if (a[1] <= y === b[1] <= y) continue;
      const x = a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]);
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
    }
    left.push(x0);
    right.push(x1 === -Infinity ? Infinity : glyph.advanceWidth - x1);
  }
  return { left, right };
}

const white = (a, b) =>
  a.right.reduce((sum, r, i) => sum + Math.min(r, DEPTH) + Math.min(b.left[i], DEPTH), 0) / a.right.length;

function nearest(a, b) {
  const reach = REACH / ROWS.step;
  let least = Infinity;
  a.right.forEach((r, i) => {
    for (let j = Math.max(0, i - reach); j <= Math.min(b.left.length - 1, i + reach); j++)
      least = Math.min(least, r + b.left[j]);
  });
  return least;
}

/** [first, second, units] for every pair that needs it, by position in `glyphs`. `isLetter` picks who takes part. */
export function pairSpacing(glyphs, isLetter) {
  const picked = glyphs.map((g, i) => ({ i, g })).filter(({ g }) => isLetter(g));
  const measured = picked.map(({ i, g }) => ({ i, name: g.name, ...sides(g) }));
  const o = measured.find((m) => m.name === "O");
  const normal = white(o, o);
  const out = [];
  for (const a of measured)
    for (const b of measured) {
      const near = nearest(a, b);
      const pull = Math.min((white(a, b) - normal) * PULL, near - NEAREST);
      const units = Math.round(pull / 5) * 5;
      if (units >= LEAST) out.push([a.i, b.i, -units]);
      else if (near < APART) out.push([a.i, b.i, Math.round(APART - near)]);
    }
  return out;
}

/** The GPOS table: one "kern" feature with one lookup, a list of pairs. */
function gposTable(pairs) {
  const firsts = [...new Set(pairs.map((p) => p[0]))].sort((a, b) => a - b);
  const sets = firsts.map((f) => pairs.filter((p) => p[0] === f).sort((a, b) => a[1] - b[1]));
  const u16 = (...n) => n.flatMap((v) => [(v >> 8) & 255, v & 255]);
  const tag = (t) => [...t].map((c) => c.charCodeAt(0));

  // PairPos, format 1: only the first letter's width changes (value format 4)
  const headSize = 10 + 2 * sets.length;
  let at = headSize;
  const offsets = sets.map((s) => {
    const here = at;
    at += 2 + 4 * s.length;
    return here;
  });
  const pairPos = [
    ...u16(1, at, 4, 0, sets.length, ...offsets),
    ...sets.flatMap((s) => u16(s.length, ...s.flatMap(([, second, units]) => [second, units]))),
    ...u16(1, firsts.length, ...firsts), // coverage: who comes first
  ];
  if (pairPos.length > 65535) throw new Error("too many pairs for one table");

  // the same feature for every script
  const script = [...u16(4, 0), ...u16(0, 0xffff, 1, 0)];
  const tags = ["DFLT", "latn"];
  const scripts = [
    ...u16(tags.length),
    ...tags.flatMap((t, i) => [...tag(t), ...u16(2 + 6 * tags.length + script.length * i)]),
    ...tags.flatMap(() => script),
  ];
  const features = [...u16(1), ...tag("kern"), ...u16(8), ...u16(0, 1, 0)];
  const lookups = [...u16(1, 4), ...u16(2, 0, 1, 8)];
  const header = u16(1, 0, 10, 10 + scripts.length, 10 + scripts.length + features.length);
  return Buffer.from([...header, ...scripts, ...features, ...lookups, ...pairPos]);
}

const checksum = (data) => {
  let sum = 0;
  for (let i = 0; i < data.length; i += 4) sum = (sum + data.readUInt32BE(i)) >>> 0;
  return sum;
};
const padded = (data) => Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)]);

/** The same font file with the pair spacing in it. */
export function addPairSpacing(otf, pairs) {
  const tables = [];
  for (let i = 0; i < otf.readUInt16BE(4); i++) {
    const at = 12 + 16 * i;
    const start = otf.readUInt32BE(at + 8);
    tables.push({
      tag: otf.toString("latin1", at, at + 4),
      data: Buffer.from(otf.subarray(start, start + otf.readUInt32BE(at + 12))),
    });
  }
  tables.push({ tag: "GPOS", data: gposTable(pairs) });
  tables.sort((a, b) => (a.tag < b.tag ? -1 : 1));
  tables.find((t) => t.tag === "head").data.writeUInt32BE(0, 8); // filled in at the end

  const n = tables.length;
  const power = Math.floor(Math.log2(n));
  const head = Buffer.alloc(12 + 16 * n);
  otf.copy(head, 0, 0, 4);
  head.writeUInt16BE(n, 4);
  head.writeUInt16BE(16 * 2 ** power, 6);
  head.writeUInt16BE(power, 8);
  head.writeUInt16BE(16 * n - 16 * 2 ** power, 10);
  let at = head.length;
  let headAt = 0;
  tables.forEach((t, i) => {
    const to = 12 + 16 * i;
    const body = padded(t.data);
    head.write(t.tag, to, "latin1");
    head.writeUInt32BE(checksum(body), to + 4);
    head.writeUInt32BE(at, to + 8);
    head.writeUInt32BE(t.data.length, to + 12);
    if (t.tag === "head") headAt = at;
    at += body.length;
  });
  const file = Buffer.concat([head, ...tables.map((t) => padded(t.data))]);
  file.writeUInt32BE((0xb1b0afba - checksum(file)) >>> 0, headAt + 8);
  return file;
}
