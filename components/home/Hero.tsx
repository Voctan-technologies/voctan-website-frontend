"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Play } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ringData, setRing } from "@/components/motion/ringBus";
import { SiteLink } from "@/components/site/Nav";
import { ButtonLink } from "@/components/ui/Button";
import { SOURCE, TARGETS } from "@/lib/languages";
import { accessHref } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEP_MS = 2800;

type Lang = (typeof TARGETS)[number];

function FlipWord({ lang }: { lang: Lang }) {
  return (
    <>
      <span lang={lang.code}>{lang.native}</span>
      {lang.native !== lang.name ? (
        <span className="ml-[0.35em] self-center font-mono text-[max(0.15em,10px)] font-normal tracking-[0.16em] text-violet-300 uppercase">
          {lang.name}
        </span>
      ) : null}
    </>
  );
}

/** The soft charcoal chip in the headline. Its width follows the word inside it. */
function LanguageFlip({ index }: { index: number }) {
  const measure = useRef<HTMLSpanElement>(null);
  const [widths, setWidths] = useState<number[] | null>(null);

  useLayoutEffect(() => {
    const read = () => {
      const el = measure.current;
      if (el) setWidths(Array.from(el.children, (c) => (c as HTMLElement).offsetWidth));
    };
    read();
    document.fonts?.ready.then(read);
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  const lang = TARGETS[index];

  return (
    <span aria-hidden className="relative inline-flex align-middle">
      {/* invisible copies, to know how wide each word is */}
      <span ref={measure} className="pointer-events-none invisible absolute top-0 left-0 flex">
        {TARGETS.map((l) => (
          <span key={l.code} className="inline-flex px-[0.32em] whitespace-nowrap">
            <FlipWord lang={l} />
          </span>
        ))}
      </span>
      <span
        className="charcoal inline-flex h-[1.2em] items-center overflow-hidden rounded-[0.22em] transition-[width] duration-500 ease-[var(--ease-out-soft)]"
        style={{ width: widths ? widths[index] : undefined }}
      >
        <span key={lang.code} className="word-in inline-flex px-[0.32em] whitespace-nowrap">
          <FlipWord lang={lang} />
        </span>
      </span>
    </span>
  );
}

/** Bottom-right of the hero: the line as it was said, and as the viewer hears it. Plain text, like subtitles. */
function Subtitle({ lang }: { lang: Lang }) {
  return (
    <div className="w-[360px] flex-none border-t border-ink/10 pt-4 text-right" aria-hidden>
      <p className="eyebrow text-faint">
        {SOURCE.name} → <span className="text-violet-700">{lang.name}</span>, in your voice
      </p>
      <p lang={SOURCE.code} className="mt-3 text-[0.92rem] text-muted">
        {SOURCE.line}
      </p>
      <p key={lang.code} lang={lang.code} className="word-in mt-1 text-[1.1rem] leading-snug font-semibold text-ink">
        {lang.line}
      </p>
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const onScreen = useRef(true);

  // turn to the next language every few seconds
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % TARGETS.length);
    }, STEP_MS);
    return () => window.clearInterval(id);
  }, []);

  // the ring lights the language the chip is showing
  useEffect(() => {
    indexRef.current = index;
    if (onScreen.current) setRing({ lit: [SOURCE.code, TARGETS[index].code] });
  }, [index]);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom 80%",
        onToggle: (self) => {
          onScreen.current = self.isActive;
          if (self.isActive) setRing({ label: "", sub: "", lit: [SOURCE.code, TARGETS[indexRef.current].code] });
        },
      });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // the opening: the headline rises line by line, then the rest follows
      gsap
        .timeline({ delay: 0.1 })
        .fromTo(
          "[data-line]",
          { yPercent: 110, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: 1.2, stagger: 0.12, ease: "expo.out" },
        )
        .fromTo(
          ".gs-hide",
          { y: 26, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08, ease: "power3.out" },
          0.35,
        );

      // as the page moves on, the hero drifts up a little slower than the scroll
      gsap.to("[data-drift]", {
        yPercent: -14,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      data-intro
      {...ringData({ at: "x:.83 y:.03 r:.48 rot:0 c:0", m: "x:.9 y:.07 r:.62 c:0", label: "", sub: "", lit: "hi,ta" })}
      className="relative flex min-h-[max(660px,100svh)] flex-col justify-end px-5 pt-28 pb-20 sm:px-10 sm:pb-28 lg:px-14"
    >
      <div data-drift className="mx-auto flex w-full max-w-[1300px] items-end justify-between gap-10">
        <div className="max-w-[720px]">
          <h1 className="h-display text-[clamp(2.6rem,6.2vw,5.8rem)] text-ink">
            <span className="block overflow-hidden pt-[0.04em] pb-[0.08em]">
              <span data-line className="block">
                Speak once.
              </span>
            </span>
            <span className="block overflow-hidden pt-[0.04em] pb-[0.08em]">
              <span data-line className="block">
                Be heard in
              </span>
            </span>
            <span className="block overflow-hidden pt-[0.1em] pb-[0.12em]">
              <span data-line className="block">
                <LanguageFlip index={index} />
                <span className="sr-only">every Indian language.</span>
              </span>
            </span>
          </h1>

          <p className="gs-hide mt-7 max-w-[500px] text-[1.08rem] leading-relaxed text-pretty text-ink-soft">
            Voctan dubs your videos, classes and live streams into ten Indian languages,{" "}
            <strong className="font-semibold text-ink">in your own voice</strong>. The timing, the music and the
            captions stay.
          </p>

          <div className="gs-hide mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href={accessHref} arrow>
              Request early access
            </ButtonLink>
            <SiteLink
              href="/industries#how"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white/70 pr-6 pl-2 text-[0.95rem] font-medium text-ink ring-1 ring-ink/10 transition-colors hover:bg-white"
            >
              <span className="grid size-8 place-items-center rounded-full bg-ink/[0.07]">
                <Play aria-hidden className="size-3.5 fill-current" />
              </span>
              See how it works
            </SiteLink>
          </div>
        </div>

        <div className="gs-hide hidden lg:block">
          <Subtitle lang={TARGETS[index]} />
        </div>
      </div>
    </section>
  );
}
