"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, useState } from "react";
import { liveRing, ringData, setRing, type RingState } from "@/components/motion/ringBus";
import { Title } from "@/components/ui/Section";
import { StickerTile } from "@/components/ui/StickerTile";
import { ALL_LANGUAGES, SOURCE, TARGETS } from "@/lib/languages";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TAMIL = TARGETS[0];

/* each step's sticker: a letter of one of the scripts, in that language's hue */
const STEPS: Array<{ title: string; text: string; lit: string[]; glyph: string; lang: string }> = [
  {
    title: "Listen",
    text: "Your speech becomes text as you say it. Hindi and English mixed in one sentence is fine.",
    lit: [SOURCE.code],
    glyph: "हि",
    lang: "hi",
  },
  {
    title: "Translate",
    text: "Each line is translated the way people actually talk, so it sounds natural, not word for word.",
    lit: [SOURCE.code, TAMIL.code],
    glyph: "த",
    lang: "ta",
  },
  {
    title: "Speak",
    text: "The new line is spoken in your own voice, copied only with your recorded consent.",
    lit: [TAMIL.code],
    glyph: "বা",
    lang: "bn",
  },
  {
    title: "Sync",
    text: "The dub is timed to the picture, the music is mixed back in and captions are added.",
    lit: ALL_LANGUAGES.map((l) => l.code),
    glyph: "ਪੰ",
    lang: "pa",
  },
];

/**
 * The page turns charcoal and holds still. The steps go by on the left while
 * the ring on the right names the step it is working on.
 */
export function HowItWorks() {
  const zone = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [all, setAll] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      let last = -1;
      const stepAt = (p: number) => Math.min(STEPS.length - 1, Math.floor(p * 4.3));
      const stateOf = (s: number): RingState => ({
        label: STEPS[s].title,
        sub: `Step 0${s + 1} / 04`,
        lit: STEPS[s].lit,
      });
      const show = (s: number) => {
        // the ring hears it on every update, so it is right again after any jump
        setRing(stateOf(s));
        if (s === last) return;
        last = s;
        setStep(s);
      };

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setAll(true);
        return;
      }

      // the content arrives with the dark
      gsap.fromTo(
        "[data-how-in]",
        { autoAlpha: 0, y: 40 },
        {
          autoAlpha: 1,
          y: 0,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: { trigger: el, start: "top 70%", end: "top 12%", scrub: true },
        },
      );

      // and leaves with it, as the page turns light again
      gsap.fromTo(
        "[data-how-out]",
        { autoAlpha: 1 },
        {
          autoAlpha: 0,
          ease: "none",
          immediateRender: false,
          scrollTrigger: {
            trigger: zone.current,
            start: "bottom 92%",
            end: "bottom 45%",
            scrub: true,
            refreshPriority: -1,
          },
        },
      );

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          // the section keeps the page's usual spacing and holds still once it is centred
          start: () => (el.offsetHeight > window.innerHeight ? "top top" : "center center"),
          end: "+=300%",
          pin: true,
          scrub: 0.5,
          onUpdate: (self) => show(stepAt(self.progress)),
        },
      });
      liveRing(el, () => stateOf(stepAt(tl.scrollTrigger?.progress ?? 0)));
      // one beat per step, then a short rest
      tl.to({}, { duration: STEPS.length + 0.3 });
    },
    { scope: zone },
  );

  return (
    <div ref={zone} id="how">
      <section
        ref={root}
        aria-label="How it works"
        data-tone-fallback
        {...ringData({
          at: "x:.74 y:.52 r:.33 rot:-140 c:1 f:.4",
          m: "x:.86 y:.13 r:.34 o:.6 c:0 f:.35",
          label: STEPS[0].title,
          sub: "Step 01 / 04",
          lit: SOURCE.code,
        })}
        className="relative gutter section-y text-white"
      >
        <div data-how-out className="mx-auto w-full max-w-page">
          <div className="max-w-[540px]">
            <div data-how-in className="gs-hide">
              <Title reveal={false} quiet={1} lines={["From one voice", "to ten."]} className="text-h2 text-white" />
            </div>

            <ol data-how-in className="gs-hide mt-9 grid gap-3 sm:grid-cols-2">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex">
                  <StickerTile
                    tone="dark"
                    index={i}
                    glyph={s.glyph}
                    lang={s.lang}
                    eyebrow={`Step 0${i + 1}`}
                    title={s.title}
                    text={s.text}
                    active={!all && i === step}
                    className="w-full"
                  />
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
