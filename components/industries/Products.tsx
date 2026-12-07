"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Check, ChevronDown, Mic, Play } from "lucide-react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { liveRing, ringData, setRing, type RingState } from "@/components/motion/ringBus";
import { SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { PRODUCT_LIST, type Product } from "@/lib/products";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function StudioMock() {
  const rows = [
    { code: "ta", native: "தமிழ்", pct: 100 },
    { code: "bn", native: "বাংলা", pct: 100 },
    { code: "te", native: "తెలుగు", pct: 64 },
  ];
  return (
    <div className="flex h-full flex-col justify-center gap-2 p-4">
      <div className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-soft">
        <span className="charcoal grid size-10 flex-none place-items-center rounded-xl">
          <Play aria-hidden className="size-4 fill-current" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">lecture-intro.mp4</p>
          <p className="font-mono text-[11px] text-faint">Hindi, 0:42</p>
        </div>
        <span className="eyebrow ml-auto text-faint">Uploaded</span>
      </div>
      {rows.map((r) => (
        <div key={r.code} className="flex items-center gap-3 rounded-2xl bg-white/70 px-3 py-2.5">
          <span lang={r.code} className="w-16 flex-none text-sm font-medium text-ink">
            {r.native}
          </span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-violet-100">
            <span
              className="block h-full rounded-full bg-linear-to-r from-violet-400 to-violet-700"
              style={{ width: `${r.pct}%` }}
            />
          </span>
          {r.pct === 100 ? (
            <span className="grid size-5 flex-none place-items-center rounded-full bg-charcoal text-white">
              <Check aria-hidden strokeWidth={3} className="size-3" />
            </span>
          ) : (
            <span className="w-5 flex-none text-right font-mono text-[10px] text-faint">{r.pct}%</span>
          )}
        </div>
      ))}
    </div>
  );
}

function StreamerMock() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 p-4">
      <div className="relative grid size-28 place-items-center">
        <span aria-hidden className="absolute inset-0 rounded-full border border-violet-200" />
        <span aria-hidden className="absolute inset-3 rounded-full border border-violet-300/70" />
        <span aria-hidden className="ping absolute inset-6 rounded-full border border-violet-400" />
        <span className="relative grid size-16 place-items-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#bbbff1,#757ac4_55%,#4d5186)] text-white shadow-[0_14px_30px_-12px_rgb(77_81_134/0.8)]">
          <Mic aria-hidden className="size-6" />
        </span>
      </div>
      <div className="flex w-full items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-ink shadow-soft">
          <span className="grid size-4 place-items-center rounded-full bg-violet-700 text-white">
            <Check aria-hidden strokeWidth={3.5} className="size-2.5" />
          </span>
          Consent recorded
        </span>
        <span className="charcoal inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium">
          <span aria-hidden className="blink size-1.5 rounded-full bg-violet-300" />
          Go live
        </span>
      </div>
    </div>
  );
}

function LiveMock() {
  const bars = [0.4, 0.7, 0.5, 0.9, 0.6, 1, 0.45, 0.8, 0.55, 0.95, 0.5, 0.75, 0.4, 0.85, 0.6, 0.7, 0.45, 0.9];
  return (
    <div className="h-full p-3">
      <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[18px] bg-white/[0.06] p-3 text-white ring-1 ring-white/10">
        <div className="relative flex items-center justify-between">
          <span className="eyebrow inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1">
            <span aria-hidden className="blink size-1.5 rounded-full bg-violet-300" />
            Live
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-ink">
            <span lang="ta">தமிழ்</span>
            <ChevronDown aria-hidden className="size-3.5" />
          </span>
        </div>
        <div className="relative flex h-9 items-center gap-[3px]" aria-hidden>
          {bars.map((h, i) => (
            <i
              key={i}
              className="eq-bar w-1 rounded-full bg-white/80"
              style={{ height: `${h * 100}%`, "--d": `${-((i * 0.19) % 1.15)}s` } as CSSProperties}
            />
          ))}
        </div>
        <p lang="ta" className="relative rounded-xl bg-white/12 px-3 py-2 text-sm">
          இன்றைய வகுப்பிற்கு வரவேற்கிறோம்.
        </p>
      </div>
    </div>
  );
}

const MOCKS: Record<string, ReactNode> = { Studio: <StudioMock />, Streamer: <StreamerMock />, Live: <LiveMock /> };

