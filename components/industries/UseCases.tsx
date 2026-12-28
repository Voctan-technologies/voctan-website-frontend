"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BookOpenText, Building2, Mic2, Newspaper } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { Cycle } from "@/components/ui/Cycle";
import { ringData } from "@/components/motion/ringBus";
import { SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { INDUSTRY_LIST } from "@/lib/industries";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
  Made for classrooms, arenas and studios, as one stage that holds still
  while the page scrolls through three rooms:
  - each room's photo wipes up over the last and slowly settles,
  - the room's own headline takes the stage alone and fills in, left to
    right, from an outline (the section title already names the three
    rooms, so the stage never repeats them),
  - two more photos of the same room float beside it, tilted,
  - and along the foot, inside a focus frame, the speaker's line in Hindi
    with its dub turning through three languages over a moving waveform.
  Phones and reduced motion get the three rooms one after another instead.

  Photos: Unsplash License, saved in /public/rooms.
    class-teacher     unsplash.com/photos/I4lLt9g8i3k  CIMT Hooghly
    class-blackboard  unsplash.com/photos/NsPDiPFTp4c  Nikhita S
    class-hall        unsplash.com/photos/2uX_7L_10rM  Adhitya Sibikumar (AIIMS Bhubaneswar)
    arena-team        unsplash.com/photos/l7UvNkgkjJI  Alef Morais
    arena-phones      unsplash.com/photos/o7Wvxz85yks  Alef Morais
    arena-player      unsplash.com/photos/pqw5X_HKNmU  Alef Morais
    studio-headphones unsplash.com/photos/01_cE4yUgOA  Hitesh Choudhary
    studio-podcast    unsplash.com/photos/Hg3BHX6U5jg  Austin Distel
    studio-tripod     unsplash.com/photos/j230rdHBH70  Naim Ahmed
*/

type Shot = { src: string; alt: string; focus?: string };

type Room = {
  hero: Shot;
  side: [Shot, Shot];
  /** What the speaker says, in the Hindi they said it in. */
  original: string;
  /** The same line, dubbed, in the room's three languages. */
  dub: Record<string, string>;
};

const ROOMS: Record<string, Room> = {
  education: {
    hero: { src: "/rooms/class-teacher.jpg", alt: "A teacher walks between rows of students writing at their desks", focus: "70% 45%" },
    side: [
      { src: "/rooms/class-blackboard.jpg", alt: "A schoolgirl writes on a blackboard", focus: "65% 50%" },
      { src: "/rooms/class-hall.jpg", alt: "A full lecture hall at AIIMS Bhubaneswar", focus: "50% 60%" },
    ],
    original: "अपनी किताब में चौथा अध्याय खोलिए।",
    dub: {
      ta: "உங்கள் புத்தகத்தில் நான்காம் பாடத்தைத் திறக்கவும்.",
      bn: "তোমাদের বইয়ের চতুর্থ অধ্যায়টা খোলো।",
      mr: "तुमच्या पुस्तकातील चौथा धडा उघडा.",
    },
  },
  gaming: {
    hero: { src: "/rooms/arena-team.jpg", alt: "A mobile esports team plays on stage at a tournament", focus: "50% 45%" },
    side: [
      { src: "/rooms/arena-player.jpg", alt: "An esports player in his team jersey", focus: "50% 30%" },
      { src: "/rooms/arena-phones.jpg", alt: "Players focused on their phones mid-match", focus: "50% 50%" },
    ],
    original: "आख़िरी राउंड। सब कुछ इसी पर है।",
    dub: {
      te: "చివరి రౌండ్. అంతా దీనిపైనే ఉంది.",
      ml: "അവസാന റൗണ്ട്. എല്ലാം ഇതിലാണ്.",
      en: "Last round. Everything rides on this one.",
    },
  },
  creators: {
    hero: { src: "/rooms/studio-podcast.jpg", alt: "Two hosts record a podcast at a desk with microphones", focus: "75% 50%" },
    side: [
      { src: "/rooms/studio-tripod.jpg", alt: "A creator rests beside his camera tripod", focus: "50% 35%" },
      { src: "/rooms/studio-headphones.jpg", alt: "A creator in headphones smiles at the camera in his studio", focus: "50% 35%" },
    ],
    original: "शो में फिर से आपका स्वागत है।",
    dub: {
      gu: "શોમાં ફરી સ્વાગત છે.",
      pa: "ਸ਼ੋਅ ਵਿੱਚ ਫਿਰ ਤੋਂ ਜੀ ਆਇਆਂ ਨੂੰ।",
      kn: "ಕಾರ್ಯಕ್ರಮಕ್ಕೆ ಮತ್ತೆ ಸ್ವಾಗತ.",
    },
  },
};

/** More rooms where one person speaks to many. */
const ALSO = [
  { icon: Newspaper, who: "News and explainers", text: "Daily updates and explainers, out in every language the same day." },
  { icon: Mic2, who: "Podcasts", text: "Long conversations, each speaker in their own voice." },
  { icon: Building2, who: "Training and onboarding", text: "One training video for teams across every state." },
  { icon: BookOpenText, who: "Public information", text: "Notices and guides that everyone can listen to." },
];

const BARS = [0.35, 0.7, 0.5, 0.95, 0.6, 1, 0.45, 0.8, 0.55, 0.9, 0.4, 0.75, 0.6, 0.85, 0.5, 0.7, 0.4, 0.9, 0.55, 0.65];

/** The dubbed line along the foot of a room: original above, dub inside a focus frame. */
function Subtitle({ id, room }: { id: string; room: Room }) {
  const langs = INDUSTRY_LIST.find((c) => c.id === id)?.langs ?? [];
  return (
    <div className="relative w-full max-w-3xl">
      <p className="mb-3 flex items-center gap-3 text-sm text-white/65">
        <span className="font-mono text-[11px] tracking-[0.16em] uppercase">Original · हिन्दी</span>
        <span lang="hi">{room.original}</span>
      </p>
      <div className="relative rounded-2xl bg-black/45 px-5 py-4 backdrop-blur-md">
        {/* focus-frame corners */}
        {["top-0 left-0 border-t border-l", "top-0 right-0 border-t border-r", "bottom-0 left-0 border-b border-l", "right-0 bottom-0 border-r border-b"].map(
          (c) => (
            <span key={c} aria-hidden className={cn("absolute size-4 rounded-[3px] border-violet-200", c)} />
          ),
        )}
        <div className="flex items-center gap-4">
          <span aria-hidden className="flex h-7 flex-none items-center gap-[3px]">
            {BARS.slice(0, 12).map((h, i) => (
              <i
                key={i}
                className="eq-bar block w-[3px] rounded-full bg-violet-200"
                style={{ height: `${h * 100}%`, "--d": `${-((i * 0.19) % 1.15)}s` } as CSSProperties}
              />
            ))}
          </span>
          <Cycle className="min-w-0 flex-1 text-lg leading-snug font-medium text-white lg:text-xl">
            {langs.map((l) => (
              <span key={l.code} lang={l.code}>
                {room.dub[l.code]}
              </span>
            ))}
          </Cycle>
          <span aria-hidden className="hidden flex-none gap-1 sm:flex">
            {langs.map((l, k) => (
              <span
                key={l.code}
                lang={l.code}
                className="cycle-chip rounded-full px-2.5 py-0.5 text-xs font-medium"
                style={{ "--n": k } as CSSProperties}
              >
                {l.native}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}

/** One room on its own, for phones and reduced motion. */
function RoomCard({ id, i }: { id: string; i: number }) {
  const room = ROOMS[id];
  const c = INDUSTRY_LIST.find((x) => x.id === id)!;
  return (
    <article className="relative overflow-hidden rounded-[26px] bg-charcoal text-white">
      <div className="relative h-[62svh] min-h-[460px]">
        <Image src={room.hero.src} alt={room.hero.alt} fill sizes="100vw" className="object-cover [filter:saturate(0.5)_brightness(0.6)_contrast(1.08)]" style={{ objectPosition: room.hero.focus }} />
        <span aria-hidden className="absolute inset-0 bg-[linear-gradient(to_top,rgb(20_19_26/0.96)_35%,rgb(20_19_26/0.35)_75%,rgb(20_19_26/0.55))]" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5 font-mono text-xs tracking-[0.16em] text-white/75 uppercase">
          <span>( 0{i + 1} ) {c.who}</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 space-y-4 p-5">
          <h3 className="h-display text-[clamp(2rem,8vw,3rem)] leading-[1.02]">{c.title}</h3>
          <p className="max-w-md text-white/80">{c.text}</p>
          <Subtitle id={id} room={room} />
        </div>
      </div>
    </article>
  );
}

export function UseCases() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const ids = INDUSTRY_LIST.map((c) => c.id);

  useGSAP(
    () => {
      const el = stage.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const layers = gsap.utils.toArray<HTMLElement>("[data-layer]", el);
        const heads = gsap.utils.toArray<HTMLElement>("[data-head]", el);
        const fills = gsap.utils.toArray<HTMLElement>("[data-fill]", el);
        const sides = gsap.utils.toArray<HTMLElement>("[data-side]", el);
        const n = layers.length;

        gsap.set(layers.slice(1), { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(fills, { clipPath: "inset(0% 100% 0% 0%)" });
        gsap.set(heads.slice(1), { autoAlpha: 0, y: 60 });
        gsap.set(sides.slice(1), { autoAlpha: 0, y: 80 });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${window.innerHeight * (n + 0.4)}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            onUpdate: (self) => setActive(Math.min(n - 1, Math.floor(self.progress * n * 0.999))),
          },
        });

        layers.forEach((layer, k) => {
          const at = k;
          const img = layer.querySelector("[data-img]");
          if (k > 0) {
            tl.to(layer, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, ease: "power2.inOut" }, at - 0.2);
            tl.to(sides[k - 1], { autoAlpha: 0, y: -80, duration: 0.3 }, at - 0.2);
            tl.to(sides[k], { autoAlpha: 1, y: 0, duration: 0.35 }, at - 0.05);
            tl.to(heads[k - 1], { autoAlpha: 0, y: -60, duration: 0.3, ease: "power2.in" }, at - 0.25);
            tl.to(heads[k], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, at - 0.05);
          }
          tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.2 }, Math.max(0, at - 0.2));
          tl.to(fills[k], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7 }, at);
        });
        // float the side photos a little against the scroll
        sides.forEach((s) => {
          const cards = s.querySelectorAll("[data-card]");
          tl.fromTo(cards[0], { yPercent: 10 }, { yPercent: -10, duration: n }, 0);
          tl.fromTo(cards[1], { yPercent: -6 }, { yPercent: 14, duration: n }, 0);
        });
      });
    },
    { scope: root },
  );

  const c = INDUSTRY_LIST[active];

  return (
    <section
      ref={root}
      id="industries"
      aria-label="Industries"
      {...ringData({ at: "x:.5 y:.56 r:.92 rot:-520 c:0 o:.12 f:.7", m: "x:.5 y:.55 r:1 o:.1 c:0 f:.7", lit: "all" })}
      className="relative section-y"
    >
      <div className="gutter">
        <div className="mx-auto max-w-page">
          <SectionHead
            quiet={1}
            lines={["Made for classrooms,", "arenas and studios."]}
            lead="Wherever one person speaks to many, Voctan lets them speak to everyone in their own language."
          />
        </div>
      </div>

      {/* the stage that holds still (1024px and up, with motion) */}
      <div className="mt-12 hidden px-3 motion-safe:lg:block lg:mt-16">
        <div
          ref={stage}
          className="relative h-svh overflow-hidden rounded-[30px] bg-charcoal text-white"
          aria-label="Classrooms, arenas and studios"
        >
          {ids.map((id, k) => (
            <div key={id} data-layer className="absolute inset-0 overflow-hidden">
              <div data-img className="absolute inset-0 will-change-transform">
                <Image
                  src={ROOMS[id].hero.src}
                  alt={ROOMS[id].hero.alt}
                  fill
                  sizes="100vw"
                  priority={k === 0}
                  className="object-cover [filter:saturate(0.5)_brightness(0.6)_contrast(1.08)]"
                  style={{ objectPosition: ROOMS[id].hero.focus }}
                />
              </div>
              <span aria-hidden className="absolute inset-0 bg-[#3a3866] opacity-40 mix-blend-multiply" />
              <span
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(90deg,rgb(20_19_26/0.94)_0%,rgb(20_19_26/0.82)_30%,rgb(20_19_26/0.4)_58%,rgb(20_19_26/0.3)_100%),linear-gradient(to_top,rgb(20_19_26/0.92),transparent_45%),linear-gradient(to_bottom,rgb(20_19_26/0.55),transparent_28%),radial-gradient(120%_90%_at_70%_45%,transparent_55%,rgb(12_11_18/0.6))]"
              />
            </div>
          ))}

          {/* two more photos of the room, floating, tilted */}
          {ids.map((id) => (
            <div key={id} data-side aria-hidden className="pointer-events-none absolute top-[23%] right-[4%] h-[58%] w-[30%]">
              <div
                data-card
                className="absolute top-0 right-[18%] aspect-[4/5] w-[58%] -rotate-3 overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-4 ring-white/90"
              >
                <Image src={ROOMS[id].side[0].src} alt="" fill sizes="22vw" className="object-cover" style={{ objectPosition: ROOMS[id].side[0].focus }} />
              </div>
              <div
                data-card
                className="absolute right-0 bottom-0 aspect-[5/4] w-[62%] rotate-3 overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] ring-4 ring-white/90"
              >
                <Image src={ROOMS[id].side[1].src} alt="" fill sizes="22vw" className="object-cover" style={{ objectPosition: ROOMS[id].side[1].focus }} />
              </div>
            </div>
          ))}

          <div className="relative flex h-full flex-col justify-between px-10 pt-28 pb-10 xl:px-14 xl:pb-14">
            <div className="flex items-start justify-between">
              <p className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-white/75 uppercase">
                <c.icon aria-hidden className="size-3.5" />
                {c.who}
              </p>
              <p className="flex items-baseline gap-1.5">
                <span className="h-display text-5xl leading-none tabular-nums">0{active + 1}</span>
                <span className="font-mono text-sm text-white/60">/ 0{ids.length}</span>
              </p>
            </div>

            <div>
              {/* each room's own headline, alone on the stage, filling in as its turn comes */}
              <div className="grid">
                {INDUSTRY_LIST.map((x, k) => (
                  <h3 key={x.id} data-head aria-hidden={k !== active} className="relative [grid-area:1/1] max-w-[min(48vw,720px)]">
                    <span className="h-display block text-[clamp(2.5rem,1.2rem+3.2vw,4.5rem)] leading-[1] text-transparent [-webkit-text-stroke:1.5px_rgb(255_255_255/0.5)]">
                      {x.title}
                    </span>
                    <span
                      data-fill
                      aria-hidden
                      className="h-display absolute inset-0 block text-[clamp(2.5rem,1.2rem+3.2vw,4.5rem)] leading-[1] text-white [text-shadow:0_4px_30px_rgb(0_0_0/0.45)]"
                    >
                      {x.title}
                    </span>
                  </h3>
                ))}
              </div>
              <div className="mt-6 grid max-w-md">
                {INDUSTRY_LIST.map((x, k) => (
                  <p
                    key={x.id}
                    aria-hidden={k !== active}
                    className={cn(
                      "[grid-area:1/1] text-lead text-pretty text-white/80 transition-[opacity,translate] duration-500",
                      k === active ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
                    )}
                  >
                    {x.text}
                  </p>
                ))}
              </div>
            </div>

            <div className="grid">
              {ids.map((id, k) => (
                <div
                  key={id}
                  aria-hidden={k !== active}
                  className={cn(
                    "[grid-area:1/1] transition-[opacity,translate] duration-500",
                    k === active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
                  )}
                >
                  <Subtitle id={id} room={ROOMS[id]} />
                </div>
              ))}
            </div>
          </div>

          {/* chapter progress along the right edge */}
          <div aria-hidden className="absolute top-1/2 right-5 flex -translate-y-1/2 flex-col gap-2">
            {ids.map((id, k) => (
              <span
                key={id}
                className={cn("w-[3px] rounded-full transition-[height,background-color] duration-500", k === active ? "h-10 bg-white" : "h-4 bg-white/35")}
              />
            ))}
          </div>
        </div>
      </div>

      {/* phones and reduced motion: one room after another */}
      <div className="mt-10 space-y-4 px-3 motion-safe:lg:hidden">
        {ids.map((id, i) => (
          <RoomCard key={id} id={id} i={i} />
        ))}
      </div>

      <div className="gutter mt-20 lg:mt-28">
        <div className="mx-auto grid max-w-page gap-8 lg:grid-cols-12">
          <p data-reveal className="eyebrow text-muted lg:col-span-3">
            Also a fit for
          </p>
          <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-9">
            {ALSO.map((a) => (
              <li key={a.who} data-reveal className="group flex gap-4 border-t border-ink/10 py-6">
                <a.icon
                  aria-hidden
                  className="mt-0.5 size-5 flex-none text-violet-700 transition-transform duration-300 group-hover:-rotate-12"
                />
                <div>
                  <h3 className="text-title font-semibold text-ink">{a.who}</h3>
                  <p className="mt-1 leading-relaxed text-pretty text-muted">{a.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
