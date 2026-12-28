"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Check } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Block, SectionHead } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { legal } from "@/lib/site";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--violet)";
const MONO = "font-mono text-[11px] tracking-[0.1em]";

/** A padlock whose shackle can stand open (globals.css, .trust-lock). */
function Lock({ closed = true, className }: { closed?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      data-closed={closed}
      className={cn("trust-lock overflow-visible", className)}
    >
      <path className="trust-shackle" d="M7 11V7a5 5 0 0 1 10 0v4" />
      <rect x="4" y="11" width="16" height="10" rx="2.5" fill="currentColor" />
    </svg>
  );
}

/** On, and it stays on: pressing it nudges the knob and says why. */
function LockedSwitch({ label, closed }: { label: string; closed: boolean }) {
  const tipId = useId();
  const knob = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);
  const [tip, setTip] = useState(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const refuse = () => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      knob.current?.animate(
        [{ transform: "none" }, { transform: "translateX(-3px)" }, { transform: "none" }],
        { duration: 220, easing: "ease-out" },
      );
    setTip(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setTip(false), 2400);
  };

  return (
    <span className="relative flex-none self-center">
      <button
        type="button"
        role="switch"
        aria-checked="true"
        aria-disabled="true"
        aria-label={label}
        aria-describedby={tipId}
        onClick={refuse}
        className={cn(
          "peer relative flex h-[30px] w-[52px] cursor-not-allowed items-center justify-end rounded-full bg-(--violet) p-[3px] before:absolute before:-inset-2",
          FOCUS,
        )}
      >
        <span ref={knob} className="grid size-6 place-items-center rounded-full bg-(--cream) text-(--violet)">
          <Lock closed={closed} className="size-3" />
        </span>
      </button>
      <span
        id={tipId}
        role="tooltip"
        className={cn(
          "pointer-events-none absolute right-0 bottom-full z-10 mb-2.5 rounded-lg bg-ink px-3 py-2 text-xs whitespace-nowrap text-(--cream) transition-opacity duration-200",
          "peer-focus-visible:opacity-100 [@media(hover:hover)]:peer-hover:opacity-100",
          tip ? "opacity-100" : "opacity-0",
        )}
      >
        Always on. This isn’t a setting.
      </span>
    </span>
  );
}

function ConsentProof() {
  return (
    <div className="max-w-[480px]">
      <p className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
        <span className="mt-1 grid size-4.5 flex-none place-items-center rounded-[5px] bg-(--violet) text-(--cream)">
          <Check aria-hidden strokeWidth={3.5} className="size-3" />
          <span className="sr-only">Ticked: </span>
        </span>
        The voice in this video is mine, or I have the speaker’s permission, and I agree that Voctan may make a copy of
        it to dub this video.
      </p>
      <p className={cn(MONO, "mt-3 pl-7.5 text-(--accent)")}>Consent recorded - 12 Dec 2026, 10:42</p>
    </div>
  );
}

function LabelProof() {
  return (
    <div className="relative aspect-video w-[360px] max-w-full rounded-2xl">
      <Image
        src="/demo/lecture.jpg"
        alt="A video frame carrying the AI-dubbed label"
        fill
        sizes="360px"
        className="rounded-2xl object-cover"
      />
      <span className="trust-label absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-medium text-(--cream)">
        <svg aria-hidden viewBox="0 0 14 12" className="h-3 w-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M1 5v2M4 3v6M7 1v10M10 3.5v5M13 5v2" />
        </svg>
        AI-dubbed by Voctan
      </span>
    </div>
  );
}

const BTN = "h-9 rounded-full px-4 text-sm font-medium transition-colors";

