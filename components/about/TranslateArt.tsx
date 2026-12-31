"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
  The two cards of Features.tsx that show a sentence being translated (the author, 30 December: the pictures did not say
  what they were for). Plain words only: a sentence, and the same sentence in another language, written out word by
  word. They move only while on screen; with "reduce motion" they show their finished state.
*/

const REDUCE = "(prefers-reduced-motion: reduce)";
const onMotionSetting = (change: () => void) => {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

/**
 * Steps through `steps` (how long each one stays, in ms) while the element is on screen, starting from `from`, and hands
 * each new step to `onStep`, a state setter. `isStill` when the visitor asked for less motion: then nothing moves.
 */
function useSteps(steps: number[], from: number, onStep: (next: number) => void) {
  const root = useRef<HTMLDivElement>(null);
  const isStill = useSyncExternalStore(
    onMotionSetting,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );

  useEffect(() => {
    const el = root.current;
    if (!el || isStill) return;
    let at = from;
    let timer = 0;
    let isSeen = false;
    const run = () => {
      timer = window.setTimeout(() => {
        at = (at + 1) % steps.length;
        onStep(at);
        if (isSeen) run();
      }, steps[at]);
    };
    const seen = new IntersectionObserver(([entry]) => {
      const was = isSeen;
      isSeen = entry.isIntersecting;
      if (isSeen && !was) run();
      if (!isSeen) window.clearTimeout(timer);
    });
    seen.observe(el);
    return () => {
      seen.disconnect();
      window.clearTimeout(timer);
    };
  }, [steps, from, onStep, isStill]);

  return { root, isStill };
}

type Word = { text: string; isKey?: boolean };

/** Words that come in one after another, each from a soft blur. `key` the parent to play it again. */
function Words({ words, lang, className }: { words: Word[]; lang?: string; className?: string }) {
  return (
    <span lang={lang} className={className}>
      {words.map((w, i) => (
        <span key={i} className="about-word" style={{ animationDelay: `${i * 90}ms` }}>
          {w.isKey ? <Marked text={w.text} /> : w.text}{" "}
        </span>
      ))}
    </span>
  );
}

/** The marked word, with its full stop or comma left outside the mark. */
function Marked({ text }: { text: string }) {
  const [, word, stop] = /^(.*?)([.,।]*)$/.exec(text)!;
  return (
    <>
      <span className="rounded-md bg-violet-600 px-1.5 py-px text-white">{word}</span>
      {stop}
    </>
  );
}

const split = (sentence: string, key: string): Word[] =>
  sentence.split(" ").map((text) => ({ text, isKey: text.replace(/[.,।]/g, "") === key }));

/** "Aaj hum gravity ke baare mein seekhenge", taken as one sentence and said again in each language. */
const HINGLISH = [
  { code: "en", name: "English", words: split("Today we will learn about gravity.", "gravity") },
  { code: "ta", name: "தமிழ்", words: split("இன்று நாம் புவியீர்ப்பு பற்றி கற்போம்.", "புவியீர்ப்பு") },
  { code: "bn", name: "বাংলা", words: split("আজ আমরা মাধ্যাকর্ষণ নিয়ে শিখব।", "মাধ্যাকর্ষণ") },
];

const HINGLISH_STEPS = HINGLISH.map(() => 4200);

/**
 * A sentence in Hindi and English at once, and the same sentence in English, Tamil and Bengali in turn, written out
 * under it word by word. The mixed-in English word is marked in both, so it is plain that it was understood as part
 * of the sentence.
 */
export function HinglishArt() {
  const [turn, setTurn] = useState(0);
  const { root } = useSteps(HINGLISH_STEPS, 0, setTurn);
  const out = HINGLISH[turn];

  return (
    <div ref={root} className="absolute inset-0">
      <span className="about-ghost top-1/2 -left-10 h-14 w-24 -translate-y-1/2 rounded-full" />
      <span className="about-ghost top-1/2 -right-10 h-14 w-24 -translate-y-1/2 rounded-full" />
      <div className="absolute inset-x-6 top-1/2 flex -translate-y-1/2 flex-col gap-1.5 sm:inset-x-9">
        <p className="about-piece flex min-h-10 items-center gap-2.5 rounded-[1.25rem] py-1.5 pr-4 pl-1.5 text-ui leading-snug font-medium text-ink lg:max-xl:text-caption">
          <span className="flex-none rounded-full bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-700">
            HI + EN
          </span>
          <span className="min-w-0">
            Aaj hum <span className="rounded-md bg-violet-600 px-1.5 py-px text-white">gravity</span> ke baare mein
            seekhenge
          </span>
        </p>
        <p className="graphite flex min-h-10 items-center gap-2.5 rounded-[1.25rem] bg-ink py-1.5 pr-4 pl-1.5 text-ui leading-snug font-medium text-white lg:max-xl:text-caption">
          <span
            key={`tag-${out.code}`}
            lang={out.code}
            className="about-word flex-none rounded-full bg-white/12 px-2.5 py-1 text-xs font-semibold"
          >
            {out.name}
          </span>
          <Words key={out.code} words={out.words} lang={out.code} className="min-w-0" />
        </p>
      </div>
    </div>
  );
}

/** The transcript of a dub: each Hindi line, and the English said in its place. */
const LINES = [
  { at: "0:02", hi: "सभी को सुप्रभात।", en: "Good morning, everyone." },
  { at: "0:05", hi: "आज की क्लास में आपका स्वागत है।", en: "Welcome to today’s" },
  { at: "0:08", hi: "अपनी किताबें खोलिए।", en: "Open your books." },
];

/**
 * How long each step stays: the three lines get their English one after another, then the word "class" in the middle
 * one is picked, and changed to "lesson". Then it starts again.
 */
const EDIT_STEPS = [900, 1000, 1000, 1400, 1100, 3200];

/** The transcript, translated line by line, and one word of it changed. */
export function EditArt() {
  const last = EDIT_STEPS.length - 1;
  // it opens on the finished state, which is also all that shows without motion
  const [step, setStep] = useState(last);
  const { root, isStill } = useSteps(EDIT_STEPS, last, setStep);
  const at = isStill ? last : step;
  const isPicked = at >= 4;
  const isChanged = at >= 5;

  return (
    <div ref={root} className="absolute inset-0">
      <span className="about-ghost top-16 -left-12 h-28 w-16 rounded-2xl" />
      <span className="about-ghost top-16 -right-12 h-28 w-16 rounded-2xl" />
      <div className="absolute inset-x-5 top-7 -bottom-8 sm:inset-x-9">
        <span className="about-ghost inset-x-8 -top-4 h-12 rounded-2xl" />
        <span className="about-ghost inset-x-4 -top-2 h-12 rounded-2xl" />
        <div className="about-piece relative h-full rounded-[1.25rem] p-2">
          {LINES.map((line, i) => {
            const isOpen = i === 1 && isPicked;
            return (
              <Line key={line.at} at={line.at} hi={line.hi} isOpen={isOpen}>
                {at >= i + 1 ? (
                  i === 1 ? (
                    <span>
                      <Words words={split(line.en, "")} />
                      <Choice isPicked={isPicked} isChanged={isChanged} />
                    </span>
                  ) : (
                    <Words words={split(line.en, "")} />
                  )
                ) : null}
              </Line>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** "class", then picked, then "lesson" with the caret after it. */
function Choice({ isPicked, isChanged }: { isPicked: boolean; isChanged: boolean }) {
  return (
    <span className="about-word" style={{ animationDelay: "270ms" }}>
      <span
        key={isChanged ? "lesson" : "class"}
        className={cn(
          // picked at once, as a double-click does; unpicked, it sits flush with the full stop
          "rounded-md",
          isPicked ? "bg-violet-600 px-1 text-white" : "",
          isChanged && "about-word",
        )}
      >
        {isChanged ? "lesson" : "class"}
      </span>
      .
      {isChanged ? (
        <span className="blink ml-0.5 inline-block h-3.5 w-0.5 translate-y-0.5 rounded-full bg-violet-600" />
      ) : null}
    </span>
  );
}

function Line({ at, hi, isOpen, children }: { at: string; hi: string; isOpen: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        "flex gap-2.5 rounded-xl px-2.5 py-1.5 transition-colors duration-500 sm:gap-3 sm:px-3",
        isOpen && "bg-violet-100",
      )}
    >
      <span className="pt-0.5 font-mono text-xs text-muted">{at}</span>
      <span className="min-w-0 flex-1 whitespace-nowrap">
        <span lang="hi" className="block text-caption leading-snug text-muted">
          {hi}
        </span>
        {/* the English row keeps its height while it is empty, so nothing moves when it is written */}
        <span className="block min-h-[1.5em] truncate text-ui leading-normal font-medium text-ink">{children}</span>
      </span>
    </div>
  );
}
