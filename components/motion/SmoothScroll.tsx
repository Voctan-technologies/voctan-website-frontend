"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { byId } from "@/lib/dom";

gsap.registerPlugin(ScrollTrigger);

let instance: Lenis | null = null;

/**
 * Scroll to `#id` on this page: smoothly through Lenis when it is running,
 * natively otherwise. Sections leave room for the nav in their own padding,
 * and pinned sections need to land exactly on their top, so no offset unless
 * the element asks for one with `scroll-margin-top` (`scroll-mt-*`).
 */
export function scrollToHash(hash: string, immediate = false) {
  const el = byId(decodeURIComponent(hash.replace(/^#/, "")));
  if (!el) return false;
  const offset = -(parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
  if (instance) instance.scrollTo(el, { offset, immediate, force: true });
  else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  return true;
}

/**
 * Lenis smooth scrolling driven by the GSAP ticker, so ScrollTrigger and
 * Lenis share one clock (the same setup as Bharat Dub). Off for
 * prefers-reduced-motion. Inner scroll areas opt out with `data-lenis-prevent`.
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    instance = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      instance = null;
    };
  }, []);

  // A new page lays out differently: measure every scroll trigger again, then
  // land on the section the link asked for (pins have moved it since the jump).
  useEffect(() => {
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
      if (window.location.hash) scrollToHash(window.location.hash, true);
    }, 140);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
