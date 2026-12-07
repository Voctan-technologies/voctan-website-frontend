"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { liveRing, ringData, setRing, type RingState } from "@/components/motion/ringBus";
import { ALL_LANGUAGES } from "@/lib/languages";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STATEMENT =
  "India listens in many languages. Most videos speak just one. Voctan carries your voice into all ten.";

/** Every figure here is a rule of the product, not a measurement that can drift. */
const FACTS = [
  { value: 10, unit: "", label: "Languages", note: "Nine Indian languages and English" },
  { value: 1, unit: "voice", label: "Yours", note: "Copied only with your recorded consent" },
  { value: 24, unit: "h", label: "Then deleted", note: "Uploads and dubs, unless you save them" },
  { value: 100, unit: "%", label: "Labelled", note: "Every output says AI-dubbed by Voctan" },
];

const CODES = ALL_LANGUAGES.map((l) => l.code);

/**
 * The page holds still while the statement lights up word by word, and the
 * ring beside it goes through the languages one at a time until all ten are lit.
 */
export function Journey() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      // how far through the languages the ring is, for a given point in the story
      const stateAt = (p: number): RingState => {
        const k = Math.min(ALL_LANGUAGES.length, Math.floor(p * 1.35 * ALL_LANGUAGES.length));
        if (k >= ALL_LANGUAGES.length) return { label: "10", sub: "languages, one voice", lit: CODES };
        const l = ALL_LANGUAGES[k];
        const count = `${String(k + 1).padStart(2, "0")} / 10`;
        return {
          label: l.native,
          sub: l.native === l.name ? count : `${l.name}, ${count}`,
          lit: CODES.slice(0, k + 1),
        };
      };
      const show = (p: number) => setRing(stateAt(p));

      const words = gsap.utils.toArray<HTMLElement>("[data-word]");
      const facts = gsap.utils.toArray<HTMLElement>("[data-fact]");
      const nums = gsap.utils.toArray<HTMLElement>("[data-num]");

      // on the way in, the ring starts at the first language
      ScrollTrigger.create({
        trigger: el,
        start: "top 52%",
        onEnter: () => show(0),
      });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        ScrollTrigger.create({ trigger: el, start: "top 60%", onEnter: () => show(1), onEnterBack: () => show(1) });
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=190%",
          pin: true,
          scrub: 0.6,
          onUpdate: (self) => show(self.progress),
        },
      });
      liveRing(el, () => stateAt(tl.scrollTrigger?.progress ?? 0));
      tl.fromTo(words, { opacity: 0.13 }, { opacity: 1, duration: 0.35, stagger: 0.1 })
        .fromTo(facts, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.12 }, ">-0.1")
        .to({}, { duration: 0.5 });
      nums.forEach((n) => {
        const to = Number(n.dataset.num);
        const box = { v: 0 };
        tl.to(
          box,
          {
            v: to,
            duration: 0.7,
            onUpdate: () => {
              n.textContent = String(Math.round(box.v));
            },
          },
          "<-0.55",
        );
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      aria-label="Why Voctan"
      {...ringData({
        at: "x:.75 y:.5 r:.34 rot:-110 c:1",
        m: "x:.88 y:.13 r:.36 o:.5 c:0",
        label: "10",
        sub: "languages, one voice",
        lit: "all",
      })}
      className="relative flex min-h-svh items-center px-5 py-24 sm:px-10 lg:px-14"
    >
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="max-w-[640px]">
          <p className="h-display text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.08] text-ink">
            {STATEMENT.split(" ").map((w, i) => (
              <span key={i}>
                <span data-word className="inline-block">
                  {w}
                </span>{" "}
              </span>
            ))}
          </p>

          <ul className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
            {FACTS.map((f) => (
              <li key={f.label} data-fact className="gs-hide border-t border-ink/12 pt-4">
                <p className="h-display text-[clamp(2rem,3.2vw,2.6rem)] text-ink">
                  <span data-num={f.value}>{f.value}</span>
                  {f.unit ? <span className="ml-1 text-[0.5em] text-muted">{f.unit}</span> : null}
                </p>
                <p className="mt-3 text-[0.95rem] font-medium text-ink">{f.label}</p>
                <p className="mt-1 text-[0.85rem] leading-relaxed text-muted">{f.note}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="sr-only">Languages: {ALL_LANGUAGES.map((l) => l.name).join(", ")}.</p>
      </div>
    </section>
  );
}
