"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteLink } from "@/components/site/Nav";
import { cn } from "@/lib/cn";
import { byId } from "@/lib/dom";

type Item = { id: string; title: string };

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * "On this page": a sticky list beside the policy on wide screens that marks
 * the section you are reading, and a fold-out list above it on phones.
 */
export function LegalToc({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const line = window.innerHeight * 0.3;
      let current = items[0]?.id;
      for (const item of items) {
        const el = byId(item.id);
        if (el && el.getBoundingClientRect().top <= line) current = item.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  const list = (
    <ol className="space-y-0.5">
      {items.map((item, i) => {
        const on = item.id === active;
        return (
          <li key={item.id}>
            <SiteLink
              href={`#${item.id}`}
              className={cn(
                "flex gap-3 rounded-xl px-3 py-2 text-[0.9rem] leading-snug transition-colors",
                on ? "bg-white text-ink shadow-soft" : "text-muted hover:text-ink",
              )}
            >
              <span
                className={cn("pt-px font-mono text-[11px] tracking-[0.12em]", on ? "text-violet-600" : "text-faint")}
              >
                {pad(i + 1)}
              </span>
              {item.title}
            </SiteLink>
          </li>
        );
      })}
    </ol>
  );

  return (
    <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
      <details className="group rounded-[20px] border border-ink/8 bg-white/70 backdrop-blur-xl lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
          On this page
          <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-2 pb-3">{list}</div>
      </details>

      <div className="hidden lg:block">
        <p className="eyebrow px-3 text-faint">On this page</p>
        <div className="mt-4">{list}</div>
      </div>
    </nav>
  );
}
