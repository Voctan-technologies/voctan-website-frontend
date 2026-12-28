"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { liveRing, ringData, setRing, type RingState } from "@/components/motion/ringBus";
import { SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { PRODUCT_LIST, type Product } from "@/lib/products";
import { accessHref, dubHref } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/*
  Three ways to be heard, the way a case study walks through its moves: a
  card holds still on the left with the product's real picture in it and a
  big 01 / 03, and the products scroll past on the right. The card changes
  picture as each product comes into the middle of the screen. Under 1024px
  each product simply carries its own picture.
*/

/** What each product takes in and gives back, one line each. */
const DETAIL: Record<string, Array<[string, string]>> = {
  Studio: [
    ["You bring", "A recorded video: MP4, MOV, WebM or MKV"],
    ["Viewers get", "A dubbed copy in every language you pick"],
  ],
  Streamer: [
    ["You bring", "Your own live stream"],
    ["Viewers get", "Your stream in their language, as it happens"],
  ],
  Live: [
    ["You bring", "Any existing live stream"],
    ["Viewers get", "The stream in their language, with captions"],
  ],
};

/** A line of caption over a picture, in the style of a real player. */
function Caption({ lang, children }: { lang: string; children: ReactNode }) {
  return (
    <p
      lang={lang}
      className="mx-auto w-fit max-w-[88%] rounded-md bg-black/70 px-3 py-1.5 text-center text-[15px] leading-snug text-white"
    >
      {children}
    </p>
  );
}

/** Studio: the lecture itself, playing, with the dub's audio track picked. */
function StudioMedia() {
  return (
    <>
      <video
        src="/demo/lecture.mp4"
        poster="/demo/lecture.jpg"
        muted
        loop
        playsInline
        autoPlay
        preload="metadata"
        className="absolute inset-0 size-full object-cover"
      />
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/75 via-black/10 to-black/40" />
      <div className="absolute inset-x-0 bottom-0 space-y-3 p-5">
        <Caption lang="ta">இன்றைய வகுப்பிற்கு வரவேற்கிறோம்.</Caption>
        <div className="flex items-center gap-3 text-white">
          <span className="font-mono text-[11px] text-white/70">0:04 / 0:42</span>
          <span className="relative h-1 flex-1 rounded-full bg-white/25">
            <span className="absolute inset-y-0 left-0 w-[10%] rounded-full bg-white" />
          </span>
          <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink">
            Audio · <span lang="ta">தமிழ்</span>
          </span>
        </div>
      </div>
    </>
  );
}

/** Streamer: a creator on camera, live, heard in the viewer's language. */
function StreamerMedia() {
  return (
    <>
      <Image
        src="/industries/creators.jpg"
        alt=""
        fill
        sizes="(min-width: 1024px) 45vw, 100vw"
        className="object-cover"
        style={{ objectPosition: "65% 40%" }}
      />
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/75 via-black/5 to-black/40" />
      <div className="absolute inset-x-0 bottom-0 p-5">
        <Caption lang="gu">હાય બધાને, આજનો લૂક ફક્ત પાંચ મિનિટનો છે.</Caption>
      </div>
    </>
  );
}

/** Live: a caster in a stream, with chat translated beside the captions. */
function LiveMedia() {
  return (
    <>
      <Image
        src="/industries/gaming.jpg"
        alt=""
        fill
        sizes="(min-width: 1024px) 45vw, 100vw"
        className="object-cover"
        style={{ objectPosition: "50% 30%" }}
      />
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-black/40" />
      <div className="absolute inset-x-0 bottom-0 space-y-3 p-5">
        <div className="ml-auto w-fit max-w-[70%] space-y-1.5">
          <p className="rounded-xl bg-white/90 px-3 py-1.5 text-[13px] text-ink">
            <span className="font-semibold">rahul_07</span> <span lang="te">చివరి రౌండ్!</span>
          </p>
          <p className="rounded-xl bg-white/90 px-3 py-1.5 text-[13px] text-ink">
            <span className="font-semibold">anu.k</span> <span lang="ml">എന്തൊരു കളി!</span>
          </p>
        </div>
        <Caption lang="te">చివరి రౌండ్. అంతా దీనిపైనే ఉంది.</Caption>
      </div>
    </>
  );
}

function Media({ name }: { name: string }) {
  if (name === "Studio") return <StudioMedia />;
  if (name === "Streamer") return <StreamerMedia />;
  return <LiveMedia />;
}

/** The chip in a picture's top corner: what you are looking at. */
function Badge({ p }: { p: Product }) {
  return p.status.live ? (
    <span className="rounded-full bg-white px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-ink uppercase">
      {p.tag}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e5483f] px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-white uppercase">
      <span aria-hidden className="blink size-1.5 rounded-full bg-white" />
      Live
    </span>
  );
}

