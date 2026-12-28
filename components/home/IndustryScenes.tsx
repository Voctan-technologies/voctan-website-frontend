import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { Cycle } from "@/components/ui/Cycle";
import type { Industry } from "@/lib/industries";

/*
  The picture on each industry card: a real photo of the room it is for, with
  the dubbed line playing over it in the card's three languages (CSS, .cycle,
  all three cards on one clock). The photos share one grade (.scene-photo) so
  they sit together in the palette. Swap in a real, consented Voctan dub here
  when there is one.

  Photos (Unsplash License, free for commercial use, saved in /public/industries):
    education.jpg  unsplash.com/photos/ereEoYDIl20  (Poddar Group of Institutions, Jaipur)
    gaming.jpg     unsplash.com/photos/Cc-KUNmV1UE
    creators.jpg   unsplash.com/photos/VIQKDL6-TpU  (Kolkata)
*/

type Line = Record<string, string>;

/** "Open the second tab, and save your file there." */
const CLASS: Line = {
  ta: "இரண்டாவது டேபைத் திறந்து, உங்கள் கோப்பை அங்கே சேமியுங்கள்.",
  bn: "দ্বিতীয় ট্যাবটি খুলুন, আর ফাইলটি সেখানে সেভ করুন।",
  mr: "दुसरा टॅब उघडा आणि तुमची फाइल तिथे सेव्ह करा.",
};

/** "Last round. Everything rides on this one." */
const CAST: Line = {
  te: "చివరి రౌండ్. అంతా దీనిపైనే ఉంది.",
  ml: "അവസാന റൗണ്ട്. എല്ലാം ഇതിലാണ്.",
  en: "Last round. Everything rides on this one.",
};

/** "Hi everyone, today's look takes five minutes." */
const REEL: Line = {
  gu: "હાય બધાને, આજનો લૂક ફક્ત પાંચ મિનિટનો છે.",
  pa: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਅੱਜ ਦੀ ਲੁੱਕ ਸਿਰਫ਼ ਪੰਜ ਮਿੰਟ ਦੀ ਹੈ।",
  kn: "ಎಲ್ಲರಿಗೂ ನಮಸ್ಕಾರ, ಇಂದಿನ ಲುಕ್ ಕೇವಲ ಐದು ನಿಮಿಷ.",
};

export const SCENES: Record<string, { photo: string; alt: string; line: Line; focus: string; tag: ReactNode }> = {
  education: {
    photo: "/industries/education.jpg",
    alt: "A teacher points at a student's screen in a computer lab",
    line: CLASS,
    focus: "60% 40%",
    tag: "Lecture · हिन्दी",
  },
  gaming: {
    photo: "/industries/gaming.jpg",
    alt: "A player in a headset and microphone, lit red and blue by the screen",
    line: CAST,
    focus: "50% 30%",
    tag: (
      <>
        <span className="mr-1 inline-block size-1.5 rounded-full bg-[#ff5a4f]" /> Live · Caster
      </>
    ),
  },
  creators: {
    photo: "/industries/creators.jpg",
    alt: "A creator films herself on a phone in front of a ring light",
    line: REEL,
    focus: "65% 45%",
    tag: "Reel · AI-dubbed",
  },
};

export function IndustryScene({ c }: { c: Industry }) {
  const s = SCENES[c.id];
  if (!s) return null;
  return (
    <div className="scene relative h-[236px] overflow-hidden rounded-[20px]">
      <Image
        src={s.photo}
        alt={s.alt}
        fill
        sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
        className="scene-photo object-cover"
        style={{ objectPosition: s.focus }}
      />
      <span aria-hidden className="scene-grade absolute inset-0" />

      {/* what is playing, and who */}
      <div aria-hidden className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <span className="scene-chip">
          {s.tag}
        </span>
        <span className="font-mono text-[10px] tracking-[0.16em] text-white/80 uppercase">{c.who}</span>
      </div>

      {/* the dubbed line, in each of the card's languages in turn */}
      <div aria-hidden className="absolute inset-x-3 bottom-3 flex items-end gap-2">
        <Cycle className="min-w-0 flex-1 text-[13.5px] leading-snug font-medium text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.45)]">
          {c.langs.map((l) => (
            <span key={l.code} lang={l.code}>
              {s.line[l.code]}
            </span>
          ))}
        </Cycle>
        <span className="flex flex-none flex-col gap-1">
          {c.langs.map((l, i) => (
            <span
              key={l.code}
              lang={l.code}
              className="cycle-chip rounded-full px-2 py-0.5 text-[11px] font-medium"
              style={{ "--n": i } as CSSProperties}
            >
              {l.native}
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