function VoiceProof() {
  const [state, setState] = useState<"saved" | "confirm" | "deleted">("saved");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state !== "deleted") return;
    const t = window.setTimeout(() => setState("saved"), 4000);
    return () => window.clearTimeout(t);
  }, [state]);

  // the pressed button goes away, so keep the keyboard's place on the card
  const go = (next: typeof state) => {
    setState(next);
    if (next !== "confirm") box.current?.focus({ preventScroll: true });
  };
  const gone = state === "deleted";

  return (
    <div
      ref={box}
      tabIndex={-1}
      role="group"
      aria-label="Saved voice profile"
      className="relative max-w-[480px] rounded-2xl border border-(--line) p-4 outline-none"
    >
      <div inert={gone} className={cn("transition-opacity duration-300", gone && "opacity-0")}>
        <div className="flex flex-wrap items-center gap-3">
          <span
            aria-hidden
            className="grid size-10 flex-none place-items-center rounded-full border border-(--line) bg-(--cream) text-sm font-semibold text-(--violet)"
          >
            SV
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium text-ink">Saved voice</span>
            <span className="block text-sm text-muted">Created 12 Dec 2026</span>
          </span>
          {state === "saved" ? (
            <button
              type="button"
              onClick={() => go("confirm")}
              className={cn(BTN, FOCUS, "border border-(--accent) text-(--violet) hover:bg-(--cream)")}
            >
              Delete voice
            </button>
          ) : null}
        </div>
        {state !== "saved" ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3 border-t border-(--line) pt-4">
            <p className="text-sm text-ink">Delete this voice profile? This can’t be undone.</p>
            <span className="ml-auto flex gap-2">
              <button
                type="button"
                autoFocus
                onClick={() => go("saved")}
                className={cn(BTN, FOCUS, "border border-(--line) text-ink hover:bg-(--cream)")}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => go("deleted")}
                className={cn(BTN, FOCUS, "bg-(--violet) text-(--cream) hover:bg-(--accent)")}
              >
                Delete
              </button>
            </span>
          </div>
        ) : null}
      </div>
      <p
        role="status"
        className={cn(
          "pointer-events-none absolute inset-0 grid place-items-center text-[15px] font-medium text-ink transition-opacity duration-300",
          gone ? "opacity-100 delay-200" : "opacity-0",
        )}
      >
        {gone ? "Voice deleted" : ""}
      </p>
    </div>
  );
}

const RULES: { title: string; text: string; proof: ReactNode }[] = [
  {
    title: "Consent Comes First",
    text: "Voice cloning is initiated only after the speaker has provided explicit consent.",
    proof: <ConsentProof />,
  },
  {
    title: "Transparent AI Labelling",
    text: "AI-generated dubbed content is clearly identified.",
    proof: <LabelProof />,
  },
  {
    title: "Your Data, Your Control",
    text: "Uploaded content and generated dubs follow our stated data-retention policy. Saved voice profiles remain under your control.",
    proof: <VoiceProof />,
  },
];

/**
 * The rules as a settings panel whose switches are locked on. Each row opens to
 * show the rule at work. On desktop the scroll opens them in turn, until the
 * visitor touches the panel; from then on it is theirs.
 */
