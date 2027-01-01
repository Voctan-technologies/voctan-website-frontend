import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { Industry } from "@/lib/industries";

/*
  The picture side of the three cards (Rooms.tsx). Each shows what its title says, one line heard in three languages:
    class    the students hear it in speech bubbles
    arena    one shot seen through three windows, a region in each
    studio   the same reel three times
  Phones have no room for the lines in the arena and the studio, so they show the language names only.

  The photos are in public/rooms: scene-class-3, scene-team-3 and scene-reel-3, sent by the author on 1 January 2027 for
  Home. (The ones before them, scene-class, scene-team and scene-reel, were Unsplash photos from Jiya's About page.)
*/

type Line = { code: string; native: string; text: string };

/** What the speaker says in each room, in Hindi, and the same line in the room's three languages. */
export const SPOKEN: Record<string, { original: string; dub: Record<string, string> }> = {
  education: {
    original: "अपनी किताब में चौथा अध्याय खोलिए।",
    dub: {
      ta: "உங்கள் புத்தகத்தில் நான்காம் பாடத்தைத் திறக்கவும்.",
      bn: "তোমাদের বইয়ের চতুর্থ অধ্যায়টা খোলো।",
      mr: "तुमच्या पुस्तकातील चौथा धडा उघडा.",
    },
  },
  gaming: {
    original: "आख़िरी राउंड। सब कुछ इसी पर है।",
    dub: {
      te: "చివరి రౌండ్. అంతా దీనిపైనే ఉంది.",
      ml: "അവസാന റൗണ്ട്. എല്ലാം ഇതിലാണ്.",
      en: "Last round. Everything rides on this one.",
    },
  },
  creators: {
    original: "शो में फिर से आपका स्वागत है।",
    dub: {
      gu: "શોમાં ફરી સ્વાગત છે.",
      pa: "ਸ਼ੋਅ ਵਿੱਚ ਫਿਰ ਤੋਂ ਜੀ ਆਇਆਂ ਨੂੰ।",
      kn: "ಕಾರ್ಯಕ್ರಮಕ್ಕೆ ಮತ್ತೆ ಸ್ವಾಗತ.",
    },
  },
};

const linesOf = (room: Industry): Line[] => room.langs.map((l) => ({ ...l, text: SPOKEN[room.id].dub[l.code] }));

/** The caption at the foot of a window or a reel: the language, and the line in it. */
function Caption({ line }: { line: Line }) {
  return (
    <p
      lang={line.code}
      className="absolute inset-x-2 bottom-2 rounded-[1.1rem] bg-ink px-3 py-2 text-white max-sm:px-1 max-sm:text-center sm:px-4 sm:py-3"
    >
      <span className="block text-sm text-violet-200">{line.native}</span>
      <span className="mt-0.5 block leading-snug font-medium max-sm:hidden">{line.text}</span>
    </p>
  );
}

const BUBBLES = [
  "bg-white text-ink md:top-[6%] md:left-[4%]",
  "bg-violet-600 text-white md:top-[15%] md:left-[35%]",
  "bg-ink text-white md:top-[5%] md:right-[4%]",
];

function ClassScene({ lines }: { lines: Line[] }) {
  return (
    <div className="flex h-full flex-col gap-2">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] lg:absolute lg:inset-0 lg:aspect-auto">
        <Image
          src="/rooms/scene-class-3.jpg"
          alt=""
          fill
          sizes="(width >= 64rem) 56vw, 120vw"
          className="object-cover"
        />
      </div>
      {lines.map((l, i) => (
        <p
          key={l.code}
          lang={l.code}
          className={cn(
            "rounded-[1.4rem] rounded-bl-[0.4rem] px-4 py-3 leading-snug font-medium max-md:border max-md:border-[#c4c6da] md:absolute md:w-[29%]",
            BUBBLES[i],
          )}
        >
          <span className="mb-0.5 block text-sm font-normal opacity-70">{l.native}</span>
          {l.text}
        </p>
      ))}
    </div>
  );
}

/** One picture behind three windows: each window holds the whole of it, moved so that the parts line up. */
// In these rooms the photo is drawn wider than its box (a tall box, a wide photo), so each `sizes` below is how wide
// the photo is drawn, measured in Chrome, not how wide the box is: a smaller one loads a file too small and blurry.
function ArenaScene({ lines }: { lines: Line[] }) {
  return (
    <div className="grid h-80 grid-cols-3 gap-2 [--gap:0.5rem] sm:h-96 lg:h-full">
      {lines.map((l, i) => (
        <div key={l.code} className="relative overflow-hidden rounded-[1.4rem] lg:rounded-[2rem]">
          <div
            className="absolute inset-y-0 w-[calc(300%+2*var(--gap))]"
            style={{ left: `calc(${-i} * (100% + var(--gap)))` }}
          >
            <Image
              src="/rooms/scene-team-3.jpg"
              alt=""
              fill
              sizes="(width >= 64rem) 56vw, 160vw"
              className="object-cover"
            />
          </div>
          <Caption line={l} />
        </div>
      ))}
    </div>
  );
}

function StudioScene({ lines }: { lines: Line[] }) {
  return (
    <div className="flex h-80 items-center justify-center gap-2 rounded-[2rem] bg-violet-200 p-3 sm:h-[26rem] sm:gap-4 lg:h-full">
      {lines.map((l, i) => (
        <div
          key={l.code}
          className={cn(
            "relative overflow-hidden rounded-[1.4rem] lg:rounded-[1.8rem]",
            i === 1 ? "h-full w-[36%]" : "h-[82%] w-[30%]",
          )}
        >
          <Image
            src="/rooms/scene-reel-3.jpg"
            alt=""
            fill
            sizes="(width >= 64rem) 70vw, 150vw"
            className="object-cover object-[55%_50%]"
          />
          <Caption line={l} />
        </div>
      ))}
    </div>
  );
}

export function RoomScene({ room }: { room: Industry }) {
  const lines = linesOf(room);
  const scenes: Record<string, ReactNode> = {
    education: <ClassScene lines={lines} />,
    gaming: <ArenaScene lines={lines} />,
    creators: <StudioScene lines={lines} />,
  };
  return <div className="relative">{scenes[room.id]}</div>;
}
