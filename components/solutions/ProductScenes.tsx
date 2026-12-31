"use client";

import { Captions, Check, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { SPOKEN } from "@/components/home/RoomScenes";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES, SOURCE, TARGETS } from "@/lib/languages";

/*
  What each product does, as one picture (Products.tsx):
    Studio     one video goes in, and finished videos come out
    Streamer   you speak into a microphone, and each viewer hears their own language
    Live       a broadcast that is already on air, with a language menu on it

  The photos are in public/products, from Unsplash, and chosen because nobody can be recognised in them:
    video  NWmotCvFLTc (mirrored)      microphone  PMN6wntEQtQ (mirrored)      stadium  UxektwAqMVw
*/

const SIZES = "(width >= 64rem) 42vw, 100vw";
const nameOf = (code: string) => ALL_LANGUAGES.find((l) => l.code === code)?.native ?? code;

/** Lines that part from one point on the left, at the height `from`, to each height in `to` on the right, in percent. */
function Parting({ from = 50, to, className }: { from?: number; to: number[]; className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      className={cn("use-parting absolute inset-y-0 h-full overflow-visible", className)}
    >
      {to.map((y) => (
        <path key={y} d={`M0 ${from}C55 ${from} 45 ${y} 100 ${y}`} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}

function LiveBadge() {
  return (
    <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink">
      <span className="blink size-2 rounded-full bg-violet-600" />
      Live
    </span>
  );
}

/** The finished videos: their heights, in percent. The video's play button is level with their middle. */
const DONE = [14, 34, 54, 74];
const PLAY = 44;

export function StudioScene() {
  const shown = TARGETS.slice(0, DONE.length - 1);
  const pill =
    "use-arrives absolute left-[62%] flex -translate-y-1/2 items-center rounded-full font-semibold whitespace-nowrap max-sm:left-[57%] max-sm:text-sm";
  return (
    <div className="absolute inset-0">
      <Image src="/products/video.jpg" alt="" fill sizes={SIZES} className="object-cover object-[34%_50%]" />
      <span className="absolute top-4 left-4 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink">
        Your video
      </span>
      <Parting from={PLAY} to={DONE} className="left-[34%] w-[28%] text-white max-sm:w-[23%]" />
      <span
        className="absolute left-[34%] grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-white lg:size-18"
        style={{ top: `${PLAY}%` }}
      >
        <Play className="size-5 translate-x-0.5 fill-current lg:size-6" />
      </span>
      {shown.map((l, i) => (
        <span
          key={l.code}
          lang={l.code}
          className={cn(pill, "gap-2.5 bg-white p-1.5 pr-4 text-ink lg:p-2 lg:pr-6 lg:text-lead")}
          style={{ top: `${DONE[i]}%`, "--i": i } as CSSProperties}
        >
          <span className="grid size-7 flex-none place-items-center rounded-full bg-violet-600 text-white lg:size-8">
            <Check strokeWidth={3} className="size-4" />
          </span>
          {l.native}
        </span>
      ))}
      <span
        className={cn(pill, "bg-violet-600 px-4 py-2 text-white lg:px-5 lg:py-2.5")}
        style={{ top: `${DONE[shown.length]}%`, "--i": shown.length } as CSSProperties}
      >
        {/* with the language it was spoken in, that makes ten */}
        and {TARGETS.length - shown.length} more
      </span>
      <span className="absolute inset-x-4 bottom-4 flex h-9 items-center gap-3 rounded-full bg-ink px-4 text-sm font-medium text-white tabular-nums">
        0:38
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
          <span className="block h-full w-2/5 rounded-full bg-white" />
        </span>
        1:36
      </span>
    </div>
  );
}

/** Where the viewers' lines stand: their middles, in percent of the height. */
const ROWS = [19, 50, 81];

function Said({
  code,
  name,
  className,
  style,
  children,
}: {
  code: string;
  name: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <p
      lang={code}
      style={style}
      className={cn(
        "absolute rounded-[1.25rem] px-3.5 py-2.5 text-sm leading-snug font-medium sm:text-base",
        className,
      )}
    >
      <span className="block text-xs font-normal opacity-70 sm:text-sm">{name}</span>
      {children}
    </p>
  );
}

export function StreamerScene() {
  const { original, dub } = SPOKEN.creators;
  return (
    <div className="absolute inset-0">
      <Image src="/products/microphone.jpg" alt="" fill sizes={SIZES} className="object-cover object-[28%_50%]" />
      <LiveBadge />
      <Said code={SOURCE.code} name="You" className="bottom-4 left-4 w-[38%] bg-white text-ink">
        {original}
      </Said>
      <Parting to={ROWS} className="left-[41%] w-[13%] text-white" />
      {Object.entries(dub).map(([code, text], i) => (
        <Said
          key={code}
          code={code}
          name={nameOf(code)}
          className="use-arrives right-4 left-[54%] -translate-y-1/2 bg-violet-600 text-white"
          style={{ top: `${ROWS[i]}%`, "--i": i } as CSSProperties}
        >
          {text}
        </Said>
      ))}
    </div>
  );
}

/** How long each language stays picked, in milliseconds. */
const PICKED = 2600;

export function LiveScene({ isOpen }: { isOpen: boolean }) {
  const { original, dub } = SPOKEN.gaming;
  // the first is English, so that a visitor can read what the menu does
  const menu = ["en", "te", "ml", SOURCE.code];
  const [picked, setPicked] = useState(0);

  useEffect(() => {
    if (!isOpen || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setPicked((now) => (now + 1) % 4), PICKED);
    return () => clearInterval(timer);
  }, [isOpen]);

  const code = menu[picked];
  return (
    <div className="absolute inset-0">
      <Image src="/products/stadium.jpg" alt="" fill sizes={SIZES} className="object-cover" />
      <LiveBadge />
      <ul className="absolute top-4 right-4 grid gap-0.5 rounded-[1.5rem] bg-white p-1.5 text-sm font-medium text-ink sm:text-base">
        {menu.map((c, i) => (
          <li
            key={c}
            lang={c}
            className={cn(
              "flex items-center justify-between gap-5 rounded-full py-1.5 pr-2 pl-4 transition-colors duration-300",
              i === picked && "bg-violet-600 text-white",
            )}
          >
            {nameOf(c)}
            <Check strokeWidth={3} className={cn("size-4", i !== picked && "invisible")} />
          </li>
        ))}
      </ul>
      <p
        key={code}
        lang={code}
        className="demo-in absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-[1.5rem] bg-ink px-5 py-3.5 font-medium text-white"
      >
        <Captions className="size-5 flex-none text-violet-300" />
        {code === SOURCE.code ? original : dub[code]}
      </p>
    </div>
  );
}
