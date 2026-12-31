/**
 * How sections talk to the voice ring without re-rendering React:
 * a section calls `setRing({...})` as it scrolls, and the ring updates its
 * centre label and lit languages directly in the DOM.
 */
export type RingState = {
  /** Big word in the centre of the ring. */
  label?: string;
  /** Small line under it. */
  sub?: string;
  /** Language codes whose names on the ring are lit. */
  lit?: string[];
  /** The centre's contrast swapped: a black disc with a white V. White with a black V when left out. */
  flip?: boolean;
};

type Listener = (s: RingState) => void;
const listeners = new Set<Listener>();
let last: RingState = {};

export function setRing(next: RingState) {
  last = { ...last, ...next };
  listeners.forEach((fn) => fn(last));
}

export function onRing(fn: Listener) {
  listeners.add(fn);
  fn(last);
  return () => {
    listeners.delete(fn);
  };
}

const live = new WeakMap<Element, () => RingState>();

/**
 * A section whose ring state changes as it scrolls (a pinned story) registers
 * how to read it, so the ring asks the section instead of using the stop's
 * fixed label when it arrives. Then a jump lands on the right state too.
 */
export function liveRing(el: Element, read: () => RingState) {
  live.set(el, read);
}

export function liveState(el: Element): RingState | null {
  return live.get(el)?.() ?? null;
}

/**
 * Where the ring goes when a section arrives, and what it shows there.
 * `at` and `m` are poses (see VoiceRing); `lit` is a comma list of language
 * codes, or "all".
 */
export type RingStop = {
  at: string;
  m?: string;
  label?: string;
  sub?: string;
  lit?: string;
  /** The first section only, when it pins itself: while it holds the page still, the ring moves on to here. */
  hold?: { at: string; m: string };
  /**
   * The ring stands still in this section: it comes in from below with it and leaves upwards with it. Its centre and
   * size are those of the empty square in the section marked `data-ring-seat`, so a drawing can meet its edge.
   */
  rides?: boolean;
};

/** The data attributes that make an element a stop on the ring's journey. */
export function ringData(stop?: RingStop) {
  if (!stop) return {};
  return {
    "data-ring": stop.at,
    "data-ring-m": stop.m,
    "data-ring-label": stop.label,
    "data-ring-sub": stop.sub,
    "data-ring-lit": stop.lit,
    "data-ring-hold-at": stop.hold?.at,
    "data-ring-hold-m": stop.hold?.m,
    "data-ring-rides": stop.rides ? "" : undefined,
  };
}

/** Where the ring is on the screen during a hold, in pixels, for a drawing that has to stay with it. */
export type RingMove = {
  x: number;
  y: number;
  /** the size of the disc in its centre */
  centre: number;
  /** where it stands before the hold */
  home: { x: number; y: number };
  /** how far the hold has run, from 0 to 1, and how far the ring has moved by then */
  held: number;
  moved: number;
};

/**
 * The moment in a hold when the ring has arrived and gets its centre. A drawing that ends there has to cover the
 * centre from LANDS to GONE, and be gone by the end of it.
 */
export const LANDS = 0.86;
export const GONE = 0.92;

const followers = new Set<(m: RingMove) => void>();
let lastMove: RingMove | null = null;

export function moveRing(m: RingMove) {
  // the rest of the page keeps the ring moving, but not this
  if (lastMove && (Object.keys(m) as (keyof RingMove)[]).every((k) => k === "home" || m[k] === lastMove?.[k])) return;
  lastMove = m;
  followers.forEach((fn) => fn(m));
}

export function onRingMove(fn: (m: RingMove) => void) {
  followers.add(fn);
  if (lastMove) fn(lastMove);
  return () => {
    followers.delete(fn);
  };
}

let clip = "none";
const clippers = new Set<(path: string) => void>();

/** Shows the ring only inside this shape (a CSS `clip-path` for the whole screen), or everywhere with "none". */
export function clipRing(path: string) {
  if (path === clip) return;
  clip = path;
  clippers.forEach((fn) => fn(path));
}

export function onRingClip(fn: (path: string) => void) {
  clippers.add(fn);
  fn(clip);
  return () => {
    clippers.delete(fn);
  };
}

/** The page with this ring is gone. */
export function forgetRingMove() {
  lastMove = null;
}
