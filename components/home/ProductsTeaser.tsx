"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { ringData, setRing } from "@/components/motion/ringBus";
import { SiteLink } from "@/components/site/Nav";
import { SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { PRODUCT_LIST } from "@/lib/products";

/**
 * The three products, one under the other, on the right. The ring waits on
 * the left and names whichever product is passing it.
 */
export function ProductsTeaser() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-product]").forEach((row, i) => {
        const p = PRODUCT_LIST[i];
        ScrollTrigger.create({
          trigger: row,
          start: "top 62%",
          end: "bottom 62%",
          onToggle: (self) => {
            row.dataset.on = self.isActive ? "1" : "0";
            if (self.isActive) setRing({ label: p.name, sub: p.status.label, lit: p.lit });
          },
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
        at: "x:.24 y:.52 r:.3 rot:-220 c:1",
        m: "x:.1 y:.55 r:.5 o:.22 c:0",
        label: PRODUCT_LIST[0].name,
        sub: PRODUCT_LIST[0].status.label,
        lit: PRODUCT_LIST[0].lit.join(","),
      })}
      className="relative px-5 py-24 sm:px-10 lg:px-14 lg:py-36"
    >
      <div className="mx-auto grid max-w-[1240px] lg:grid-cols-[0.85fr_1.15fr]">
        <div className="lg:col-start-2">
          <SectionHead
            layout="stack"
            lines={["One voice,", "three ways to", "be heard."]}
            lead="Pick the one that fits how you publish. All three use the same voice and the same ten languages."
          />

          <ol className="mt-14 border-t border-ink/10">
            {PRODUCT_LIST.map((p, i) => (
              <li key={p.name} data-product data-reveal className="group/row border-b border-ink/10" data-on="0">
                <SiteLink
                  href="/industries#products"
                  className="group grid grid-cols-[auto_1fr_auto] items-start gap-x-5 py-8 transition-opacity duration-500 lg:opacity-45 lg:group-data-[on=1]/row:opacity-100 lg:hover:opacity-100"
                >
                  <span className="pt-2 font-mono text-xs tracking-[0.2em] text-faint">0{i + 1}</span>
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="h-display text-[clamp(1.9rem,3vw,2.6rem)] text-ink">{p.name}</h3>
                      <span
                        className={cn(
                          "eyebrow rounded-full px-2.5 py-1 whitespace-nowrap",
                          p.status.live ? "bg-violet-700 text-white" : "bg-white text-muted ring-1 ring-ink/10",
                        )}
                      >
                        {p.status.label}
                      </span>
                    </div>
                    <p className="eyebrow mt-3 text-faint">{p.tag}</p>
                    <p className="mt-2 max-w-md leading-relaxed text-pretty text-muted">{p.text}</p>
                  </div>
                  <span className="mt-1 grid size-11 place-items-center rounded-full bg-white text-ink ring-1 ring-ink/10 transition-all duration-300 group-hover:rotate-45 group-hover:bg-charcoal group-hover:text-white">
                    <ArrowUpRight aria-hidden className="size-4.5" />
                  </span>
                </SiteLink>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
