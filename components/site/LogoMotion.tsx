import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { LOGO_PIECES } from "./logoPieces";

/*
 * The logo, moving: the loaders picked on 31 December (Projects/voctan-experiment, HANDOFF.md). All of them are CSS only
 * (globals.css, "Logo motion") and take the colour of the text round them. Each one stands still and whole when the
 * visitor asks for less motion.
 */

/** The logo's pieces, once per page (in the root layout), for the loaders below to point at. Masks must be in the page. */
export function LogoPieces() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs dangerouslySetInnerHTML={{ __html: LOGO_PIECES }} />
    </svg>
  );
}

/** The word's pieces in writing order, for the trace. */
const LETTERS = [["b1", "b2", "b3"], ["vl", "vr"], ["ol", "or"], ["c"], ["tb", "ts"], ["a"], ["nl", "nd", "nr"]];

/** L1d, the first load: each letter of VOCTAN draws its outline from the top, one after another, then fills. 4.2 s. */
export function WordmarkTrace({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 2648 451" aria-hidden className={cn("wm-trace", className)}>
      {LETTERS.map((pieces, i) => (
        <g key={pieces[0]} style={{ "--i": i } as CSSProperties}>
          {pieces.map((p) => (
            <use key={p} href={`#ws-${p}`} />
          ))}
        </g>
      ))}
    </svg>
  );
}

const MARK = ["l", "r", "b1", "b2", "b3"];

/** L1e, a wait inside a page: the mark stays faint and a run of ink flows through it in writing order. 1.8 s. */
export function LogoFlow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 570 443" aria-hidden className={cn("logo-flow", className)}>
      <g className="logo-flow-ghost">
        {MARK.map((p) => (
          <use key={p} href={`#m-${p}`} />
        ))}
      </g>
      {MARK.map((p) => (
        <g key={p} mask={`url(#flow-${p})`}>
          <use href={`#m-${p}`} />
        </g>
      ))}
    </svg>
  );
}

/** L7b, something running: only the three voice bars, dots that say a few words. `h` is the middle bar's height. */
export function TalkBars({ h = 18, className }: { h?: number; className?: string }) {
  return (
    <span aria-hidden className={cn("talk-bars", className)} style={{ "--h": `${h}px` } as CSSProperties}>
      <i />
      <i />
      <i />
    </span>
  );
}

/** L9a, a busy button: the wordmark's O turns half a turn, its halves parting and closing with a click. 1.5 s. */
export function TurningO({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg
      viewBox="567 8.5 447 447"
      aria-hidden
      className={cn("turning-o", className)}
      style={{ "--w": `${size}px` } as CSSProperties}
    >
      <g className="turning-o-o">
        <use className="turning-o-l" href="#w-ol" />
        <use className="turning-o-r" href="#w-or" />
      </g>
    </svg>
  );
}
