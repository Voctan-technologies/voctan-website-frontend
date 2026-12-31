"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { VoicePath } from "@/components/home/VoicePath";
import { LANDS, liveRing, onRingMove, ringData, setRing } from "@/components/motion/ringBus";
import { ButtonLink } from "@/components/ui/Button";
import { SOURCE, TARGETS } from "@/lib/languages";
import { accessHref } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEP_MS = 4000;

/** How long the page holds still, in screens of scrolling, while the voices come together in the wheel. */
const HOLD = 0.8;

type Lang = (typeof TARGETS)[number];

function FlipWord({ lang }: { lang: Lang }) {
  return (
    <>
      {/* a little smaller than the capitals: Indian letters reach further down, and must not touch the chip's edge */}
      <span
        lang={lang.code}
        className={lang.native !== lang.name ? "self-center text-[0.8em] leading-[1.4]" : undefined}
      >
        {lang.native}
      </span>
      {lang.native !== lang.name ? (
        <span className="ml-[0.35em] self-center font-mono text-[max(0.19em,12px)] font-normal tracking-[0.16em] text-violet-300 uppercase">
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

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  /** the wheel is showing the headline's language, not another section or all of them */
  const isRingOurs = useRef(true);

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
    if (isRingOurs.current) setRing({ lit: [SOURCE.code, TARGETS[index].code] });
  }, [index]);

  useGSAP(
    () => {
      const el = root.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      liveRing(el, () => ({
        label: "",
        sub: "",
        lit: [SOURCE.code, TARGETS[indexRef.current].code],
        flip: false,
      }));
      const unfollow = onRingMove((m) => {
        isRingOurs.current = m.held < LANDS;
      });

      const hold = ScrollTrigger.create({
        trigger: el,
        start: "bottom bottom",
        end: () => `+=${HOLD * window.innerHeight}`,
        pin: true,
      });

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
        yPercent: -10,
        ease: "none",
        scrollTrigger: { start: () => hold.end, end: () => hold.end + window.innerHeight, scrub: true },
      });

      return unfollow;
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="top"
      data-intro
      {...ringData({
        at: "x:.83 y:.03 r:.48 rot:0 c:0",
        m: "x:.9 y:.07 r:.62 c:0",
        label: "",
        sub: "",
        lit: "hi,ta",
        hold: { at: "x:.76 y:.51 r:.4 rot:-50 c:1", m: "x:.5 y:.89 r:.25 rot:-50 c:1" },
      })}
      className="relative flex min-h-[max(660px,100svh)] flex-col section-b [--hero-b:3rem] sm:[--hero-b:4rem]"
    >
      {/* on desktop the content sits a little above the middle of the first screen. */}
      {/* phones: the words fill the first screen on their own, the voice waits just below */}
      <div data-drift className="relative flex flex-auto flex-col max-lg:min-h-[calc(max(660px,100svh)-var(--hero-b))]">
        <div aria-hidden className="min-h-28 flex-1" />
        <div className="relative gutter">
          <div className="mx-auto w-full max-w-page">
            <div className="max-w-[45rem]">
              <h1 className="h-display text-hero text-ink">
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
                    <span className="sr-only">every language that matters to your audience.</span>
                  </span>
                </span>
              </h1>

              <p className="gs-hide mt-6 max-w-[32.5rem] text-intro text-pretty text-ink-soft">
                Voctan dubs your recorded videos into nine Indian languages and English,{" "}
                <strong className="font-semibold text-ink">in your own voice</strong>. The timing and the music stay.
                Live classes and streams are coming.
              </p>

              {/* one size for both: each column is as wide as the longer button */}
              <div className="gs-hide mt-8 grid w-fit gap-3 sm:grid-cols-2 lg:max-xl:grid-cols-1">
                <ButtonLink href={accessHref} arrow wide>
                  Request Early Access
                </ButtonLink>
                <ButtonLink href="/solutions#how" variant="ghost-dark" wide>
                  Explore the Platform
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* large screens: on one of the rings around the wheel. Phones and tablets: under the words */}
      <div
        data-drift
        className="pointer-events-none relative overflow-x-clip gutter pt-14 lg:absolute lg:inset-0 lg:p-0"
      >
        <VoicePath index={index} stepMs={STEP_MS} className="gs-hide mx-auto max-w-[36rem] lg:max-w-none" />
      </div>
      {/* phones and tablets keep the text low, clear of the ring in the top corner */}
      <div aria-hidden className="hidden lg:block lg:flex-auto" />
    </section>
  );
}
