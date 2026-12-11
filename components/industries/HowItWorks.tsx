"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AudioLines, Check, Languages, Mic, Timer } from "lucide-react";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { liveRing, ringData, setRing, type RingState } from "@/components/motion/ringBus";
import { Mark } from "@/components/site/Logo";
import { Title } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES, SOURCE, TARGETS } from "@/lib/languages";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const TAMIL = TARGETS[0];

const B1 = [0.4, 0.75, 0.5, 1, 0.6, 0.85, 0.35, 0.7, 0.55, 0.95, 0.45, 0.8, 0.6, 0.4, 0.7, 0.9, 0.5, 0.65, 0.35, 0.8];
const B2 = [0.6, 0.45, 0.9, 0.55, 0.75, 1, 0.4, 0.8, 0.5, 0.7, 0.95, 0.45, 0.65, 0.5, 0.85, 0.4, 0.75, 0.6, 0.9, 0.5];

function Wave({ bars, className }: { bars: number[]; className: string }) {
  return (
    <span aria-hidden className={cn("flex h-7 items-center justify-between gap-[2px]", className)}>
      {bars.map((h, i) => (
        <i
          key={i}
          className="eq-bar block w-[3px] rounded-full bg-current"
          style={{ height: `${h * 100}%`, "--d": `${-((i * 0.21) % 1.15)}s` } as CSSProperties}
        />
      ))}
    </span>
  );
}

const STEPS: Array<{ icon: typeof Mic; title: string; text: string; lit: string[]; content: ReactNode }> = [
  {
    icon: Mic,
    title: "Listen",
    text: "Your speech becomes text as you say it. Hindi and English mixed in one sentence is fine.",
    lit: [SOURCE.code],
    content: (
      <div className="flex items-center gap-4">
        <Wave bars={B1} className="w-[38%] flex-none text-white/85" />
        <p lang={SOURCE.code} className="min-w-0 text-sm text-white/90">
          {SOURCE.line}
        </p>
      </div>
    ),
  },
  {
    icon: Languages,
    title: "Translate",
    text: "Each line is translated the way people actually talk, so it sounds natural, not word for word.",
    lit: [SOURCE.code, TAMIL.code],
    content: (
      <p lang={TAMIL.code} className="text-base font-medium text-white">
        {TAMIL.line}
      </p>
    ),
  },
  {
    icon: AudioLines,
    title: "Speak",
    text: "The new line is spoken in your own voice, copied only with your recorded consent.",
    lit: [TAMIL.code],
    content: (
      <div className="flex items-center gap-4">
        <span className="grid size-9 flex-none place-items-center rounded-full bg-white text-charcoal">
          <Mark className="w-4.5" />
        </span>
        <Wave bars={B2} className="flex-1 text-violet-300" />
      </div>
    ),
  },
  {
    icon: Timer,
    title: "Sync",
    text: "The dub is timed to the picture, the music is mixed back in and captions are added.",
    lit: ALL_LANGUAGES.map((l) => l.code),
    content: (
      <div aria-hidden className="relative space-y-1.5">
        {[
          ["Picture", "w-[92%]", "bg-white/25"],
          ["Music", "w-[92%]", "bg-white/12"],
          ["Voice", "ml-[8%] w-[34%]", "bg-violet-300"],
          ["Captions", "ml-[8%] w-[34%]", "bg-white/70"],
        ].map(([label, w, bg]) => (
          <div key={label} className="flex items-center gap-3">
            <span className="w-16 flex-none font-mono text-[10px] tracking-[0.14em] text-white/45 uppercase">
              {label}
            </span>
            <div className="h-2 flex-1 rounded-full bg-white/[0.06]">
              <div className={cn("h-full rounded-full", w, bg)} />
            </div>
          </div>
        ))}
      </div>
    ),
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

      const bars = gsap.utils.toArray<HTMLElement>("[data-step-bar]");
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
      bars.forEach((b) => tl.fromTo(b, { scaleX: 0 }, { scaleX: 1, duration: 1 }));
      tl.to({}, { duration: 0.3 });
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
              <Title reveal={false} lines={["From one voice", "to ten."]} className="text-h2 text-white" />
            </div>

            <ol data-how-in className="gs-hide mt-9 space-y-1.5">
              {STEPS.map((s, i) => {
                const on = all || i === step;
                const done = !all && i < step;
                return (
                  <li
                    key={s.title}
                    className={cn(
                      "rounded-[20px] border px-4 py-3 transition-[background-color,border-color,opacity] duration-500",
                      on ? "border-white/14 bg-white/[0.07]" : "border-transparent opacity-60",
                    )}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={cn(
                          "grid size-9 flex-none place-items-center rounded-xl transition-colors duration-500",
                          on ? "bg-violet-300 text-charcoal" : "bg-white/[0.07] text-white ring-1 ring-white/15",
                        )}
                      >
                        {done ? (
                          <Check aria-hidden strokeWidth={2.6} className="size-4" />
                        ) : (
                          <s.icon aria-hidden className="size-4" />
                        )}
                      </span>
                      <h3 className="text-title font-semibold">
                        <span className="mr-2 font-mono text-xs text-white/40">0{i + 1}</span>
                        {s.title}
                      </h3>
                      <span
                        className={cn(
                          "eyebrow ml-auto",
                          on ? "text-violet-300" : done ? "text-white/45" : "text-white/30",
                        )}
                      >
                        {all ? "" : on ? "Working" : done ? "Done" : "Next"}
                      </span>
                    </div>
                    <div
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-soft)]",
                        on ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="pt-3 text-base leading-relaxed text-pretty text-white/65">{s.text}</p>
                        <div className="pt-3 pb-1">{s.content}</div>
                      </div>
                    </div>
                    <span aria-hidden className="mt-3 block h-px overflow-hidden bg-white/10">
                      <span data-step-bar className="block h-full origin-left bg-violet-300" />
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
