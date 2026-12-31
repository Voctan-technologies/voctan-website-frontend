"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Wave } from "@/components/art/art";
import { liveRing, ringData, setRing, type RingState } from "@/components/motion/ringBus";
import { Mark } from "@/components/site/Logo";
import { Title } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES, SOURCE } from "@/lib/languages";

const CODES = ALL_LANGUAGES.map((l) => l.code);
/** The sentence that goes in, in English under it. */
const HEARD = ALL_LANGUAGES.find((l) => l.code === "en")?.line;

/** `turn`: how long the picture stays with a step when it plays by itself, in milliseconds. */
const STEPS = [
  { title: "Listen", text: "Hindi, English, or both in one sentence.", turn: 2000 },
  { title: "Translate", text: "Said the way people really talk, not word for word.", turn: 2000 },
  { title: "Speak", text: "In your own voice, copied only with your consent.", turn: 2600 },
  { title: "Sync", text: "On time with the picture, with the music kept.", turn: 1000 },
];
const LAST = STEPS.length - 1;

/** The V alone in the wheel's centre, black and white in turn. The names on the wheel light up with Translate. */
const stateOf = (step: number): RingState => ({
  label: "",
  sub: "",
  lit: step === 0 ? [SOURCE.code] : CODES,
  flip: step % 2 === 1,
});

/* The lines, in hundredths of the wheel's radius, measured from its centre. They leave its edge like the bars around
   it do, then bend until they run straight on. */
const EDGE = 110;
const OPEN = 38; // degrees to each side
const REACH = 150;
/** On phones the names stand in two rows, so that they fit. */
const LOWER = 24;
const STEP_ACROSS = 25;
const STEP_DOWN = 20.5;

const along = (i: number) => i - (ALL_LANGUAGES.length - 1) / 2;
const reachDown = (i: number) => REACH + (i % 2 ? LOWER : 0);

/** Line `i`: to the right, or down on phones. Rounded, so that the server and the browser write the same path. */
function linePath(i: number, isDown: boolean) {
  const angle = ((along(i) / along(ALL_LANGUAGES.length - 1)) * OPEN * Math.PI) / 180;
  const end = along(i) * (isDown ? STEP_ACROSS : STEP_DOWN);
  const at = (out: number, side: number) =>
    (isDown ? [side, out] : [out, side]).map((n) => Math.round(n * 10) / 10).join(" ");
  const from = (r: number) => at(r * Math.cos(angle), r * Math.sin(angle));
  const straight = isDown ? ` L${at(reachDown(i), end)}` : "";
  return `M${from(EDGE)} C${from(EDGE + 14)} ${at(REACH - 18, end)} ${at(REACH, end)}${straight}`;
}

function Lines({ isDown = false, className }: { isDown?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={isDown ? `-130 100 260 ${REACH + LOWER - 100}` : `0 -100 ${REACH} 200`}
      fill="none"
      strokeWidth={isDown ? 1.5 : 0.9}
      strokeLinecap="round"
      className={cn("absolute overflow-visible", className)}
    >
      {ALL_LANGUAGES.map((l, i) => (
        <g key={l.code}>
          <path d={linePath(i, isDown)} stroke="#fff" strokeOpacity="0.2" vectorEffect="non-scaling-stroke" />
          <path
            d={linePath(i, isDown)}
            pathLength={1}
            className="use-line stroke-violet-300"
            style={{ "--i": i } as CSSProperties}
          />
        </g>
      ))}
    </svg>
  );
}

/** How late each voice is until Sync, as a share of the most. */
const LATE = [0.5, 0, 0.9, 0.3, 0.7, 0.1, 1, 0.4, 0.8, 0.2];

/**
 * The headline as a picture: one voice comes in, goes through the wheel, and leaves in ten languages. The four steps
 * under it say what is happening. It plays once when it comes into view and rests on the whole picture; a step
 * that is pointed at or pressed shows its part. The page does not stop for it.
 */
