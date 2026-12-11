"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Pause, Play } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ringData, setRing } from "@/components/motion/ringBus";
import { SiteLink } from "@/components/site/Nav";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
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

/* one voice's shape: the dub keeps it, so both notes draw the same wave */
const VOICE = [
  0.3, 0.5, 0.42, 0.7, 0.95, 0.62, 0.4, 0.55, 0.85, 1, 0.72, 0.45, 0.3, 0.5, 0.78, 0.6, 0.38, 0.66, 0.9, 0.7, 0.48,
  0.34, 0.56, 0.8, 0.52, 0.36, 0.6, 0.42, 0.28, 0.4,
];

function VoiceWave({ className }: { className: string }) {
  return (
    <span className={cn("flex h-9 w-max items-center gap-[2.5px]", className)}>
      {VOICE.map((h, i) => (
        <i key={i} className="block w-[3px] rounded-full bg-current" style={{ height: `${h * 100}%` }} />
      ))}
    </span>
  );
}

/**
 * Bottom-right of the hero: two voice notes. The first is the line as it was
 * said; the second is the same voice, the same length and the same wave, in the
 * language the headline chip is showing. It plays through each time it changes.
 */
function VoiceNotes({ lang }: { lang: Lang }) {
  return (
    <div aria-hidden className="flex w-[400px] flex-none flex-col items-end gap-3.5">
      <div className="mr-12 rounded-[24px] rounded-tr-[8px] bg-white/80 pt-3.5 pr-5 pb-4 pl-3.5 shadow-[0_18px_40px_-30px_rgb(31_30_38/0.45)] ring-1 ring-ink/[0.06] backdrop-blur-md">
        <div className="flex items-center gap-3">
          <span className="grid size-9 flex-none place-items-center rounded-full bg-ink/[0.06] text-ink-soft">
            <Play className="ml-0.5 size-3 fill-current" strokeWidth={0} />
          </span>
          <VoiceWave className="text-ink/25" />
          <span className="font-mono text-xs text-faint tabular-nums">0:04</span>
        </div>
        <p lang={SOURCE.code} className="mt-2 pl-12 text-ui text-muted">
          {SOURCE.line}
        </p>
      </div>

      <div className="charcoal w-full rounded-[24px] rounded-br-[8px] pt-3.5 pr-5 pb-4.5 pl-3.5 shadow-[0_24px_48px_-28px_rgb(31_30_38/0.7)]">
        <div className="flex items-center gap-3">
          <span className="grid size-9 flex-none place-items-center rounded-full bg-white text-charcoal">
            <Pause className="size-3 fill-current" strokeWidth={0} />
          </span>
          <span className="relative">
            <VoiceWave className="text-white/20" />
            <span key={lang.code} className="voice-played absolute inset-y-0 left-0 overflow-hidden">
              <VoiceWave className="text-violet-300" />
            </span>
          </span>
          <span className="font-mono text-xs text-white/55 tabular-nums">0:04</span>
        </div>
        <p
          key={lang.code}
          lang={lang.code}
          className="word-in mt-2 pl-12 text-title leading-snug font-semibold text-white"
        >
          {lang.line}
        </p>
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
              <h1 className="h-display text-hero text-ink">
                <span className="block overflow-hidden pt-[0.04em] pb-[0.08em]">
                  <span data-line className="block">
                    Speak once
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

              <p className="gs-hide mt-6 max-w-[520px] text-intro text-pretty text-ink-soft">
                Voctan dubs your videos, classes and live streams into ten Indian languages,{" "}
                <strong className="font-semibold text-ink">in your own voice</strong>. The timing, the music and the
                captions stay.
              </p>

              <div className="gs-hide mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href={accessHref} arrow>
                  Request early access
                </ButtonLink>
                <SiteLink
                  href="/industries#how"
                  className="inline-flex h-11 items-center gap-2.5 rounded-full bg-white/70 pr-5 pl-1.5 text-base font-medium text-ink ring-1 ring-ink/10 transition-colors hover:bg-white"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-ink/[0.07]">
                    <Play aria-hidden className="size-3.5 fill-current" />
                  </span>
                  See how it works
                </SiteLink>
              </div>
            </div>

            <div className="gs-hide hidden lg:block">
              <VoiceNotes lang={TARGETS[index]} />
            </div>
          </div>
        </div>
      </div>
      {/* phones and tablets keep the text low, clear of the ring in the top corner */}
      <div aria-hidden className="hidden lg:block lg:flex-auto" />
    </section>
  );
}
