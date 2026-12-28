"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, AudioLines, Check, Play } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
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

/** The same voice shape on both cards: the words change, the speaker does not. */
const WAVE = [0.3, 0.55, 0.85, 0.6, 1, 0.7, 0.45, 0.75, 0.35];

function Wave({ live, className }: { live?: boolean; className: string }) {
  return (
    <span aria-hidden className={`flex h-7 flex-none items-center gap-0.75 ${className}`}>
      {WAVE.map((h, i) => (
        <i
          key={i}
          className={`block w-0.75 rounded-full bg-current ${live ? "eq-bar" : ""}`}
          style={{ height: `${h * 100}%`, ...(live ? { "--d": `${-i * 0.13}s` } : {}) } as CSSProperties}
        />
      ))}
    </span>
  );
}

/** The card the home page's facts use: soft white, a hairline edge, a long low shadow. */
const CARD =
  "rounded-[20px] border border-ink/[0.07] bg-white/80 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_18px_36px_-28px_rgb(31_30_38/0.4)]";
const LABEL = "font-mono text-[11px] leading-none tracking-[0.14em] uppercase";
// the Indian scripts come from the system font, which has no medium: semibold evens them out with the sans
const SCRIPT = "mt-5 text-h4 leading-none font-semibold";

/**
 * Bottom-right of the hero: the dub in three cards. What is spoken, what is
 * heard (following the headline chip, its voice moving, a violet run along
 * the edge while each language plays), and the promise that ties them: the
 * voice stays the speaker's own.
 */
function DubCards({ lang }: { lang: Lang }) {
  return (
    <div aria-hidden className="w-[372px] flex-none xl:w-[468px]">
      <div className="relative grid grid-cols-2 gap-3">
        <div className={`${CARD} p-4 xl:p-5`}>
          <div className="flex items-start justify-between gap-3">
            <p className={`${LABEL} pt-1 text-faint`}>Spoken in</p>
            <Wave className="text-ink/20" />
          </div>
          <p lang={SOURCE.code} className={`${SCRIPT} text-ink`}>
            {SOURCE.native}
          </p>
          <p className="mt-2 text-sm text-muted">{SOURCE.name}</p>
        </div>

        <div className="charcoal relative overflow-hidden rounded-[20px] p-4 xl:p-5 shadow-[0_18px_36px_-24px_rgb(31_30_38/0.55)]">
          <div className="flex items-start justify-between gap-3">
            <p className={`${LABEL} pt-1 text-white/45`}>Heard in</p>
            <Wave live className="text-violet-300" />
          </div>
          <p key={`v-${lang.code}`} lang={lang.code} className={`word-in ${SCRIPT} text-white`}>
            {lang.native}
          </p>
          <p key={`n-${lang.code}`} className="word-in mt-2 text-sm text-white/55">
            {lang.name}
          </p>
          {/* a comet runs once round the border for each language, keyed so it starts again */}
          <span key={`r-${lang.code}`} className="border-run" style={{ animationDuration: `${STEP_MS}ms` }}>
            <span className="border-run-glow" />
            <span className="border-run-line" />
          </span>
        </div>

        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-ink shadow-[0_6px_16px_-8px_rgb(31_30_38/0.45)] ring-1 ring-ink/[0.08]">
          <ArrowRight className="size-4" />
        </span>
      </div>

      <div className={`${CARD} mt-3 flex items-center gap-3 py-3 pr-3 pl-3.5`}>
        <span className="grid size-9 flex-none place-items-center rounded-full bg-violet-50 text-violet-700 ring-1 ring-violet-200">
          <AudioLines className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-ui leading-snug font-medium text-ink">Your own voice</p>
          <p className="text-sm leading-snug text-muted">Preserved in every language</p>
        </div>
        <span className="ml-auto hidden flex-none items-center gap-1 rounded-full xl:inline-flex border border-violet-200 bg-violet-50 py-1 pr-2 pl-1.5 font-mono text-[10px] leading-none tracking-[0.08em] text-violet-700 uppercase">
          <Check className="size-3" strokeWidth={2.5} />
          With consent
        </span>
      </div>
    </div>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const lines = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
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

  // the frame lines fall as usual, except behind the words: cut a hole there that fades in just above the headline
  useLayoutEffect(() => {
    const layer = lines.current;
    const block = copy.current;
    if (!layer || !block) return;
    const place = () => {
      const l = layer.getBoundingClientRect();
      const b = block.getBoundingClientRect();
      const top = block.querySelector("h1")?.getBoundingClientRect().top ?? b.top;
      layer.style.setProperty("--hole-x", `${Math.round(b.left - l.left - 16)}px`);
      layer.style.setProperty("--hole-y", `${Math.round(top - l.top)}px`);
      layer.style.setProperty("--hole-w", `${Math.round(b.width + 32)}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(block);
    ro.observe(layer);
    document.fonts?.ready.then(place);
    return () => ro.disconnect();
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
        yPercent: -10,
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
      className="relative flex min-h-[max(660px,100svh)] flex-col section-b"
    >
      {/* on desktop the content sits a little above the middle of the first screen. The frame lines drift with it, so the hole behind the words stays put */}
      <div data-drift className="relative flex flex-auto flex-col">
        <div
          ref={lines}
          aria-hidden
          className="frame-lines frame-lines-hole pointer-events-none absolute top-0 left-0 h-[100svh] w-[55%]"
        />
        <div aria-hidden className="min-h-28 flex-1" />
        <div className="relative gutter">
          <div className="mx-auto flex w-full max-w-page items-end justify-between gap-10">
            <div ref={copy} className="max-w-[720px]">
              {/* the news, small: Studio is open to the first users */}
              <a
                href="#studio"
                className="gs-hide group mb-7 inline-flex h-8 items-center gap-2 rounded-full bg-white/70 pr-3 pl-1 text-sm text-ink-soft ring-1 ring-ink/10 transition-colors hover:bg-white"
              >
                <span className="charcoal rounded-full px-2 py-0.5 font-mono text-[10px] leading-none tracking-[0.12em] text-white uppercase">
                  New
                </span>
                Voctan Studio is in private beta
                <ArrowRight
                  aria-hidden
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </a>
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

              <p className="gs-hide mt-6 max-w-[520px] text-intro text-pretty text-ink-soft">
                Voctan dubs your videos, classes and live streams into ten Indian languages,{" "}
                <strong className="font-semibold text-ink">in your own voice</strong>. The timing, the music and the
                captions stay.
              </p>

              <div className="gs-hide mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href={accessHref} arrow>
                  Request Early Access
                </ButtonLink>
                <SiteLink
                  href="/industries#how"
                  className="inline-flex h-11 items-center gap-2.5 rounded-full bg-white/70 pr-5 pl-1.5 text-base font-medium text-ink ring-1 ring-ink/10 transition-colors hover:bg-white"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-ink/[0.07]">
                    <Play aria-hidden className="size-3.5 fill-current" />
                  </span>
                  Explore the Platform
                </SiteLink>
              </div>
            </div>

            <div className="gs-hide hidden lg:block">
              <DubCards lang={TARGETS[index]} />
            </div>
          </div>
        </div>
      </div>
      {/* phones and tablets keep the text low, clear of the ring in the top corner */}
      <div aria-hidden className="hidden lg:block lg:flex-auto" />
    </section>
  );
}
