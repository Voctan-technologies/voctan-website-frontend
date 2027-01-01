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
 * there is never a grey moment. On phones and tablets it is a block that scrolls with the zone.
 */
export function PageTone({ zone }: { zone: string }) {
  const tone = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = tone.current;
    const z = byId(zone);
    if (!el || !z) return;
    const mm = gsap.matchMedia();

    // Large screens: the charcoal fills the screen and its edges are drawn on every scroll step.
    mm.add("(min-width: 1024px)", () => {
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
        el.style.clipPath = `inset(${Math.max(0, top)}px 0 ${Math.max(0, height - bottom)}px round ${round})`;
        // on wide screens the ring fits inside the section, and trimming it would only slow the scroll
        clipRing("none");
      };
      // after every pin is measured
      ScrollTrigger.create({ start: 0, end: "max", refreshPriority: -2, onUpdate: draw, onRefresh: draw });
      draw();
      return () => {
        el.style.clipPath = "";
        el.style.visibility = "hidden";
      };
    });

    /* Phones and tablets: one block laid over the zone, with both curves, that the page carries as it scrolls. Drawn
       on every scroll step, a screen-wide layer trails a finger's scroll on a real phone, and the section jittered
       (the author, 1 January 2027). It is measured again only when the page's size changes. */
    mm.add("(max-width: 1023.98px)", () => {
      clipRing("none");
      el.style.position = "absolute";
      el.style.bottom = "auto";
      el.style.visibility = "visible";
      const place = () => {
        const box = z.getBoundingClientRect();
        // where the block's own frame of reference starts on screen: the page, or a positioned parent
        const parent = el.offsetParent && el.offsetParent !== document.body ? el.offsetParent : null;
        const origin = parent ? parent.getBoundingClientRect().top : -window.scrollY;
        el.style.top = `${box.top - origin}px`;
        el.style.height = `${box.height}px`;
        el.style.borderRadius = curveRadii({ top: Infinity, bottom: -Infinity }, el.offsetWidth, window.innerHeight);
      };
      ScrollTrigger.create({ start: 0, end: "max", refreshPriority: -2, onRefresh: place });
      const sizes = new ResizeObserver(place);
      sizes.observe(z);
      sizes.observe(document.body);
      place();
      return () => {
        sizes.disconnect();
        for (const key of ["position", "bottom", "top", "height", "borderRadius"] as const) el.style[key] = "";
        el.style.visibility = "hidden";
      };
    });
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