export function HowItWorks() {
  const root = useRef<HTMLElement>(null);
  const seat = useRef<HTMLDivElement>(null);
  const now = useRef(0);
  const [picked, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isSeen, setIsSeen] = useState(false);
  const isStill = useSyncExternalStore(
    () => () => {},
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  // without motion the whole picture is there from the start
  const step = isStill ? LAST : picked;

  const show = (s: number) => {
    now.current = s;
    setStep(s);
    setRing(stateOf(s));
  };
  const pick = (s: number) => {
    setIsPlaying(false);
    show(s);
  };

  useEffect(() => {
    const el = root.current;
    const wheel = seat.current;
    if (!el || !wheel || isStill) return;
    liveRing(el, () => stateOf(now.current));
    const watch = new IntersectionObserver(([e]) => setIsSeen(e.isIntersecting), { threshold: 0.6 });
    watch.observe(wheel);
    return () => {
      watch.disconnect();
      // the next page's wheel starts out white
      setRing({ flip: false });
    };
  }, [isStill]);

  // one step after another, only while it can be seen
  useEffect(() => {
    if (isStill || !isPlaying || !isSeen) return;
    const timer = setTimeout(() => (step === LAST ? setIsPlaying(false) : show(step + 1)), STEPS[step].turn);
    return () => clearTimeout(timer);
  }, [isStill, isPlaying, isSeen, step]);

  const isRunning = isPlaying && isSeen && !isStill;
  // it has played, and no step is being looked at
  const isWhole = isStill || (!isPlaying && step === LAST);

  return (
    <section
      id="how"
      ref={root}
      aria-label="How it works"
      data-tone-fallback
      {...ringData({
        at: "rot:-140 c:1 f:.62",
        m: "rot:-140 c:1 f:.62",
        label: "",
        sub: "",
        lit: SOURCE.code,
        rides: true,
      })}
      className="relative overflow-x-clip gutter pt-24 pb-14 text-white lg:pt-28 lg:pb-20"
    >
      <div className="relative mx-auto max-w-page">
        <Title quiet={1} lines={["From one voice", "to ten."]} className="text-h2 text-white lg:absolute lg:top-0" />

        <div
          data-step={step}
          className="use-voices relative mx-auto mt-5 max-lg:w-[calc(var(--r)*2.6)] max-lg:max-w-full lg:mt-0 lg:max-xl:mt-5"
        >
          {/* the voice that goes in, as words; on phones the title above says it */}
          <figure className="use-voice-in absolute top-1/2 left-0 w-[calc(50%-var(--r)*1.2)] -translate-y-1/2 max-lg:hidden">
            <figcaption className="text-[0.75rem] font-semibold tracking-[0.14em] text-white/55 uppercase">
              In · <span lang={SOURCE.code}>{SOURCE.native}</span>
            </figcaption>
            <blockquote lang={SOURCE.code} className="mt-3 max-w-[15ch] text-h4 leading-snug font-medium">
              “{SOURCE.line}”
            </blockquote>
            <p className="mt-3 text-sm text-white/60">“{HEARD}”</p>
          </figure>

          {/* the wheel stands here (components/motion/VoiceRing); without motion it stays at the top of the page */}
          <div ref={seat} data-ring-seat className="relative mx-auto grid size-[calc(var(--r)*2)] place-items-center">
            {isStill ? (
              <span className="ring-disc grid size-[92%] place-items-center rounded-full">
                <Mark className="w-1/4 text-white" />
              </span>
            ) : null}
            <Lines className="top-0 left-1/2 h-full w-[calc(var(--r)*1.5)] max-lg:hidden" />
            <Lines
              isDown
              className="top-full left-1/2 h-[calc(var(--r)*0.74)] w-[calc(var(--r)*2.6)] -translate-x-1/2 lg:hidden"
            />
          </div>

          <ul aria-label="The ten languages" className="max-lg:h-[calc(var(--r)*0.74+2.25rem)]">
            {ALL_LANGUAGES.map((l, i) => (
              <li
                key={l.code}
                style={
                  {
                    "--i": i,
                    "--x": `calc(50% + var(--r) * ${along(i) * STEP_ACROSS * 0.01})`,
                    "--down": `calc(100% - 2.25rem - var(--r) * ${(REACH + LOWER - reachDown(i)) * 0.01})`,
                    "--y": `calc(50% + var(--r) * ${along(i) * STEP_DOWN * 0.01})`,
                    "--late": LATE[i],
                  } as CSSProperties
                }
                className="absolute top-(--down) left-(--x) -translate-x-1/2 max-lg:pt-2 lg:top-(--y) lg:right-0 lg:left-[calc(50%+var(--r)*1.5)] lg:translate-x-0 lg:-translate-y-1/2"
              >
                <span className="use-voice-out flex items-center gap-4 max-lg:[--late-y:calc(var(--late)*0.6rem)] lg:pl-3 lg:[--late-x:calc(var(--late)*2rem)]">
                  <Wave
                    bars={12}
                    seed={i + 1}
                    live={!isStill}
                    className="h-6 min-w-0 flex-1 overflow-hidden text-violet-300 max-xl:hidden"
                  />
                  <span
                    lang={l.code}
                    className="text-sm font-medium whitespace-nowrap sm:text-base lg:w-20 lg:text-lead"
                  >
                    {l.native}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div
          data-reveal
          className="use-turns relative mt-8 lg:mt-5"
          style={
            {
              // while it plays, the line runs on to the next step in the time this one lasts
              "--filled": Math.min(1, (step + (isRunning ? 1 : 0)) / LAST),
              "--turn": isRunning ? `${STEPS[step].turn}ms` : "0.4s",
            } as CSSProperties
          }
        >
          {/* the curve they stand on, across or, on phones, down */}
          {["use-turns-line", "use-turns-line use-turns-line-full"].map((name) => (
            <svg
              key={name}
              aria-hidden
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              fill="none"
              className={cn(name, "overflow-visible")}
            >
              <path d="M0 0Q50 200 100 0" vectorEffect="non-scaling-stroke" className="max-md:hidden" />
              <path d="M0 0Q200 50 0 100" vectorEffect="non-scaling-stroke" className="md:hidden" />
            </svg>
          ))}
          <ol
            onPointerLeave={(e) => e.pointerType === "mouse" && !isPlaying && !isStill && show(LAST)}
            className="relative grid auto-rows-fr md:grid-cols-4"
          >
            {STEPS.map((s, i) => (
              <li key={s.title} className="use-turn-place">
                <button
                  type="button"
                  aria-pressed={i === step}
                  data-state={isWhole ? "whole" : i === step ? "on" : i < step ? "done" : "next"}
                  onClick={() => !isStill && pick(i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && !isStill && pick(i)}
                  className="use-turn flex w-full items-start gap-4 rounded-3xl text-left md:flex-col md:items-center md:px-3 md:text-center lg:px-5"
                >
                  <span
                    aria-hidden
                    className="use-turn-dot grid size-11 flex-none place-items-center rounded-full text-base font-semibold"
                  >
                    {i + 1}
                  </span>
                  <span className="max-md:pt-1.5 max-md:pb-3.5">
                    <span className="block h-display text-h4">{s.title}</span>
                    <span className="mt-1.5 block max-w-[17rem] text-sm text-balance opacity-85 sm:text-base md:mt-2">
                      {s.text}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
