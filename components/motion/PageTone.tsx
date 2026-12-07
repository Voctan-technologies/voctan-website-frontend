"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { byId } from "@/lib/dom";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The whole page background turning soft charcoal while one zone is on
 * screen, and back to light after it. It sits behind the voice ring, so the
 * ring keeps moving across the change instead of a dark box sliding past.
 */
export function PageTone({ zone }: { zone: string }) {
  const tone = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = tone.current;
    const z = byId(zone);
    if (!el || !z) return;
    gsap.set(el, { autoAlpha: 0 });
    gsap.fromTo(
      el,
      { autoAlpha: 0 },
      {
        autoAlpha: 1,
        ease: "none",
        immediateRender: false,
        scrollTrigger: { trigger: z, start: "top 90%", end: "top 30%", scrub: true, refreshPriority: -1 },
      },
    );
    gsap.fromTo(
      el,
      { autoAlpha: 1 },
      {
        autoAlpha: 0,
        ease: "none",
        immediateRender: false,
        scrollTrigger: { trigger: z, start: "bottom 85%", end: "bottom 35%", scrub: true, refreshPriority: -1 },
      },
    );
  });

  return (
    <div
      ref={tone}
      aria-hidden
      className="charcoal pointer-events-none fixed inset-0"
      style={{ visibility: "hidden" }}
    />
  );
}