function ProductBlock({ p, n }: { p: Product; n: number }) {
  return (
    <article data-product className="flex flex-col justify-center py-10 lg:min-h-[78svh] lg:py-0">
      {/* phones: the picture sits with its product */}
      <div className="relative mb-8 aspect-[4/5] overflow-hidden rounded-[24px] bg-charcoal sm:aspect-[16/11] lg:hidden">
        <Media name={p.name} />
        <div className="absolute inset-x-4 top-4">
          <Badge p={p} />
        </div>
      </div>

      <p className="flex items-center gap-3 font-mono text-xs tracking-[0.16em] text-faint uppercase">
        Product 0{n}
        <span aria-hidden className="h-px w-8 bg-ink/15" />
        <span className={p.status.live ? "text-violet-700" : undefined}>{p.status.label}</span>
      </p>
      <h3 className="h-display mt-5 text-h2 text-ink">{p.title}</h3>
      <p className="mt-2 text-lead text-faint">{p.tag}</p>
      <p className="mt-5 max-w-lg text-lead text-pretty text-muted">{p.text}</p>

      <dl className="mt-8 max-w-lg divide-y divide-ink/10 border-y border-ink/10">
        {DETAIL[p.name].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-4 py-3.5 text-[15px]">
            <dt className="text-faint">{k}</dt>
            <dd className="text-ink">{v}</dd>
          </div>
        ))}
        <div className="grid grid-cols-[7.5rem_1fr] gap-4 py-3.5 text-[15px]">
          <dt className="text-faint">Includes</dt>
          <dd className="text-ink">{p.points.join(" · ")}</dd>
        </div>
      </dl>

      <Link
        href={p.status.live ? dubHref : accessHref}
        className={cn(
          "group mt-8 inline-flex w-fit items-center gap-3 rounded-full py-1.5 pr-1.5 pl-5 text-sm font-medium transition-colors",
          p.status.live ? "btn-charcoal" : "border border-ink/15 text-ink hover:bg-ink/5",
        )}
      >
        {p.status.live ? `Try ${p.name}` : "Tell me when it opens"}
        <span
          className={cn(
            "grid size-8 place-items-center rounded-full transition-transform duration-300 group-hover:rotate-45",
            p.status.live ? "bg-white text-ink" : "bg-ink text-white",
          )}
        >
          <ArrowUpRight aria-hidden className="size-4" />
        </span>
      </Link>
    </article>
  );
}

export function Products() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const current = useRef(0);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const stateOf = (k: number): RingState => {
        const p = PRODUCT_LIST[k];
        return { label: p.name, sub: p.status.label, lit: p.lit };
      };
      const show = (k: number) => {
        current.current = k;
        setActive(k);
        setRing(stateOf(k));
      };
      liveRing(el, () => stateOf(current.current));
      gsap.utils.toArray<HTMLElement>("[data-product]", el).forEach((item, i) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => self.isActive && show(i),
        });
      });
    },
    { scope: root },
  );

  const p = PRODUCT_LIST[active];

  return (
    <section
      ref={root}
      id="products"
      aria-label="Products"
      {...ringData({
        at: "x:.93 y:.14 r:.1 rot:-300 c:1",
        m: "x:.9 y:.1 r:.26 o:.5 c:0",
        label: PRODUCT_LIST[0].name,
        sub: PRODUCT_LIST[0].status.label,
        lit: PRODUCT_LIST[0].lit.join(","),
      })}
      className="relative gutter section-y"
    >
      <div className="mx-auto max-w-page">
        <SectionHead
          layout="stack"
          lines={["Three ways to be heard."]}
          lead="Pick the one that fits how you publish. All three use the same voice and the same ten languages. Studio is in private beta; the other two are on the way."
          className="max-w-[680px] gap-4"
        />

        <div className="mt-10 grid lg:mt-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          {/* the card that holds still, and changes picture with the product in view */}
          <div className="hidden lg:block">
            <div className="sticky top-[max(6.5rem,calc(50svh-min(36svh,320px)))] h-[min(72svh,640px)] overflow-hidden rounded-[30px] bg-charcoal shadow-[0_40px_80px_-40px_rgb(30_30_60/0.55)]">
              {PRODUCT_LIST.map((q, i) => (
                <div
                  key={q.name}
                  aria-hidden={i !== active}
                  className="absolute inset-0 transition-[opacity,scale] duration-700 ease-out"
                  style={{ opacity: i === active ? 1 : 0, scale: i === active ? "1" : "1.04" } as CSSProperties}
                >
                  <Media name={q.name} />
                </div>
              ))}

              <div className="pointer-events-none absolute inset-x-6 top-6 flex items-start justify-between text-white">
                <Badge p={p} />
                <p className="flex items-baseline gap-1.5 [text-shadow:0_1px_12px_rgb(0_0_0/0.35)]">
                  <span className="h-display text-[4.5rem] leading-none tabular-nums">0{active + 1}</span>
                  <span className="font-mono text-sm text-white/70">/ 0{PRODUCT_LIST.length}</span>
                </p>
              </div>

              <div className="pointer-events-none absolute top-28 right-6 flex gap-1.5">
                {PRODUCT_LIST.map((q, i) => (
                  <span
                    key={q.name}
                    className={cn(
                      "h-[3px] rounded-full transition-[width,background-color] duration-500",
                      i === active ? "w-10 bg-white" : "w-5 bg-white/35",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="divide-y divide-ink/10 lg:divide-y-0">
            {PRODUCT_LIST.map((q, i) => (
              <ProductBlock key={q.name} p={q} n={i + 1} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
