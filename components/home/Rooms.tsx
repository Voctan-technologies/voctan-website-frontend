import { Wave } from "@/components/art/art";
import { Block, SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { INDUSTRY_LIST, type Industry } from "@/lib/industries";
import { SOURCE } from "@/lib/languages";
import { RoomScene, SPOKEN } from "./RoomScenes";

/** The words of each card. `face`: its own colour, one white, one black, one purple. `lines`: the title in lib/industries. */
const CARDS: Record<string, { face: string; lines: [string, string]; text: string }> = {
  education: {
    face: "border border-[#c4c6da] bg-white text-ink",
    lines: ["Teach once,", "reach every state."],
    text: "One lecture, heard in every classroom in the teacher’s own voice.",
  },
  gaming: {
    face: "charcoal",
    lines: ["Cast to every", "region at once."],
    text: "One cast, with the same energy in every language your viewers speak.",
  },
  creators: {
    face: "card-violet",
    lines: ["One reel,", "ten audiences."],
    text: "Post it once, and every market hears it in your own voice.",
  },
};

/** One room, read from left to right: who it is for, the line that is spoken, and that line in three languages. */
function RoomCard({ room }: { room: Industry }) {
  const { face, lines, text } = CARDS[room.id];
  const isLight = room.id === "education";
  return (
    <article
      className={cn(
        "grid gap-2 rounded-[2.5rem] p-2.5 shadow-[0_-20px_50px_-30px_rgb(30_30_60/0.4)] lg:h-[min(68svh,37rem)] lg:grid-cols-[1fr_1.45fr]",
        face,
      )}
    >
      <div className="flex flex-col p-5 pb-6 sm:p-8 lg:p-9">
        <p
          className={cn(
            "flex items-center gap-2.5 text-ui font-medium",
            isLight ? "text-violet-700" : "text-violet-200",
          )}
        >
          <room.icon aria-hidden className="size-4.5 flex-none" />
          {room.who}
        </p>
        <h3 className="h-display mt-8 text-h2 lg:mt-auto lg:text-[2.65vw] xl:text-[min(var(--text-h2),2.9vw)]">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}{" "}
            </span>
          ))}
        </h3>
        <p className={cn("mt-4 max-w-sm text-intro text-pretty", isLight ? "text-ink-soft" : "text-white/75")}>
          {text}
        </p>
        <div
          className={cn(
            "mt-7 flex items-center gap-4 rounded-[1.4rem] px-5 py-3.5 lg:mt-auto",
            isLight ? "bg-violet-50" : "bg-white/10",
          )}
        >
          <Wave
            bars={7}
            seed={3}
            live
            className={cn("h-7 w-9 flex-none", isLight ? "text-violet-600" : "text-violet-200")}
          />
          <p lang={SOURCE.code} className="leading-snug font-medium">
            <span className={cn("block text-sm font-normal", isLight ? "text-muted" : "text-white/70")}>
              {SOURCE.native}
            </span>
            {SPOKEN[room.id].original}
          </p>
        </div>
      </div>
      <RoomScene room={room} />
    </article>
  );
}

/**
 * Three big cards, a class, an arena and a studio, that lie down on each other as the page scrolls, over the wheel
 * opened up wide and faint. The layout is the one from the first About page (voctan.com/industries, December 2026).
 */
export function Rooms() {
  return (
    <Block
      id="rooms"
      label="Who it is for"
      ring={{ at: "x:.5 y:.56 r:.92 rot:-280 c:0 o:.3 f:.7", m: "x:.5 y:.55 r:1 rot:-280 o:.22 c:0 f:.7", lit: "all" }}
    >
      <SectionHead
        lines={["Made for classrooms,", "arenas and studios."]}
        lead="Wherever one person speaks to many, Voctan lets them speak to everyone in their own language."
      />
      {/* each card stops a little lower than the one before, so the edges of all three stay in sight */}
      <ol className="mt-10 space-y-4 lg:mt-14 lg:space-y-[12svh]">
        {INDUSTRY_LIST.map((room, i) => (
          <li key={room.id} className="lg:sticky" style={{ top: `calc(6.5rem + ${i * 1.4}rem)` }}>
            <RoomCard room={room} />
          </li>
        ))}
      </ol>
    </Block>
  );
}
