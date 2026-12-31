"use client";

import { useLayoutEffect, useState, type CSSProperties } from "react";

const LEVELS = 6;
/** The space between two levels, as on the home statement (globals.css, .is-contact). */
const STEP_REM = 3.75;

/** Is (x, y) on a level of side t? A square from the corner, its far corner rounded by 0.6 of its side (globals.css, .terrace). */
function isOn(x: number, y: number, t: number) {
  const c = 0.4 * t;
  const r = 0.6 * t;
  return x <= t && y <= t && (x <= c || y <= c || (x - c) ** 2 + (y - c) ** 2 <= r * r);
}

/** The smallest level that holds (x, y). The levels grow from the corner, so a search finds it. */
function sideFor(x: number, y: number) {
  let lo = Math.max(x, y);
  let hi = 3 * lo + 1;
  if (isOn(x, y, lo)) return lo;
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2;
    if (isOn(x, y, mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** Where an element lies on the page before any transform: offsetLeft and offsetTop leave the reveal motion out. */
function pageBox(el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, right: x + el.offsetWidth, bottom: y + el.offsetHeight };
}

/**
 * The home statement's white levels, rising from the top-left corner of the Contact page. The solid one is sized from
 * the words in `[data-terrace-words]`: the title, the line under it and the four rows all stand on it, so no edge runs
 * through a word. The other five follow it close together, as on the home page. On large screens they fade out before
 * the form (`[data-terrace-beside]`).
 */
export function ContactTerraces() {
  const [size, setSize] = useState<{ solid: number; s: number; fade: number } | null>(null);

  useLayoutEffect(() => {
    const words = document.querySelector<HTMLElement>("[data-terrace-words]");
    const beside = document.querySelector<HTMLElement>("[data-terrace-beside]");
    if (!words) return;

    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const room = 2.5 * rem; // white kept around the words
      const points: [number, number][] = [];

      // the title: the right end of its letters, not of its full-width lines
      words.querySelectorAll<HTMLElement>("h1 > span > span").forEach((line) => {
        const moved = line.getBoundingClientRect().top + window.scrollY - pageBox(line).y;
        const range = document.createRange();
        range.selectNodeContents(line);
        for (const r of range.getClientRects()) {
          points.push([r.right + window.scrollX, r.bottom + window.scrollY - moved]);
        }
      });
      // the line under it and the rows
      words.querySelectorAll<HTMLElement>(":scope > p, :scope > ul").forEach((el) => {
        const b = pageBox(el);
        points.push([b.right, b.bottom]);
      });
      if (!points.length) return;

      const t = Math.max(...points.map(([x, y]) => sideFor(x + room, y + room)));
      // beside the form (large screens) the levels are gone before its edge; under it, nothing needs to fade
      const b = beside ? pageBox(beside) : null;
      const isBeside = b !== null && b.y < pageBox(words).bottom && b.x > t * 0.5;
      const solid = Math.ceil(t);
      setSize({ solid, s: solid + (LEVELS - 1) * STEP_REM * rem, fade: isBeside ? b.x - rem : 1e5 });
    };

    measure();
    document.fonts?.ready.then(measure);
    const late = window.setTimeout(measure, 1500);
    const watch = new ResizeObserver(measure);
    watch.observe(words);
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(late);
      watch.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 overflow-x-clip">
      <div
        className={`corner-terraces is-contact absolute top-0 left-0${size ? " is-set" : ""}`}
        style={size ? ({ "--solid": `${size.solid}px`, "--s": `${size.s}px`, "--fade": `${size.fade}px` } as CSSProperties) : undefined}
      >
        {Array.from({ length: LEVELS }, (_, i) => (
          <span key={i} className="terrace" style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