export function Trust() {
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const taken = useRef(false);
  const id = useId();
  // `seen`: rows that have been open once, whose locks have closed
  const [{ open, seen }, setRows] = useState({ open: 0, seen: [true, false, false] });

  const show = (i: number) =>
    setRows((r) => (r.open === i ? r : { open: i, seen: r.seen.map((s, k) => s || k === i) }));

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ scrollTrigger: { trigger: panel.current, start: "top 85%", once: true } })
          .from(panel.current, { y: 24, autoAlpha: 0, duration: 0.8, ease: "power3.out", clearProps: "all" })
          .from("[data-row]", { y: 12, opacity: 0, duration: 0.6, stagger: 0.06, ease: "power3.out", clearProps: "all" }, 0.15);
      });
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        if (!taken.current) setRows({ open: -1, seen: [false, false, false] });
        const follow = (self: ScrollTrigger) => {
          if (taken.current || self.progress < 0.25) return;
          show(self.progress >= 0.75 ? 2 : self.progress >= 0.5 ? 1 : 0);
        };
        ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: follow,
          onRefresh: follow,
        });
        // back to a small screen: the first row is open again
        return () => {
          if (!taken.current) setRows({ open: 0, seen: [true, false, false] });
        };
      });
    },
    { scope: root },
  );

  const take = () => {
    taken.current = true;
  };

  return (
    <Block
      id="trust"
      label="Trust"
      // the ring steps back: the panel is the only thing to look at here
      ring={{ at: "x:.92 y:.5 r:.2 rot:-450 c:0 o:0", m: "x:.92 y:.5 r:.3 c:0 o:0", label: "", sub: "", lit: "hi" }}
    >
      {/* on desktop the height fits the tallest row, so opening one never moves the page */}
      <div
        ref={root}
        className="trust grid max-w-[1200px] gap-12 lg:min-h-[640px] lg:grid-cols-[5fr_7fr] lg:items-start lg:gap-16"
      >
        <div>
          <SectionHead
            quiet={1}
            layout="stack"
            lines={["Your Voice.", "Your Identity.", "Your Control."]}
            lead="Copying a voice is a serious thing. These rules are part of how Voctan works, not settings you can turn off."
          />
          <Link
            data-reveal
            href={legal.privacy}
            className="group mt-8 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-base font-medium text-ink transition-colors hover:border-ink"
          >
            Read the privacy policy
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div
          ref={panel}
          onClickCapture={take}
          onFocusCapture={take}
          className="min-w-0 rounded-[28px] border border-(--line) bg-(--card) shadow-[0_30px_60px_-36px_rgba(80,47,76,.35)]"
        >
          <p className={cn(MONO, "flex items-center justify-between gap-4 px-5 py-5 text-(--accent) uppercase sm:px-7")}>
            Settings you can’t turn off
            <Lock className="size-3.5 flex-none" />
          </p>

          {RULES.map((rule, i) => {
            const on = open === i;
            const key = `${id}-${i}`;
            return (
              <div key={rule.title} data-row data-open={on} className="trust-row relative border-t border-(--line)">
                <div className="flex gap-4 px-5 sm:px-7">
                  <h3 className="min-w-0 flex-1">
                    <button
                      type="button"
                      aria-expanded={on}
                      aria-controls={`${key}-body`}
                      aria-labelledby={`${key}-title`}
                      aria-describedby={`${key}-text`}
                      onClick={() => (on ? setRows((r) => ({ ...r, open: -1 })) : show(i))}
                      className={cn("flex min-h-[88px] w-full items-center gap-4 rounded-lg py-4 text-left sm:gap-6", FOCUS)}
                    >
                      <span aria-hidden className={cn(MONO, "w-5 flex-none text-(--accent)")}>
                        0{i + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          id={`${key}-title`}
                          className="block text-xl leading-tight font-semibold tracking-[-0.01em] text-ink sm:text-[1.5rem]"
                        >
                          {rule.title}
                        </span>
                        {/* one line while closed on wide screens, all of it once open */}
                        <span
                          id={`${key}-text`}
                          className={cn("mt-1 block text-[15px] leading-snug text-muted", !on && "lg:truncate")}
                        >
                          {rule.text}
                        </span>
                      </span>
                    </button>
                  </h3>
                  <LockedSwitch label={rule.title} closed={seen[i]} />
                </div>
                <div id={`${key}-body`} inert={!on} className="trust-body">
                  <div className="overflow-hidden">
                    <div className="px-5 pt-1 pb-7 sm:pr-7 sm:pl-[72px]">{rule.proof}</div>
                  </div>
                </div>
              </div>
            );
          })}

          <p className={cn(MONO, "border-t border-(--line) px-5 py-4 text-muted sm:px-7")}>Illustrative demo</p>
        </div>
      </div>
    </Block>
  );
}
