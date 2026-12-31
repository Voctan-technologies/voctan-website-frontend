"use client";

import { Clapperboard, Mic, Radio, type LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { ringData } from "@/components/motion/ringBus";
import { SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { PRODUCT_LIST, type Product } from "@/lib/products";
import { Wave } from "@/components/art/art";
import { SoonMark } from "@/components/pricing/SoonMark";
import { Tick } from "@/components/pricing/Tick";
import { LiveScene, StreamerScene, StudioScene } from "@/components/solutions/ProductScenes";

const WAYS: Record<
  string,
  { icon: LucideIcon; face: string; isDark: boolean; rest: string; Scene: ComponentType<{ isOpen: boolean }> }
> = {
  Studio: { icon: Clapperboard, face: "card", isDark: false, rest: "68%", Scene: StudioScene },
  Streamer: { icon: Mic, face: "charcoal", isDark: true, rest: "100%", Scene: StreamerScene },
  Live: { icon: Radio, face: "card-violet", isDark: true, rest: "68%", Scene: LiveScene },
};

function Way({ p, seed, isOpen, onOpen }: { p: Product; seed: number; isOpen: boolean; onOpen: () => void }) {
  const way = WAYS[p.name];
  const panel = `way-${p.name.toLowerCase()}`;
  return (
    <li
      data-open={isOpen}
      style={{ "--rest": way.rest } as CSSProperties}
      className={cn("use-way", way.face, way.isDark ? "text-white" : "text-ink")}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panel}
        aria-label={`${p.title}, ${p.status.label}`}
        onClick={onOpen}
        // a mouse only has to pass over; touch and keyboard press
        onPointerEnter={(e) => e.pointerType === "mouse" && onOpen()}
        className="absolute inset-0 rounded-[inherit] -outline-offset-4"
      />

      {/* closed: a voice bar with its name */}
      <span
        aria-hidden
        className="use-way-name pointer-events-none absolute inset-0 flex items-center gap-5 px-6 lg:flex-col lg:justify-between lg:px-0 lg:py-9"
      >
        <span
          className={cn(
            "grid size-12 flex-none place-items-center rounded-full lg:size-16",
            way.isDark ? "bg-white text-ink" : "charcoal",
          )}
        >
          <way.icon className="size-5 lg:size-6" />
        </span>
        <span className="flex items-center gap-3 lg:flex-col">
          <span className="h-display text-h4 lg:text-title">{p.name}</span>
          {p.status.live ? null : <SoonMark isOnDark />}
        </span>
        <Wave
          bars={9}
          seed={seed}
          className={cn(
            "h-7 w-14 max-lg:ml-auto max-[23rem]:hidden lg:order-first lg:hidden",
            way.isDark ? "text-white/70" : "text-violet-500",
          )}
        />
      </span>

      {/* open: what it is on the left, and a picture of it on the right (on top and below on phones) */}
      <div
        id={panel}
        className="use-way-inside pointer-events-none flex flex-col gap-5 p-3 md:grid md:grid-cols-[1fr_1.45fr] md:gap-0"
      >
        <div className="flex flex-col px-4 pt-4 md:py-7 md:pr-8 md:pl-6 lg:py-9 lg:pl-9">
          <span
            className={cn(
              "eyebrow w-fit rounded-full px-3.5 py-1.5",
              p.status.live
                ? "bg-violet-700 text-white"
                : way.isDark
                  ? "bg-white/12 text-white/80"
                  : "bg-sunken text-muted",
            )}
          >
            {p.status.label}
          </span>
          <h3 className="h-display mt-5 text-h3 md:mt-auto">{p.title}</h3>
          <p className={cn("mt-3 text-pretty", way.isDark ? "text-white/80" : "text-muted")}>{p.text}</p>
          <ul className="mt-7 grid gap-3 text-ui font-medium max-md:hidden">
            {p.points.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <Tick tone={way.isDark ? "white" : "violet"} className="mt-[0.1em]" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div aria-hidden className="use-scene relative min-h-0 flex-1 overflow-hidden">
          <way.Scene isOpen={isOpen} />
        </div>
      </div>
    </li>
  );
}

/**
 * The three voice bars of our logo, one for each product. They arrive as bars; then the first
 * opens, and after that whichever one the visitor points at, taps or tabs to and presses.
 */
export function Products() {
  const root = useRef<HTMLDivElement>(null);
  /** null: all three are still bars */
  const [open, setOpen] = useState<number | null>(0);

  useEffect(() => {
    const el = root.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.6) return;
    setOpen(null);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setOpen((now) => now ?? 0);
        seen.disconnect();
      },
      { rootMargin: "0px 0px -45% 0px" },
    );
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <section
      id="products"
      aria-label="Products"
      // the bars need the whole width: the wheel sinks out of sight here, and rises again under Industries
      {...ringData({ at: "x:.5 y:1.95 r:.86 rot:-275 c:0 o:0", m: "x:.5 y:1.6 r:.5 c:0 o:0" })}
      className="relative gutter section-y"
    >
      <div className="mx-auto max-w-page">
        <SectionHead
          lines={["Three ways", "to be heard."]}
          lead="Recorded videos today, in private beta. Live classes and live streams are coming soon."
        />
        <div ref={root} className="use-ways mt-14 lg:mt-20">
          <ul>
            {PRODUCT_LIST.map((p, i) => (
              <Way key={p.name} p={p} seed={i + 2} isOpen={open === i} onOpen={() => setOpen(i)} />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
