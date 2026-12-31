import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import "./art.css";

/*
  The small drawings the Solutions and About pages are built from; the home page borrows some. The same speaker
  figure stands in every picture: one voice, in every room. All of them are decorative, so they are hidden from screen readers.
*/

/** The letter "a", as each language writes it. */
export const LETTER: Record<string, string> = {
  hi: "अ",
  ta: "அ",
  bn: "অ",
  te: "అ",
  kn: "ಅ",
  ml: "അ",
  mr: "अ",
  gu: "અ",
  pa: "ਅ",
  en: "A",
};

/** Height of bar `i`, from 0.2 to 1. The same `seed` always draws the same voice. */
const barHeight = (i: number, seed: number) =>
  Math.round((0.2 + 0.8 * Math.abs(Math.sin(i * 1.7 + seed) * Math.cos(i * 0.43 + seed * 2.3))) * 100) / 100;

/** A voice as a row of round bars, in the current colour. `live`: it moves like speech. */
export function Wave({
  bars = 24,
  seed = 1,
  live = false,
  className,
}: {
  bars?: number;
  seed?: number;
  live?: boolean;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("flex items-center justify-between", className)}>
      {Array.from({ length: bars }, (_, i) => (
        <i
          key={i}
          className={cn("block w-[3px] rounded-full bg-current", live && "eq-bar")}
          style={
            {
              height: `${Math.round(barHeight(i, seed) * 100)}%`,
              "--d": `${-(((i * 21) % 115) / 100)}s`,
            } as CSSProperties
          }
        />
      ))}
    </span>
  );
}

export type FigureTone = "violet" | "dark" | "light" | "dim";

/**
 * A person from the shoulders up. Size it with a width; it is as tall as it is wide. It is cut off
 * at the bottom, for standing on an edge; `whole` rounds it off, for standing free.
 */
export function Figure({
  tone = "violet",
  whole = false,
  className,
}: {
  tone?: FigureTone;
  whole?: boolean;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("art-figure", `art-figure-${tone}`, whole && "art-figure-whole", className)}>
      <span className="art-head" />
      <span className="art-body" />
    </span>
  );
}

/** Sound leaving a mouth: rings that open to the right. Stands in a square; the mouth is its left middle. */
export function Sound({ className, rings = 4 }: { className?: string; rings?: number }) {
  return (
    <svg aria-hidden viewBox="0 0 100 200" fill="none" className={cn("overflow-visible", className)}>
      {Array.from({ length: rings }, (_, i) => {
        const r = 24 + i * 22;
        const x = Math.round(r * Math.cos(0.72) * 10) / 10;
        const y = Math.round(r * Math.sin(0.72) * 10) / 10;
        return (
          <path
            key={r}
            d={`M${x} ${100 - y}A${r} ${r} 0 0 1 ${x} ${100 + y}`}
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
            className="art-sound"
            style={{ "--i": i } as CSSProperties}
          />
        );
      })}
    </svg>
  );
}

/** One letter in a round tile, for a language. */
export function LetterTile({ code, className }: { code: string; className?: string }) {
  return (
    <span
      aria-hidden
      lang={code}
      className={cn("grid flex-none place-items-center rounded-full leading-none", className)}
    >
      {LETTER[code]}
    </span>
  );
}
