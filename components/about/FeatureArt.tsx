import { Captions, Music, Play } from "lucide-react";
import Image from "next/image";
import { Wave } from "@/components/art/art";
import { Mark } from "@/components/site/Logo";
import { ALL_LANGUAGES } from "@/lib/languages";

/*
  The pictures in the cards of Features.tsx: the hills on the dark shape, and one small piece of the product on the
  stage of each white card. All of them are decorative.
*/

const languageOf = (code: string) => ALL_LANGUAGES.find((l) => l.code === code)!;
const round = (n: number) => Math.round(n * 10) / 10;

/* ---------- The hills: a voice, seen from the side ---------- */

type Point = [number, number];

/** Line `k` of the hills, from the lowest (0) to the ridge (19), as the corner points of its Bézier curves. */
function hill(k: number): Point[] {
  const lift = k * 13;
  const y = 474 - k * 3;
  const at = (x: number, share: number): Point => [x, round(y - lift * share)];
  return [
    [-40, y],
    [300, y],
    [420, y],
    at(520, 0.5),
    at(620, 1),
    at(660, 0.8),
    at(740, 0.55),
    at(820, 0.3),
    at(880, 1.38),
    at(980, 1.38),
    at(1080, 1.38),
    at(1120, 0.9),
    at(1180, 1.02),
    at(1240, 1.14),
    at(1320, 1.1),
    at(1400, 0.8),
  ];
}

const pathOf = ([start, ...rest]: Point[]) => `M${start.join(" ")}C${rest.map((p) => p.join(" ")).join(" ")}`;
const HILLS = Array.from({ length: 20 }, (_, k) => pathOf(hill(k)));

/** The point on the ridge at `t` (0 to 1) of its curve number `n`. */
function onRidge(n: number, t: number): Point {
  const [a, b, c, d] = hill(19).slice(n * 3, n * 3 + 4);
  const u = 1 - t;
  const mix = (i: 0 | 1) => round(u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]);
  return [mix(0), mix(1)];
}

/** Languages along the ridge. `side`: where the name stands, so that it stays off the lines. */
const STOPS = [
  { code: "hi", point: onRidge(1, 0.4), side: "middle" },
  { code: "ta", point: onRidge(2, 0.5), side: "end" },
  { code: "bn", point: onRidge(2, 1), side: "middle" },
  { code: "te", point: onRidge(3, 0.62), side: "start" },
  { code: "kn", point: onRidge(4, 0.42), side: "middle" },
] as const;

const NUDGE = { start: 14, middle: 0, end: -14 };

export function Hills({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 1340 480" preserveAspectRatio="xMaxYMax slice" fill="none" className={className}>
      {HILLS.map((d, k) => (
        <path key={k} d={d} stroke="currentColor" strokeOpacity={0.12 + k * 0.028} strokeWidth="1.4" />
      ))}
      <Ridge />
    </svg>
  );
}

/** What stands on the top line: a light that passes along it, and the languages. */
function Ridge() {
  return (
    <>
      <path
        d={HILLS[19]}
        pathLength={1}
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="about-light"
      />
      {STOPS.map(({ code, point: [x, y], side }) => (
        // phones show only the right part of the hills, which would cut this name
        <g key={code} className={code === "ta" ? "max-sm:hidden" : undefined}>
          <circle cx={x} cy={y} r="11" fill="currentColor" fillOpacity="0.25" />
          <circle cx={x} cy={y} r="5" fill="#fff" />
          <text
            lang={code}
            x={x + NUDGE[side]}
            y={y - (side === "middle" ? 26 : 14)}
            textAnchor={side}
            fontSize="22"
            className="fill-white font-medium"
          >
            {languageOf(code).native}
          </text>
        </g>
      ))}
    </>
  );
}

/* ---------- Pieces of the product ---------- */

/*
  Each fills the grey stage of its card. White, black and violet are only on the pieces themselves; `about-ghost` shapes
  stand behind them and run off the edges.
*/

/** the languages that take turns, in the voice and in the captions */
const TURNS = ["ta", "bn", "te"].map(languageOf);

