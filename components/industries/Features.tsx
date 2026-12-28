"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Fragment, useRef, type ReactNode } from "react";
import { ringData } from "@/components/motion/ringBus";
import { SectionHead } from "@/components/ui/Section";
import { ALL_LANGUAGES } from "@/lib/languages";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
  Everything a good dub needs, on the page's charcoal (PageTone zone
  "features"). Each part is one sentence that lights up word by word as it
  scrolls past the middle of the screen, ending on a real example of it in a
  lit chip. Hairline rows with + marks at the corners, like a drawing.
*/

type Part = { key: string; label: string; words: string; example: ReactNode };

const PARTS: Part[] = [
  {
    key: "voice",
    label: "Your voice",
    words: "Viewers hear the speaker, not a stock voice, even in a language they never learned.",
    example: (
      <>
        <span lang="hi">स्वागत है</span> → <span lang="ta">வரவேற்கிறோம்</span>, same voice
      </>
    ),
  },
  {
    key: "timing",
    label: "Timing",
    words: "Every dubbed line starts at the moment it was said, so it still lands on the slide.",
    example: <>0:04 stays 0:04</>,
  },
  {
    key: "music",
    label: "Music",
    words: "The voice is lifted off the music, dubbed, and laid back over it.",
    example: <>Music kept</>,
  },
  {
    key: "hinglish",
    label: "Hinglish",
    words: "Hindi and English in one sentence are heard as one line and translated together.",
    example: <>“gravity ke baare mein”</>,
  },
  {
    key: "names",
    label: "Names",
    words: "The names of people, brands and channels you list are kept as they are.",
    example: <>Voctan stays Voctan</>,
  },
  {
    key: "edit",
    label: "Edits",
    words: "Change the words of any line in Studio and have it voiced again.",
    example: <>Line 4 re-voiced</>,
  },
  {
    key: "captions",
    label: "Captions",
    words: "Every dub comes with subtitles in its own language, ready to switch on.",
    example: <span lang="bn">আজকের ক্লাসে স্বাগত</span>,
  },
];

/** A small + where two hairlines would cross. */
function Cross({ className }: { className: string }) {
  return (
    <span aria-hidden className={`absolute size-3 text-white/35 ${className}`}>
      <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
      <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current" />
    </span>
  );
}

export function Features() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.utils.toArray<HTMLElement>("[data-part]", el).forEach((row) => {
        const words = row.querySelectorAll("[data-word]");
        const chip = row.querySelector("[data-chip]");
        const label = row.querySelector("[data-label]");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: row, start: "top 78%", end: "top 38%", scrub: 0.6 },
        });
        tl.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.08, ease: "none" }, 0)
          .fromTo(label, { opacity: 0.35 }, { opacity: 1, ease: "none", duration: 0.4 }, 0)
          .fromTo(
            chip,
            { opacity: 0, scale: 0.9, filter: "blur(4px)" },
            { opacity: 1, scale: 1, filter: "blur(0px)", ease: "back.out(2)", duration: 0.5 },
            ">-0.2",
          );
      });

      gsap.fromTo(
        el.querySelectorAll("[data-lang]"),
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.05,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: el.querySelector("[data-langs]"), start: "top 85%", once: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="features"
      aria-label="Features"
      {...ringData({
        at: "x:.88 y:.2 r:.14 rot:-400 c:1",
        m: "x:.92 y:.12 r:.3 o:.45 c:0",
        label: "Built in",
        sub: "to every dub",
        lit: "all",
      })}
      className="relative gutter section-y text-white"
    >
      <div className="mx-auto max-w-page">
        <SectionHead
          quiet={1}
          tone="light"
          layout="stack"
          lines={["Everything a good dub", "needs, built in."]}
          lead="A dub only works when it sounds like the speaker and lands on the right moment. Here is what goes into every one."
          className="max-w-[680px]"
        />

        <ol className="relative mt-14 border-t border-white/12 lg:mt-20">
          <Cross className="-top-1.5 -left-1.5" />
          <Cross className="-top-1.5 -right-1.5" />
          {PARTS.map((p, i) => (
            <li
              key={p.key}
              data-part
              className="relative grid gap-4 border-b border-white/12 py-9 md:grid-cols-12 md:gap-8 lg:py-12"
            >
              <Cross className="-bottom-1.5 -left-1.5" />
              <Cross className="-right-1.5 -bottom-1.5" />
              <p
                data-label
                className="flex items-center gap-3 font-mono text-xs tracking-[0.18em] text-white/70 uppercase md:col-span-3 md:pt-3"
              >
                <span className="text-white/45">{String(i + 1).padStart(2, "0")}</span>
                {p.label}
              </p>
              <p className="text-[clamp(1.5rem,1.1rem+1.6vw,2.6rem)] leading-[1.15] font-semibold tracking-[-0.025em] text-balance md:col-span-9">
                {p.words.split(" ").map((w, k) => (
                  <Fragment key={k}>
                    <span data-word>{w}</span>{" "}
                  </Fragment>
                ))}
                <span
                  data-chip
                  className="ml-1 inline-block rounded-xl bg-violet-200 px-3 py-0.5 align-[0.12em] text-[0.62em] font-medium tracking-normal text-ink"
                >
                  {p.example}
                </span>
              </p>
            </li>
          ))}
        </ol>

        <div data-langs className="mt-20 lg:mt-28">
          <p className="eyebrow text-white/60">{ALL_LANGUAGES.length} languages, each in its own script</p>
          <ul className="mt-6 flex flex-wrap gap-x-10 gap-y-5">
            {ALL_LANGUAGES.map((l) => (
              <li key={l.code} data-lang className="flex items-baseline gap-2.5">
                <span lang={l.code} className="text-h3 font-semibold text-white">
                  {l.native}
                </span>
                <span className="font-mono text-[11px] tracking-[0.14em] text-white/45 uppercase">{l.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
