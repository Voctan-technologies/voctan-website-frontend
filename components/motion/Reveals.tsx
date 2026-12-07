"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { onPage } from "@/lib/dom";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Scroll reveals for a whole page. Mount it last, after the content.
 * - `[data-reveal]` rises into place, in batches with a small stagger.
 * - `[data-lines]` headlines: each `[data-line]` slides up from behind a mask.
 * - `[data-count]` numbers count up from zero.
 * Only the page on screen, not the ones Next keeps hidden (see lib/dom).
 */
export function Reveals() {
  useGSAP(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const reveal = onPage("[data-reveal]");
    gsap.set(reveal, { y: 32 });
    ScrollTrigger.batch(reveal, {
      start: "top 90%",
      once: true,
      onEnter: (els) =>
        gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.95, ease: "power3.out", stagger: 0.09, overwrite: true }),
    });

    onPage("[data-lines]").forEach((el) => {
      if (el.closest("[data-intro]")) return; // the hero plays its own intro
      gsap.fromTo(
        el.querySelectorAll("[data-line]"),
        { autoAlpha: 0, yPercent: 110 },
        {
          autoAlpha: 1,
          yPercent: 0,
          duration: 1.1,
          stagger: 0.12,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        },
      );
    });

    onPage("[data-count]").forEach((el) => {
      const to = Number(el.dataset.count);
      const box = { v: 0 };
      gsap.to(box, {
        v: to,
        duration: 1.6,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
        onUpdate: () => {
          el.textContent = String(Math.round(box.v));
        },
      });
    });
  });
  return null;
}
