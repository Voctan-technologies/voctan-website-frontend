"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { byId } from "@/lib/dom";

gsap.registerPlugin(ScrollTrigger);

let instance: Lenis | null = null;
/** Set by the browser's back and forward buttons, so those keep the scroll position Next restores. */
let historyStep = false;

/**
 * Hold the page still while something sits over it (a modal dialog). Lenis
 * stops reading the wheel and `html.lenis-stopped` hides the page's overflow,
 * so only the dialog scrolls.
 */
export function pauseScroll(paused: boolean) {
  if (paused) instance?.stop();
  else instance?.start();
}

/**
 * Scroll to `#id` on this page: smoothly through Lenis when it is running,
 * natively otherwise. Sections leave room for the nav in their own padding,
 * so no offset unless the element asks for one with `scroll-margin-top`
 * (`scroll-mt-*`). A pinned section starts holding still once it is centred
 * on screen, so it lands centred, where its scroll story begins.
 */
export function scrollToHash(hash: string, immediate = false) {
  const found = byId(decodeURIComponent(hash.replace(/^#/, "")));
  if (!found) return false;
  const pinned = found.parentElement?.classList.contains("pin-spacer")
    ? found
    : found.querySelector<HTMLElement>(":scope > .pin-spacer > *");
  // a pinned element may be position: fixed right now, so measure its spacer, which never moves
  const el = pinned && pinned.parentElement === found.parentElement ? (pinned.parentElement as HTMLElement) : found;
  let offset = -(parseFloat(getComputedStyle(found).scrollMarginTop) || 0);
  if (pinned && pinned.offsetHeight < window.innerHeight) offset -= (window.innerHeight - pinned.offsetHeight) / 2;
  if (instance) {
    // measure first: right after a page change Lenis still holds the old page's height and would stop short
    instance.resize();
    instance.scrollTo(el, { offset, immediate, force: true });
  } else el.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
  return true;
}

/** Scroll to `y` pixels from the top: smoothly through Lenis when it is running, at once otherwise (less motion). */
export function scrollToY(y: number) {
  if (!instance) return window.scrollTo({ top: y, behavior: "auto" });
  instance.resize();
  instance.scrollTo(y, { force: true });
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
    // lerp: how much of the remaining distance each frame covers; lower glides longer
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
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

  useEffect(() => {
    const onPop = () => (historyStep = true);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // A link to another page starts at its top. Lenis may still be gliding
  // towards a point on the old page, so reset it too, or it carries on there.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (historyStep) {
      historyStep = false;
      instance?.resize();
      return;
    }
    if (window.location.hash) return;
    if (instance) {
      instance.resize();
      instance.scrollTo(0, { immediate: true, force: true });
    } else window.scrollTo(0, 0);
  }, [pathname]);

  // A new page lays out differently: measure every scroll trigger again, then
  // land on the section the link asked for (pins have moved it since the jump).
  useEffect(() => {
    let isHeld = Boolean(window.location.hash);
    const land = () => {
      if (isHeld) scrollToHash(window.location.hash, true);
    };
    const id = window.setTimeout(() => {
      ScrollTrigger.refresh();
      land();
    }, 140);
    if (!isHeld) return () => window.clearTimeout(id);

    // On a slow device the pinned sections wake up later than that, and each one makes the page longer. So hold the
    // section in place while the page grows, until the visitor does something.
    const grown = new ResizeObserver(() => requestAnimationFrame(land));
    grown.observe(document.body);
    const moves = ["wheel", "touchstart", "pointerdown", "keydown"];
    const release = () => {
      isHeld = false;
      grown.disconnect();
      moves.forEach((m) => window.removeEventListener(m, release));
    };
    moves.forEach((m) => window.addEventListener(m, release, { passive: true }));
    return () => {
      window.clearTimeout(id);
      release();
    };
  }, [pathname]);

  return null;
}
