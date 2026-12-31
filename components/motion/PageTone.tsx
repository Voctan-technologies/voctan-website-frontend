"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { byId } from "@/lib/dom";
import { curveRadii } from "./curve";
import { clipRing } from "./ringBus";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Soft charcoal behind one zone of the page. It rises from below with a curved edge, fills the screen while the
 * zone does, and leaves upwards with a curve at its bottom. The page around it stays light: nothing fades, so
 * there is never a grey moment. On small screens the voice ring is trimmed to it.
 */
export function PageTone({ zone }: { zone: string }) {
  const tone = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = tone.current;
    const z = byId(zone);
    if (!el || !z) return;
    const draw = () => {
      const { top, bottom } = z.getBoundingClientRect();
      const height = el.offsetHeight;
      const isSeen = top < height && bottom > 0;
      el.style.visibility = isSeen ? "visible" : "hidden";
      if (!isSeen) {
        clipRing("none");
        return;
      }
      const round = curveRadii({ top, bottom }, el.offsetWidth, height);
      const shape = `inset(${Math.max(0, top)}px 0 ${Math.max(0, height - bottom)}px round ${round})`;
      el.style.clipPath = shape;
      // on wide screens the ring fits inside the section, and trimming it would only slow the scroll
      clipRing(el.offsetWidth < 1024 ? shape : "none");
    };
    // after every pin is measured
    ScrollTrigger.create({ start: 0, end: "max", refreshPriority: -2, onUpdate: draw, onRefresh: draw });
    draw();
    return () => clipRing("none");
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