/** The voice goes into Voctan in Hindi and comes out in one language after another. The music passes under it untouched. */
export function MusicArt() {
  return (
    <>
      {/* rings around the disc, running off the stage */}
      {[13, 19, 25, 31].map((size) => (
        <span
          key={size}
          className="about-ring absolute top-20 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ width: `${size}rem`, height: `${size}rem` }}
        />
      ))}

      <div className="absolute inset-x-4 top-11 mx-auto flex h-18 max-w-lg sm:inset-x-6">
        <div className="about-piece flex min-w-0 flex-1 items-center gap-2.5 rounded-l-full pr-12 pl-4 sm:gap-4 sm:pr-17 sm:pl-7">
          <span lang="hi" className="text-ui font-semibold text-ink">
            {languageOf("hi").native}
          </span>
          <Wave bars={9} seed={3} className="h-8 min-w-0 flex-1 text-ink max-sm:[&>:nth-child(n+6)]:hidden" />
        </div>
        <div className="about-piece flex min-w-0 flex-1 items-center gap-2.5 rounded-r-full border-violet-600 bg-violet-600 pr-4 pl-12 text-white sm:gap-4 sm:pr-7 sm:pl-17">
          <Wave bars={9} seed={3} live className="h-8 min-w-0 flex-1 max-sm:[&>:nth-child(n+6)]:hidden" />
          <span className="about-turn flex-none text-ui font-semibold">
            {TURNS.map((l) => (
              <span key={l.code} lang={l.code}>
                {l.native}
              </span>
            ))}
          </span>
        </div>
        <span className="about-disc absolute top-1/2 left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ink text-white sm:size-26">
          <Mark className="w-9 sm:w-11" />
        </span>
      </div>

      <div className="about-piece absolute inset-x-4 bottom-8 mx-auto flex h-13 max-w-lg items-center gap-4 rounded-full pr-6 pl-2 sm:inset-x-6">
        <span className="grid size-9 flex-none place-items-center rounded-full bg-violet-100 text-violet-700">
          <Music className="size-4" />
        </span>
        <Wave bars={38} seed={6} className="h-6 min-w-0 flex-1 text-violet-400 max-sm:[&>:nth-child(n+29)]:hidden" />
      </div>
    </>
  );
}

/** A lesson playing with captions in one language after another, and a comment from a Tamil viewer, read in English. */
export function ChatArt() {
  return (
    <>
      <span className="about-ghost top-14 -left-12 h-28 w-16 rounded-2xl" />
      <span className="about-ghost top-14 -right-12 h-28 w-16 rounded-2xl" />
      <div className="about-piece absolute inset-x-7 top-5 bottom-10 flex flex-col rounded-[1.25rem] p-1.5 sm:inset-x-9">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-[0.9rem]">
          <Image src="/rooms/class-colour.jpg" alt="" fill sizes="24rem" className="object-cover object-[60%_30%]" />
          <span className="about-turn absolute inset-x-2 bottom-2 items-end text-center">
            {TURNS.map((l) => (
              <span
                key={l.code}
                lang={l.code}
                className="rounded-lg bg-ink px-2.5 py-1 text-caption leading-snug font-medium text-balance text-white"
              >
                {l.line}
              </span>
            ))}
          </span>
        </div>
        <div className="flex h-8 flex-none items-center gap-2.5 px-2 pt-1">
          <Play className="size-3.5 flex-none fill-ink text-ink" />
          <Captions className="size-4.5 flex-none text-violet-600" />
          <span className="h-1 flex-1 rounded-full bg-violet-100">
            <span className="block h-full w-2/5 rounded-full bg-violet-600" />
          </span>
        </div>
      </div>
      <div className="about-piece absolute right-4 bottom-3 flex items-center gap-2.5 rounded-2xl py-2 pr-4 pl-2 sm:right-5">
        <span className="grid size-8 flex-none place-items-center rounded-full bg-violet-600 text-caption font-semibold text-white">
          M
        </span>
        <span>
          <span className="block text-ui leading-tight font-semibold text-ink">Very clear!</span>
          <span lang="ta" className="mt-0.5 block text-xs text-muted">
            மிகவும் தெளிவு!
          </span>
        </span>
      </div>
    </>
  );
}
