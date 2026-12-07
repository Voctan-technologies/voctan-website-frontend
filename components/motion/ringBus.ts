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
export type RingStop = { at: string; m?: string; label?: string; sub?: string; lit?: string };

/** The data attributes that make an element a stop on the ring's journey. */
export function ringData(stop?: RingStop) {
  if (!stop) return {};
  return {
    "data-ring": stop.at,
    "data-ring-m": stop.m,
    "data-ring-label": stop.label,
    "data-ring-sub": stop.sub,
    "data-ring-lit": stop.lit,
  };
}