function Panel({ p, n }: { p: Product; n: number }) {
  const dark = p.name === "Live";
  return (
    <article
      data-panel
      className={cn(
        "grid flex-none gap-2 rounded-[28px] p-2 lg:h-[min(52svh,460px)] lg:w-[min(72vw,920px)] lg:grid-cols-[1fr_1.05fr]",
        dark ? "charcoal" : "border border-white bg-white/80 text-ink shadow-soft backdrop-blur-xl",
      )}
    >
      <div className="flex flex-col p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span
            className={cn(
              "eyebrow rounded-full px-2.5 py-1 whitespace-nowrap",
              p.status.live
                ? "bg-violet-700 text-white"
                : dark
                  ? "bg-white/10 text-white/75"
                  : "bg-sunken text-muted ring-1 ring-ink/8",
            )}
          >
            {p.status.label}
          </span>
          <span className={cn("font-mono text-xs tracking-[0.2em]", dark ? "text-white/40" : "text-faint")}>0{n}</span>
        </div>
        <p className={cn("eyebrow mt-8", dark ? "text-white/50" : "text-faint")}>{p.tag}</p>
        <h3 className="h-display mt-3 text-[clamp(1.9rem,3vw,2.6rem)]">Voctan {p.name}</h3>
        <p className={cn("mt-3 mb-6 max-w-md leading-relaxed text-pretty", dark ? "text-white/70" : "text-muted")}>
          {p.text}
        </p>
        <ul className={cn("mt-auto space-y-2.5 text-[0.95rem]", dark ? "text-white/85" : "text-ink-soft")}>
          {p.points.map((pt) => (
            <li key={pt} className="flex items-center gap-2.5">
              <span
                className={cn(
                  "grid size-5 flex-none place-items-center rounded-full",
                  dark ? "bg-white/12 text-violet-300" : "bg-violet-100 text-violet-700",
                )}
              >
                <Check aria-hidden strokeWidth={3} className="size-3" />
              </span>
              {pt}
            </li>
          ))}
        </ul>
      </div>
      <div
        className={cn(
          "relative min-h-64 overflow-hidden rounded-[22px]",
          dark ? "bg-white/[0.04]" : "bg-[linear-gradient(160deg,#dcdff7,#f8f8fb)]",
        )}
      >
        {MOCKS[p.name]}
      </div>
    </article>
  );
}

/**
 * The page holds still and the three products slide past sideways. The ring
 * waits in the top corner and names the one in front of you.
 */
export function Products() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      const row = track.current;
      const panels = strip.current;
      if (!el || !row || !panels) return;
      const stateOf = (k: number): RingState => {
        const p = PRODUCT_LIST[k];
        return { label: p.name, sub: p.status.label, lit: p.lit };
      };
      const show = (k: number) => setRing(stateOf(k));
      const last = PRODUCT_LIST.length - 1;

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const shift = () => {
          const cs = getComputedStyle(row);
          const room = row.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
          return Math.max(0, panels.scrollWidth - room);
        };
        const slide = gsap.to(panels, {
          x: () => -shift(),
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${Math.max(shift() * 1.15, window.innerHeight)}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => show(Math.round(self.progress * last)),
          },
        });
        liveRing(el, () => stateOf(Math.round((slide.scrollTrigger?.progress ?? 0) * last)));
      });
      mm.add("(max-width: 1023.98px), (prefers-reduced-motion: reduce)", () => {
        gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((panel, i) => {
          ScrollTrigger.create({
            trigger: panel,
            start: "top 60%",
            end: "bottom 60%",
            onToggle: (self) => self.isActive && show(i),
          });
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="products"
      aria-label="Products"
      {...ringData({
        at: "x:.85 y:.27 r:.17 rot:-300 c:1",
        m: "x:.9 y:.12 r:.3 o:.5 c:0",
        label: PRODUCT_LIST[0].name,
        sub: PRODUCT_LIST[0].status.label,
        lit: PRODUCT_LIST[0].lit.join(","),
      })}
      className="relative flex flex-col justify-center overflow-hidden py-24 lg:h-svh lg:py-0 lg:pt-16"
    >
      <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-10 lg:px-14">
        <SectionHead
          layout="stack"
          lines={["Three ways to be heard."]}
          lead="Pick the one that fits how you publish. All three use the same voice and the same ten languages."
          size="text-[clamp(2rem,3.6vw,3rem)]"
          className="max-w-[680px] gap-4"
        />
      </div>

      <div
        ref={track}
        className="mt-10 flex flex-col gap-4 px-2.5 sm:px-4 lg:flex-row lg:gap-5 lg:px-[max(3.5rem,calc((100vw-1240px)/2+3.5rem))]"
      >
        <div ref={strip} className="flex flex-col gap-4 will-change-transform lg:flex-none lg:flex-row lg:gap-5">
          {PRODUCT_LIST.map((p, i) => (
            <Panel key={p.name} p={p} n={i + 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
