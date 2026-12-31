import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { TARGETS } from "@/lib/languages";
import { Figure, LetterTile, Sound, type FigureTone } from "./art";

/** What someone in the room hears: a letter in a bubble over their head. */
function Hears({ code, className }: { code: string; className: string }) {
  return (
    <LetterTile
      code={code}
      className={cn("absolute size-10 text-base font-semibold shadow-card @min-[34rem]:size-13 @min-[34rem]:text-xl", className)}
    />
  );
}

/** A teacher at the board, and a front row that each hears the class in their own language. */
function ClassRoom() {
  const front = ["ta", "bn", "te", "mr"];
  return (
    <div className="card absolute inset-0 overflow-hidden rounded-[inherit]">
      <div className="charcoal absolute top-[8%] left-[6%] flex h-[50%] w-[60%] items-center justify-center rounded-[1.75rem] @min-[34rem]:rounded-[2.25rem]">
        <p className="font-serif text-[clamp(1.5rem,6.5cqw,3.5rem)] italic">F = m × a</p>
      </div>
      <Figure whole className="absolute top-[11%] right-[11%] w-[33%]" />
      <Sound className="absolute top-[13%] right-[4%] h-[25%] text-violet-400" />
      <div className="absolute inset-x-[4%] bottom-0 flex justify-between gap-[2%]">
        {front.map((code) => (
          <div key={code} className="relative w-[23%]">
            <Figure tone="dark" className="translate-y-[18%]" />
            <Hears code={code} className="-top-3 right-0 bg-violet-500 text-white @min-[34rem]:-top-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** From the back row, lit by the screen, to the dark front row. */
const ROW_FILL = ["#7c80bd", "#666aa3", "#505385", "#3b3d63", "#282940"];

/** Rows of people, larger towards the front. Rounded, so the server and the browser agree. */
const CROWD = [0, 1, 2, 3, 4].flatMap((row) => {
  const size = 40 + row * 17;
  const count = 17 - row * 2;
  const gap = 1040 / (count - 1);
  return Array.from({ length: count }, (_, i) => {
    const x = Math.round(-20 + i * gap + (row % 2 ? gap / 2 : 0));
    const bow = Math.round(((x - 500) / 500) ** 2 * (26 - row * 3));
    return { key: `${row}-${i}`, x, y: 356 + row * 60 - bow, size, row };
  });
});

/** A caster on the big screen, and a hall full of people. */
function Arena() {
  return (
    <div className="charcoal absolute inset-0 overflow-hidden rounded-[inherit]">
      <svg
        aria-hidden
        viewBox="0 0 1000 640"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
      >
        <defs>
          <linearGradient id="art-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a3a9e5" stopOpacity="0.5" />
            <stop offset="1" stopColor="#a3a9e5" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M150 -20L-60 520H250Z M850 -20L1060 520H750Z" fill="url(#art-beam)" />
      </svg>
      <div className="absolute top-[9%] left-1/2 h-[45%] w-[46%] -translate-x-1/2 overflow-hidden rounded-[1.75rem] bg-violet-200 @min-[34rem]:rounded-[2.25rem]">
        <Figure tone="dark" className="absolute bottom-0 left-[20%] w-[46%]" />
        <Sound className="absolute top-[26%] left-[63%] h-[46%] text-violet-600" />
      </div>
      <svg
        aria-hidden
        viewBox="0 0 1000 640"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 size-full"
      >
        {CROWD.map((p) => (
          <g key={p.key} fill={ROW_FILL[p.row]}>
            <circle cx={p.x} cy={p.y} r={p.size * 0.36} />
            <path
              d={`M${p.x - p.size * 0.78} 700V${p.y + p.size * 1.14}a${p.size * 0.78} ${p.size * 0.66} 0 0 1 ${p.size * 1.56} 0V700Z`}
            />
          </g>
        ))}
      </svg>
      <Hears code="te" className="bg-white text-ink bottom-[13%] left-[12%]" />
      <Hears code="ml" className="bg-white text-ink right-[16%] bottom-[14%]" />
      <Hears code="kn" className="bg-white text-ink bottom-[24%] left-[42%]" />
    </div>
  );
}

/** One creator in the ring light, and the same reel in three languages. */
function StudioRoom() {
  const reels: Array<{ code: string; turn: string; tone: FigureTone; face: string }> = [
    { code: "gu", turn: "translate(-104%, 5%) rotate(-8deg)", tone: "violet", face: "card" },
    { code: "pa", turn: "translate(104%, 5%) rotate(8deg)", tone: "violet", face: "card" },
    { code: "kn", turn: "none", tone: "light", face: "charcoal" },
  ];
  return (
    <div className="card-violet absolute inset-0 overflow-hidden rounded-[inherit]">
      <span className="absolute top-1/2 left-1/2 aspect-square h-[88%] -translate-1/2 rounded-full border-[1.1rem] border-white/85 shadow-[0_0_80px_rgb(255_255_255/0.45),inset_0_0_60px_rgb(255_255_255/0.35)] @min-[34rem]:border-[1.75rem]" />
      {reels.map((r) => {
        const name = TARGETS.find((l) => l.code === r.code)?.native;
        return (
          <div key={r.code} className="absolute top-[14%] left-1/2 h-[72%] -translate-x-1/2">
            <div
              style={{ transform: r.turn } as CSSProperties}
              className={cn(
                r.face,
                "relative aspect-[9/16] h-full overflow-hidden rounded-[1.5rem] shadow-card @min-[34rem]:rounded-[2rem]",
              )}
            >
              <Figure tone={r.tone} className="absolute bottom-0 left-[6%] w-[88%]" />
              <LetterTile
                code={r.code}
                className={cn(
                  "absolute top-[5%] left-[8%] size-8 text-sm font-semibold @min-[34rem]:size-11 @min-[34rem]:text-lg",
                  r.face === "card" ? "charcoal" : "bg-white text-ink",
                )}
              />
              <span
                lang={r.code}
                className="absolute inset-x-[7%] bottom-[5%] rounded-full bg-black/55 px-2 py-1.5 text-center text-xs text-white @min-[34rem]:text-sm"
              >
                {name}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

const ROOMS: Record<string, ReactNode> = { education: <ClassRoom />, gaming: <Arena />, creators: <StudioRoom /> };

/** The drawn room of one audience: a classroom, an arena or a studio. It fills its parent and takes its corners. */
export function Room({ id }: { id: string }) {
  return (
    <div aria-hidden className="@container absolute inset-0 rounded-[inherit]">
      {ROOMS[id]}
    </div>
  );
}
