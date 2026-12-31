"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { Figure } from "@/components/art/art";
import { GONE, LANDS, onRingMove, type RingMove } from "@/components/motion/ringBus";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES, SOURCE, TARGETS } from "@/lib/languages";

gsap.registerPlugin(useGSAP);

/** A stop on the path. `at` is how far along it sits: 0 is the left end, 1 the right end. */
type Stop = { id: string; at: number };

const SPEAKER: Stop = { id: "speaker", at: 0 };
const LOGO: Stop = { id: "logo", at: 0.28 };

/** The dubs that come out, in the order they take turns. */
const OUTPUTS: (Stop & { code: string })[] = [
  { id: "first", at: 0.55, code: "ta" },
  { id: "second", at: 0.775, code: "bn" },
  { id: "third", at: 1, code: "te" },
];

const nameOf = (code: string) => ALL_LANGUAGES.find((l) => l.code === code)?.name;

/** It counts as on screen when this much of it is. */
const SEEN = 0.25;

/** One voice, in seconds: into the logo, and from the logo to a dub. */
const IN_S = 1.2;
const OUT_S = 1.2;

/**
 * The three voice bars of voctan-mark.png (570 × 443): left, top, width and height. `Mark live` has them too, but it
 * never stops moving, and at this small size its bars come out thinner than the logo's.
 */
const MARK_BARS = [
  [208, 52, 29, 91],
  [270, 7, 27, 192],
  [331, 52, 28, 91],
];

const clamp = gsap.utils.clamp(0, 1);
/** How far `t` is between two moments, from 0 to 1. */
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const soft = gsap.parseEase("sine.inOut");
const late = gsap.parseEase("power2.in");

/** How far the logo turns round the wheel on its way in. */
const TURN_DEG = -75;

/**
 * The curve comes together as the page starts to scroll: both ends reel in and take the people along, one after
 * another, into the logo; the logo winds into the middle of the wheel and grows into its centre. Everything
 * follows from where the wheel is, so it also runs backwards.
 */
function gather(path: HTMLElement, middle: HTMLElement, logo: HTMLElement, m: RingMove) {
  const set = (el: HTMLElement, name: string, value: string) =>
    m.held > 0 ? el.style.setProperty(name, value) : el.style.removeProperty(name);
  const reel = soft(part(m.held, 0, 0.5));
  const wind = soft(part(m.held, 0.36, LANDS));
  const grow = late(part(m.held, 0.4, LANDS));

  // reeled in, the line has no length left, but its rounding still shows as a dot
  path.toggleAttribute("data-reeled", reel === 1);
  set(path, "--start", `${LOGO.at * reel}`);
  set(path, "--end", `${1 + (LOGO.at - 1) * reel}`);
  set(path, "--tail", `${11 * (1 - reel)}deg`);
  set(path, "--names", `${1 - part(m.held, 0, 0.14)}`);
  set(path, "--near", `${1 - wind}`);

  // where the middle of the curve is without any of this
  let [x, y] = [0, 0];
  let el: HTMLElement | null = middle;
  const hero = path.closest("section");
  while (el && el !== hero) {
    x += el.offsetLeft;
    y += el.offsetTop;
    el = el.offsetParent as HTMLElement | null;
  }
  // the hero is held with its foot on the foot of the screen
  y += window.innerHeight - (hero?.offsetHeight ?? 0);
  // Large screens: the curve is one of the wheel's rings, so its middle stays with the wheel, and the logo goes
  // round it on the way in. Phones: the curve is on its own, and the logo goes straight to the wheel.
  const isRound = Math.hypot(m.home.x - x, m.home.y - y) < window.innerHeight * 0.3;
  const dx = isRound ? m.x - m.home.x + (m.home.x - x) * m.moved : (m.x - x) * wind;
  const dy = isRound ? m.y - m.home.y + (m.home.y - y) * m.moved : (m.y - y) * wind;
  set(middle, "translate", `${dx}px ${dy}px`);
  set(path, "--turn", `${isRound ? TURN_DEG * wind : 0}deg`);

  // sized, not scaled, so its sparkle stays as fine as the wheel's
  logo.style.removeProperty("width");
  logo.style.removeProperty("height");
  if (grow > 0) {
    const size = `${logo.offsetWidth + (m.centre - logo.offsetWidth) * grow}px`;
    logo.style.width = size;
    logo.style.height = size;
  }

  // the wheel's own centre is under it by now
  const left = 1 - part(m.held, (LANDS + GONE) / 2, GONE);
  set(middle, "opacity", `${left}`);
  set(middle, "visibility", left > 0 ? "visible" : "hidden");
}

const placeOf = ({ at }: Stop) => ({ "--at": at }) as CSSProperties;

