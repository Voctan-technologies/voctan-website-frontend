"use client";

import { Captions, Check } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { SPOKEN } from "@/components/home/RoomScenes";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES, SOURCE } from "@/lib/languages";

/*
  What each product does, as one picture (Products.tsx):
    Studio     the photo alone: a creator at a studio screen
    Streamer   the photo alone: a stream with a language menu on it
    Live       a broadcast that is already on air, with a language menu on it

  The photos are in public/products. studio-2 and stream-2 were sent by the author on 1 January 2027; stadium is from
  Unsplash (UxektwAqMVw). (Before them Studio and Streamer had video and microphone, Unsplash NWmotCvFLTc and PMN6wntEQtQ.)
*/

const SIZES = "(width >= 64rem) 42vw, 100vw";
const nameOf = (code: string) => ALL_LANGUAGES.find((l) => l.code === code)?.native ?? code;

function LiveBadge() {
  return (
    <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink">
      <span className="blink size-2 rounded-full bg-violet-600" />
      Live
    </span>
  );
}

/** Studio: the photo alone, which shows a studio screen of its own (the author, 1 January 2027: nothing on top). */
export function StudioScene() {
  return (
    <div className="absolute inset-0">
      <Image src="/products/studio-2.jpg" alt="" fill sizes={SIZES} className="object-cover" />
    </div>
  );
}

/** Streamer: the photo alone, a stream with its own language menu (the author, 1 January 2027: nothing on top). */
export function StreamerScene() {
  return (
    <div className="absolute inset-0">
      <Image src="/products/stream-2.jpg" alt="" fill sizes={SIZES} className="object-cover" />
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
