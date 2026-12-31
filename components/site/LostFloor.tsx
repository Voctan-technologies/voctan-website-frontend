"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ALL_LANGUAGES } from "@/lib/languages";

/** Steps going down into the page, largest first. Sizes are in tenths of a rem, as `.lost-rings` sets them. */
const RINGS = 7;
const OUTER = 1100;
const STEP = 130;

/** Each step carries the names on its tread, from the second-smallest out; the smallest lies under the number. */
const WRITTEN = RINGS - 1;

const NAMES = ALL_LANGUAGES.map((l) => ({ code: l.code, name: l.native }));

/** Enough names to go round the largest step more than once; the ones that don't fit are hidden after measuring. */
const REPEAT = 6;

/**
 * The floor of the 404 page: rings stepping down like a round staircase, each tread with the language names written into
 * it, the way words are carved in stone. The steps turn very slowly, in turn one way and the other. After the fonts load,
 * each ring keeps as many whole names as fit and spreads them evenly, so no name is cut where the circle closes.
 */
export function LostFloor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let alive = true;

    const fit = () => {
      if (!alive) return;
      el.querySelectorAll<SVGTextElement>("text[data-r]").forEach((text) => {
        const length = 2 * Math.PI * Number(text.dataset.r);
        const parts = [...text.querySelectorAll<SVGTSpanElement>("tspan")];
        parts.forEach((p) => {
          p.style.display = "";
          p.removeAttribute("dx");
        });
        const widths = parts.map((p) => p.getComputedTextLength());
        const minGap = Number(text.dataset.gap);
        let used = 0;
        let kept = 0;
        while (kept < parts.length && used + widths[kept] + minGap <= length) used += widths[kept++] + minGap;
        // what is left over is shared by every gap, the seam's included
        const gap = (length - (used - kept * minGap)) / Math.max(kept, 1);
        parts.forEach((p, i) => {
          if (i >= kept) p.style.display = "none";
          else p.setAttribute("dx", String(i === 0 ? gap / 2 : gap));
        });
      });
      el.dataset.fit = "";
    };

    fit();
    document.fonts?.ready.then(fit);
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div ref={root} aria-hidden className="lost-rings">
      {Array.from({ length: RINGS }, (_, i) => {
        const size = OUTER - i * STEP;
        const written = i < WRITTEN;
        // the tread is the band between this ring's edge and the next one in; the words sit in its middle
        const r = size / 2 - STEP / 4;
        const font = 15 - i;
        // each ring starts its names somewhere else, so neighbours don't line up
        const names = Array.from({ length: REPEAT }, () => NAMES)
          .flat()
          .slice((i * 3) % NAMES.length);
        return (
          <span key={i} style={{ "--i": i } as CSSProperties}>
            {written && (
              <svg viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} className="lost-tread">
                <path id={`lost-${i}`} d={`M 0 ${-r} A ${r} ${r} 0 1 1 0 ${r} A ${r} ${r} 0 1 1 0 ${-r}`} fill="none" />
                <text data-r={r} data-gap={font * 2.2} fontSize={font} dominantBaseline="central">
                  <textPath href={`#lost-${i}`}>
                    {names.map((n, k) => (
                      <tspan key={k} lang={n.code}>
                        {n.name}
                      </tspan>
                    ))}
                  </textPath>
                </text>
              </svg>
            )}
          </span>
        );
      })}
    </div>
  );
}