/** A stop's place and size, and the disc in it. The motion is on the disc, so the place never changes. */
const STOP = "voice-stop size-10 sm:size-[3.25rem] lg:size-11 xl:size-[3.9rem]";
const DISC = "card relative block size-full rounded-full";
/** The name stays out of the disc: small letters jump when they are scaled with it. */
const NAME =
  "absolute top-[calc(100%+0.4rem)] left-1/2 -translate-x-1/2 text-xs font-medium whitespace-nowrap transition-colors duration-700 xl:text-caption";
/** The same person at every stop, rounded off by the disc. */
const PERSON = "absolute inset-0 overflow-hidden rounded-full";
const FIGURE = "absolute bottom-0 left-1/2 w-[72%] -translate-x-1/2";

/** A thin ring that leaves a disc when it speaks or hears something. */
const RING = "absolute -inset-px rounded-full border border-violet-400 opacity-0";

/** The disc that has the headline's language stays lit until the next one. */
const LIT = "absolute -inset-px rounded-full border border-violet-400 bg-violet-100/60 transition-opacity duration-700";

type VoicePathProps = {
  /** the language the headline is showing: its place in TARGETS */
  index: number;
  /** how long the headline shows each language */
  stepMs: number;
  className?: string;
};

/**
 * The hero's picture of the headline: one person speaks Hindi, and through
 * Voctan the same person is heard in other languages. It all sits on one curve.
 * On large screens that curve is one of the pale rings around the wheel
 * (`.voice-path` in globals.css). A soft light carries one voice at a time along
 * it. It lands just as the headline turns, and that stop takes the headline's
 * language. It rests while it is off screen, and stands still for visitors who
 * asked for less motion. As soon as the page scrolls it comes together (`gather`).
 */
export function VoicePath({ index, stepMs, className }: VoicePathProps) {
  const root = useRef<HTMLDivElement>(null);
  const middle = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLSpanElement>(null);
  /** when the headline last turned */
  const turnedAt = useRef(0);
  /** the stops are there, the picture is on screen and the tab is open */
  const [isLive, setIsLive] = useState(false);
  const [shown, setShown] = useState({
    index: 0,
    faces: OUTPUTS.map(({ code }) => ({ code, hasTurned: false })),
  });

  // the stop whose turn it is takes the headline's language
  if (isLive && shown.index !== index) {
    const { code } = TARGETS[index];
    const turn = index % OUTPUTS.length;
    setShown({
      index,
      faces: shown.faces.map((face, i) => (i === turn && face.code !== code ? { code, hasTurned: true } : face)),
    });
  }

  useEffect(() => {
    turnedAt.current = performance.now();
  }, [index]);

  // the opening, and when to rest
  useGSAP(
    () => {
      const el = root.current;
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // open it only if nobody has seen it yet: the hero still hides it, or it waits below the screen
      const isHidden = getComputedStyle(el).visibility === "hidden";
      const box = el.getBoundingClientRect();
      let isOpen = !isHidden && box.top + box.height * SEEN < window.innerHeight;
      const opening = gsap.timeline({ paused: true, delay: isHidden ? 0.4 : 0 });
      if (!isOpen) {
        opening
          .from("[data-path-line]", { opacity: 0, duration: 1.2, ease: "power2.out" }, 0)
          .from("[data-path-disc]", { scale: 0.8, autoAlpha: 0, duration: 0.7, ease: "power3.out", stagger: 0.08 }, 0.1)
          .from("[data-path-name]", { autoAlpha: 0, duration: 0.7, ease: "power2.out", stagger: 0.08 }, 0.4);
      }

      let isSeen = false;
      let isHeld = false;
      const update = () => {
        const isOn = isSeen && !isHeld && !document.hidden;
        opening.paused(!isOn);
        setIsLive(isOn && isOpen);
      };
      opening.eventCallback("onComplete", () => {
        isOpen = true;
        update();
      });
      const seen = new IntersectionObserver(
        ([entry]) => {
          isSeen = entry.isIntersecting;
          update();
        },
        { threshold: SEEN },
      );
      seen.observe(el);
      document.addEventListener("visibilitychange", update);

      const unfollow = onRingMove((m) => {
        if (!middle.current || !logo.current) return;
        if (isHeld !== m.held > 0) {
          isHeld = m.held > 0;
          // scrolled before it had opened: no time for that now
          if (isHeld && !isOpen) opening.progress(1);
          update();
        }
        gather(el, middle.current, logo.current, m);
      });
      return () => {
        unfollow();
        seen.disconnect();
        document.removeEventListener("visibilitychange", update);
        setIsLive(false);
      };
    },
    { scope: root },
  );

  // one language: its stop wakes, then the voice for the next one sets off
  useEffect(() => {
    if (!isLive) return;
    const all = gsap.utils.selector(root);
    const outputOf = (i: number) => OUTPUTS[i % OUTPUTS.length];
    const next = outputOf((index + 1) % TARGETS.length);
    const stepS = stepMs / 1000;
    // counted back from the headline's next turn
    const outAt = stepS - OUT_S;
    const inAt = outAt - IN_S;

    const voice = gsap.timeline();
    const wake = (id: string, at: number) => {
      voice
        .to(all(`[data-path-disc="${id}"]`), { scale: 1.07, duration: 0.4, ease: "sine.out" }, at)
        .to(all(`[data-path-disc="${id}"]`), { scale: 1, duration: 0.9, ease: "sine.inOut" }, at + 0.4)
        .fromTo(
          all(`[data-path-ring="${id}"]`),
          { scale: 1, opacity: 0.8 },
          { scale: 1.45, opacity: 0, duration: 1.3, ease: "power2.out", immediateRender: false },
          at,
        );
    };
    // the light is out while it waits under a disc
    const light = all("[data-path-light]");
    const send = (from: Stop, to: Stop, at: number, duration: number, ease: string) => {
      voice
        .fromTo(light, { "--at": from.at }, { "--at": to.at, duration, ease, immediateRender: false }, at)
        .fromTo(light, { opacity: 0 }, { opacity: 1, duration: duration * 0.3, immediateRender: false }, at)
        .to(light, { opacity: 0, duration: duration * 0.25 }, at + duration * 0.75);
    };

    wake(outputOf(index).id, 0);
    wake(SPEAKER.id, inAt - 0.1);
    send(SPEAKER, LOGO, inAt, IN_S, "sine.in");

    // the logo answers as the light reaches it: its small bars dip once, one after another
    voice
      .to(
        all("[data-path-bar]"),
        {
          scaleY: 0.45,
          transformOrigin: "50% 50%",
          duration: 0.32,
          ease: "sine.inOut",
          stagger: 0.1,
          yoyo: true,
          repeat: 1,
        },
        outAt - 0.4,
      )
      .fromTo(
        all('[data-path-ring="logo"]'),
        { scale: 1, opacity: 0.8 },
        { scale: 1.3, opacity: 0, duration: 1.3, ease: "power2.out", immediateRender: false },
        outAt - 0.2,
      );

    send(LOGO, next, outAt, OUT_S, "sine.out");

    // back on screen in the middle of a voice: go on where the headline is
    voice.time(Math.max(0, (performance.now() - turnedAt.current) / 1000) % stepS);

    // everything ends where it rests
    return () => {
      voice.progress(1).kill();
    };
  }, [index, isLive, stepMs]);

  return (
    <div ref={root} aria-hidden className={cn("voice-path", className)}>
      {/* a point: the middle of the curve. Everything is placed around it */}
      <div ref={middle} className="voice-path-middle">
        <span data-path-line className="voice-line" />
        <span data-path-light className="voice-light" />

        <span style={placeOf(SPEAKER)} className={STOP}>
          <span data-path-disc={SPEAKER.id} className={DISC}>
            <span data-path-ring={SPEAKER.id} className={RING} />
            <span className={PERSON}>
              <Figure tone="dark" className={FIGURE} />
            </span>
          </span>
          <span data-path-name className={cn(NAME, "text-ink")}>
            <span className="voice-name">{SOURCE.name}</span>
          </span>
        </span>

        {/* over the people: they come together under it */}
        <span
          ref={logo}
          style={placeOf(LOGO)}
          className="voice-stop z-10 size-[3.25rem] sm:size-16 lg:size-14 xl:size-[4.8rem]"
        >
          <span
            data-path-disc="logo"
            className="charcoal relative grid size-full place-items-center rounded-full text-white"
          >
            <span data-path-ring="logo" className={RING} />
            <span className="mark-live h-[39.5%]">
              <span className="mark-v absolute inset-0" />
              <svg viewBox="0 0 570 443" className="absolute inset-0 size-full">
                {MARK_BARS.map(([x, y, width, height]) => (
                  <rect key={x} data-path-bar {...{ x, y, width, height }} rx={width / 2} fill="currentColor" />
                ))}
              </svg>
            </span>
          </span>
        </span>

        {OUTPUTS.map((stop, i) => {
          const { code, hasTurned } = shown.faces[i];
          const isLit = isLive && i === shown.index % OUTPUTS.length;
          return (
            <span key={stop.id} style={placeOf(stop)} className={STOP}>
              <span data-path-disc={stop.id} className={DISC}>
                <span data-path-ring={stop.id} className={RING} />
                <span className={cn(LIT, isLit ? "opacity-100" : "opacity-0")} />
                <span className={PERSON}>
                  <Figure tone="violet" className={FIGURE} />
                </span>
              </span>
              <span data-path-name className={cn(NAME, isLit ? "text-ink" : "text-muted")}>
                <span className="voice-name">
                  <span key={code} className={cn("block", hasTurned && "word-in")}>
                    {nameOf(code)}
                  </span>
                </span>
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
