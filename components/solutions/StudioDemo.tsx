"use client";

import {
  ArrowLeft,
  BookA,
  Check,
  Clapperboard,
  Download,
  Library,
  Lock,
  Mic,
  MousePointer2,
  Plus,
  Upload,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Figure } from "@/components/art/art";
import { ringData } from "@/components/motion/ringBus";
import { Wordmark } from "@/components/site/Logo";
import { Title } from "@/components/ui/Section";
import { canShow } from "@/lib/clips";
import { cn } from "@/lib/cn";
import { creditsFor, JOB_STAGES, LANGUAGE_STAGES } from "@/lib/dub";
import { SOURCE, TARGETS } from "@/lib/languages";

/*
  Voctan Studio, shown working: the real flow of /dub, step for step, in a
  browser window over a quiet still of the lecture. Pick the video, pick
  languages, tick the voice permission, start dubbing; it uploads, the dub page
  follows the real nine stages while each language goes Waiting, Dubbing,
  Ready; then the player switches between languages. Labels, stages and the
  credit sum come from the app itself (lib/dub). Plays only on screen; with
  reduced motion it holds still on the finished dub. By Jiya, from the home
  page of pull request 2.
*/

/**
 * The lecture in the window and behind it. Not cleared: we don't know yet whether we may use it. It shows under
 * `npm run dev` only, a real build shows a drawing. Once it is cleared, move it out of `dev-preview` and set `isCleared`.
 */
const LECTURE = {
  isCleared: false,
  video: "/dev-preview/studio/lecture.mp4",
  poster: "/dev-preview/studio/lecture.jpg",
};
const CLIP = canShow(LECTURE) ? LECTURE : null;

const SECONDS = 42; // the placeholder lecture, as the demo presents it
const BALANCE = 1200;
const PICK = ["ta", "bn", "te"]; // what the cursor picks
const PICKED = PICK.map((c) => TARGETS.find((l) => l.code === c)!);
const SHOWN = TARGETS.slice(0, 6); // the language cards the form shows
const COST = creditsFor(SECONDS, PICK.length);
const STAGES = [...JOB_STAGES, ...LANGUAGE_STAGES]; // the nine the dub page lists
const num = (n: number) => n.toLocaleString("en-IN");

const STEPS = [
  { title: "Add your video", text: "One recording is all you need." },
  { title: "Pick languages and a voice", text: "Your own voice, once you allow it." },
  { title: "Watch it dub, then download", text: "Every language comes back as a video." },
];

type Screen = "form" | "upload" | "job";
type Lang = "waiting" | "dubbing" | "ready";
type State = {
  screen: Screen;
  file: boolean;
  picked: string[];
  consent: boolean;
  upload: number;
  progress: number;
  langs: Record<string, Lang>;
  playing: string;
};

const START: State = {
  screen: "form",
  file: false,
  picked: [],
  consent: false,
  upload: 0,
  progress: 0,
  langs: { ta: "waiting", bn: "waiting", te: "waiting" },
  playing: "hi",
};

const FILLED: State = { ...START, file: true, picked: PICK, consent: true };

/** Where the window goes when a step is clicked. */
const ENTER: State[] = [START, { ...START, file: true }, { ...FILLED, screen: "upload" }];

/** The finished dub, shown as is when motion is reduced. */
const FINAL: State = {
  screen: "job",
  file: true,
  picked: PICK,
  consent: true,
  upload: 100,
  progress: 100,
  langs: { ta: "ready", bn: "ready", te: "ready" },
  playing: "ta",
};

const LANG_TEXT: Record<Lang, string> = { waiting: "Waiting", dubbing: "Dubbing", ready: "Ready" };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const REDUCE = "(prefers-reduced-motion: reduce)";
const onReduce = (fn: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
};

/** Stands in for the lecture where we may not show it. */
function Drawing({ className }: { className: string }) {
  return (
    <span className="charcoal absolute inset-0">
      <Figure className={cn("absolute bottom-0 left-1/2 -translate-x-1/2", className)} />
    </span>
  );
}

type Cursor = { x: number; y: number; down: boolean; on: boolean };

export function StudioDemo() {
  const root = useRef<HTMLElement>(null);
  const win = useRef<HTMLDivElement>(null);
  const [s, setS] = useState<State>(START);
  const [cursor, setCursor] = useState<Cursor>({ x: 70, y: 80, down: false, on: false });
  /** The step that was clicked last. `run` counts the clicks, so the same step can be clicked twice. */
  const [from, setFrom] = useState({ step: 0, run: 0 });
  const still = useSyncExternalStore(
    onReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );

  useEffect(() => {
    if (still) return;
    const el = root.current;
    const box = win.current;
    if (!el || !box) return;
    let alive = true;
    let visible = false;
    // a cancelled run (unmount, or Strict Mode's second pass) stops at its next pause
    const Stop = Symbol("stop");
    const wait = async (ms: number) => {
      await sleep(ms);
      if (!alive) throw Stop;
    };
    const set = (patch: Partial<State> | ((p: State) => Partial<State>)) =>
      setS((p) => ({ ...p, ...(typeof patch === "function" ? patch(p) : patch) }));

    // move the cursor onto an element of the window, by its data-at name
    const to = async (name: string, ms = 720) => {
      const t = box.querySelector<HTMLElement>(`[data-at="${name}"]`);
      if (!t) return;
      const b = box.getBoundingClientRect();
      const r = t.getBoundingClientRect();
      setCursor((c) => ({
        ...c,
        on: true,
        x: ((r.left + Math.min(r.width * 0.5, 40) - b.left) / b.width) * 100,
        y: ((r.top + r.height * 0.6 - b.top) / b.height) * 100,
      }));
      await wait(ms);
    };
    const click = async () => {
      setCursor((c) => ({ ...c, down: true }));
      await wait(150);
      setCursor((c) => ({ ...c, down: false }));
      await wait(130);
    };
    // hold while off screen or in a background tab
    const gate = async () => {
      while (alive && (!visible || document.hidden)) await wait(300);
    };
    const tween = async (key: "upload" | "progress", ms: number, each?: (v: number) => void) => {
      const t0 = performance.now();
      while (alive) {
        const v = Math.min(100, ((performance.now() - t0) / ms) * 100);
        set({ [key]: Math.round(v) } as Partial<State>);
        each?.(v);
        if (v >= 100) break;
        await wait(60);
      }
    };

    const run = async () => {
      // the first round starts at the step that was clicked, the next ones at the beginning
      for (let at = from.step; alive; at = 0) {
        await gate();
        setS(ENTER[at]);
        await wait(at ? 350 : 700);

        // 1. the video
        if (at < 1) {
          await to("drop");
          await click();
          set({ file: true });
          await wait(700);
        }

        // 2. languages, then the voice permission
        if (at < 2) {
          await gate();
          for (const code of PICK) {
            await to(`lang-${code}`, 560);
            await click();
            set((p) => ({ picked: [...p.picked, code] }));
          }
          await to("consent");
          await click();
          set({ consent: true });
          await wait(350);
          await to("start");
          await click();
        }

        // it uploads, then the dub's own page takes over
        await gate();
        set({ screen: "upload" });
        await tween("upload", 1300);
        await wait(250);
        set({ screen: "job" });
        await wait(500);

        // 3. the nine stages; the languages go waiting, dubbing, ready in turn
        await gate();
        await tween("progress", 5200, (p) =>
          set({
            langs: {
              ta: p >= 92 ? "ready" : p >= 50 ? "dubbing" : "waiting",
              bn: p >= 96 ? "ready" : p >= 55 ? "dubbing" : "waiting",
              te: p >= 100 ? "ready" : p >= 60 ? "dubbing" : "waiting",
            },
          }),
        );
        await wait(500);
        await to("play-ta");
        await click();
        set({ playing: "ta" });
        await wait(2000);
        await to("play-bn");
        await click();
        set({ playing: "bn" });
        await wait(2400);
        setCursor((c) => ({ ...c, on: false }));
        await wait(900);
      }
    };

    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    run().catch((e) => {
      if (e !== Stop) throw e;
    });
    return () => {
      alive = false;
      io.disconnect();
    };
  }, [still, from]);

  const v = !still ? s : !from.run || from.step === 2 ? FINAL : from.step ? FILLED : START;
  const step = v.screen !== "form" ? 2 : v.file ? 1 : 0;
  const done = v.progress >= 100;
  /** how far the line beside the steps has come: half of it leads to the second step, half to the third */
  const way = step === 2 ? 1 : step === 1 ? 0.5 + (v.picked.length + (v.consent ? 1 : 0)) * 0.11 : 0.12;
  const line = v.playing === "hi" ? SOURCE : TARGETS.find((l) => l.code === v.playing)!;
  const credits = v.picked.length ? creditsFor(SECONDS, v.picked.length) : 0;
  const balance = v.screen === "form" ? BALANCE : BALANCE - COST;
  const blocker = !v.file
    ? "Add a video to start."
    : !v.picked.length
      ? "Pick at least one language."
      : !v.consent
        ? "Tick the voice permission."
        : "Ready to start.";

  return (
    <section
      ref={root}
      id="playbook"
      aria-label="Voctan Studio"
      // no ring here, so the product has the stage
      {...ringData({
        at: "x:.92 y:.08 r:.16 rot:-220 c:0 o:0",
        m: "x:.92 y:.08 r:.2 o:0 c:0",
        label: "",
        sub: "",
        lit: "hi",
      })}
      className="relative gutter section-y"
    >
      <div className="mx-auto grid max-w-page gap-10 lg:grid-cols-[0.75fr_1.65fr] lg:items-center lg:gap-12">
        <div>
          <p className="flex items-center gap-3 text-ui font-medium text-ink">
            Voctan Studio
            <span className="rounded-full bg-violet-100 px-3 py-1 text-caption text-violet-800">Private beta</span>
          </p>
          <Title quiet={1} lines={["One upload.", "Every language."]} className="mt-5 text-h2 text-ink" />

          {/* the steps stand on a curve, like the voices around the wheel on the home page, and the curve fills as the
              dub in the window moves on */}
          <ol className="demo-steps relative mt-8 grid auto-rows-fr lg:mt-12">
            {["stroke-violet-200", "stroke-violet-600"].map((stroke, i) => (
              <svg
                key={stroke}
                aria-hidden
                viewBox="0 0 10 100"
                preserveAspectRatio="none"
                fill="none"
                className="demo-line"
                // the purple one is uncovered from the top
                style={i ? { clipPath: `inset(0 -2rem ${(1 - way) * 100}% -2rem)` } : undefined}
              >
                <path d="M0 0Q20 50 0 100" className={stroke} />
              </svg>
            ))}
            {STEPS.map((st, i) => {
              const isOn = i === step && !(i === 2 && done);
              const isDone = i < step || (i === 2 && done);
              return (
                <li key={st.title} className="demo-step">
                  <button
                    type="button"
                    aria-current={i === step ? "step" : undefined}
                    onClick={() => setFrom((f) => ({ step: i, run: f.run + 1 }))}
                    className="group flex w-full items-center gap-5 rounded-full py-3 text-left lg:py-4"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "relative grid size-12 flex-none place-items-center rounded-full text-ui font-semibold transition-colors duration-500",
                        isOn ? "charcoal" : isDone ? "bg-violet-600 text-white" : "card text-muted",
                      )}
                    >
                      {isDone ? <Check className="size-5" strokeWidth={2.5} /> : i + 1}
                      {/* around the last one: how far the dub is */}
                      {i === 2 && isOn ? (
                        <svg viewBox="0 0 60 60" fill="none" className="absolute -inset-1.5 -rotate-90">
                          <circle cx="30" cy="30" r="28.5" strokeWidth="3" className="stroke-violet-200" />
                          <circle
                            cx="30"
                            cy="30"
                            r="28.5"
                            strokeWidth="3"
                            pathLength={100}
                            strokeDasharray="100 100"
                            strokeDashoffset={100 - v.upload * 0.15 - v.progress * 0.85}
                            className="stroke-violet-600"
                          />
                        </svg>
                      ) : null}
                    </span>
                    <span>
                      <span
                        className={cn(
                          "block text-title font-semibold tracking-[-0.01em] transition-colors duration-500 group-hover:text-ink",
                          i === step ? "text-ink" : "text-muted",
                        )}
                      >
                        {st.title}
                      </span>
                      <span className="mt-0.5 block text-ui text-muted">{st.text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {/* the window, over a quiet still of the lecture */}
        <div className="relative overflow-hidden rounded-[28px] bg-space p-3 sm:p-7 lg:p-8">
          {CLIP ? (
            <Image
              src={CLIP.poster}
              alt=""
              fill
              sizes="(min-width: 1024px) 780px, 100vw"
              className="demo-backdrop object-cover"
            />
          ) : null}
          <span aria-hidden className="demo-grain absolute inset-0" />

          <div
            ref={win}
            aria-hidden
            className="relative overflow-hidden rounded-[14px] bg-page shadow-[0_0_0_1px_rgb(31_30_38/0.1),0_30px_60px_-30px_rgb(31_30_38/0.55)]"
          >
            {/* browser chrome */}
            <div className="flex h-9 items-center gap-3 border-b border-ink/[0.07] bg-white/90 px-3.5">
              <span className="flex gap-1.5">
                <i className="size-2.5 rounded-full bg-[#ff5f57]" />
                <i className="size-2.5 rounded-full bg-[#febc2e]" />
                <i className="size-2.5 rounded-full bg-[#28c840]" />
              </span>
              <span className="mx-auto inline-flex items-center gap-1.5 rounded-md bg-sunken px-3 py-1 text-[11px] text-muted">
                <Lock className="size-3" /> voctan.com/dub{v.screen === "job" ? "/jobs" : ""}
              </span>
              <span className="w-10" />
            </div>

            <div className="grid h-[460px] grid-cols-[136px_1fr] max-sm:grid-cols-1">
              {/* the workspace sidebar, as in the app, without the sparkle: the words are too small for it */}
              <div className="demo-side flex flex-col px-3 pt-4 pb-3 max-sm:hidden">
                <Wordmark className="ml-1.5 h-3 w-auto text-white" />
                <span className="mt-5 flex h-8 items-center gap-1.5 rounded-full bg-white pr-3 pl-1 text-[11.5px] font-medium text-ink">
                  <span className="grid size-6 place-items-center rounded-full bg-charcoal text-white">
                    <Plus className="size-3" />
                  </span>
                  New dub
                </span>
                <ul className="mt-5 space-y-0.5 text-[11.5px] text-white/60">
                  {[
                    { l: "New dub", i: Clapperboard, on: v.screen !== "job" },
                    { l: "My dubs", i: Library, on: v.screen === "job" },
                    { l: "Voices", i: Mic, soon: true },
                    { l: "Glossary", i: BookA, soon: true },
                  ].map((t) => (
                    <li
                      key={t.l}
                      className={cn("flex h-8 items-center gap-2 rounded-lg px-2", t.on && "bg-white/10 text-white")}
                    >
                      <t.i className="size-3.5" />
                      {t.l}
                      {t.soon ? (
                        <span className="ml-auto rounded bg-white/10 px-1 text-[8px] text-white/45 uppercase">
                          Soon
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto px-1.5">
                  <p className="flex items-baseline justify-between text-[10.5px] text-white/55">
                    Credits <span className="font-mono text-[12px] text-white">{num(balance)}</span>
                  </p>
                  <p className="mt-0.5 text-[9px] leading-snug text-white/35">
                    1 credit is 1 second of video in one language.
                  </p>
                </div>
              </div>

              {/* the page */}
              <div className="relative min-w-0 overflow-hidden px-5 pt-5">
                {v.screen === "form" ? (
                  <div key="form" className="demo-in grid grid-cols-[1fr_128px] gap-4 max-sm:grid-cols-1">
                    <div className="min-w-0">
                      <p className="h-display text-[18px] leading-none text-ink">Dub your video.</p>

                      {v.file ? (
                        <div className="mt-3.5 flex items-center gap-2.5 rounded-xl border border-ink/[0.08] bg-white p-2">
                          <span className="relative size-9 flex-none overflow-hidden rounded-lg">
                            {CLIP ? (
                              <Image src={CLIP.poster} alt="" fill sizes="36px" className="object-cover" />
                            ) : (
                              <Drawing className="w-7" />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-[11.5px] font-medium text-ink">lecture.mp4</span>
                            <span className="block font-mono text-[9.5px] text-faint">0:{SECONDS} · हिन्दी</span>
                          </span>
                          <Check className="ml-auto size-3.5 text-ink" strokeWidth={3} />
                        </div>
                      ) : (
                        <div
                          data-at="drop"
                          className="mt-3.5 flex h-[50px] items-center justify-center gap-2 rounded-xl border border-dashed border-ink/20 bg-white/60 text-[11.5px] font-medium text-ink"
                        >
                          <Upload className="size-3.5" /> Drop a video here, or choose a file
                        </div>
                      )}

                      <p className="mt-4 text-[10px] font-medium tracking-[0.12em] text-faint uppercase">Languages</p>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {SHOWN.map((l) => {
                          const on = v.picked.includes(l.code);
                          return (
                            <span
                              key={l.code}
                              data-at={`lang-${l.code}`}
                              className={cn(
                                "rounded-lg px-2 py-1.5 leading-tight transition-colors duration-300",
                                on ? "bg-ink text-white" : "bg-white text-ink ring-1 ring-ink/10",
                              )}
                            >
                              <span lang={l.code} className="block text-[11.5px] font-semibold">
                                {l.native}
                              </span>
                              <span className={cn("block text-[9px]", on ? "text-white/60" : "text-faint")}>
                                {l.name}
                              </span>
                            </span>
                          );
                        })}
                      </div>

                      <p className="mt-4 text-[10px] font-medium tracking-[0.12em] text-faint uppercase">Voice</p>
                      <div className="mt-1.5 space-y-1.5">
                        <div className="rounded-xl border border-ink/40 bg-white p-2">
                          <p className="flex items-center gap-2 text-[11.5px] font-medium text-ink">
                            <span className="grid size-3.5 place-items-center rounded-full border border-ink bg-ink">
                              <i className="size-1.5 rounded-full bg-white" />
                            </span>
                            Voice from this video
                          </p>
                          <p
                            data-at="consent"
                            className="mt-1.5 flex items-start gap-1.5 text-[9.5px] leading-snug text-muted"
                          >
                            <span
                              className={cn(
                                "mt-px grid size-3 flex-none place-items-center rounded-[3px] border transition-colors",
                                v.consent ? "border-ink bg-ink text-white" : "border-ink/30 bg-white",
                              )}
                            >
                              {v.consent ? <Check className="size-2.5" strokeWidth={3.5} /> : null}
                            </span>
                            The voices in this video are mine, or I have the permission of everyone who speaks in it.
                          </p>
                        </div>
                        <p className="flex items-center gap-2 rounded-xl border border-ink/[0.08] bg-white px-2 py-1.5 text-[11px] text-ink-soft">
                          <span className="size-3.5 rounded-full border border-ink/25" />
                          Studio voice
                        </p>
                      </div>
                    </div>

                    {/* the summary, as the app keeps it beside the form */}
                    <aside className="self-start rounded-xl border border-ink/[0.08] bg-white p-3 max-sm:hidden">
                      <p className="h-display text-[13px] text-ink">Your dub</p>
                      <dl className="mt-2 space-y-1.5 text-[9.5px]">
                        <div>
                          <dt className="text-faint">Video</dt>
                          <dd className="truncate text-ink">{v.file ? "lecture.mp4" : "Not added"}</dd>
                        </div>
                        <div>
                          <dt className="text-faint">Languages</dt>
                          <dd className="text-ink">
                            {v.picked.length
                              ? PICKED.slice(0, v.picked.length)
                                  .map((l) => l.name)
                                  .join(", ")
                              : "None picked"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-faint">Voice</dt>
                          <dd className="text-ink">Voice from this video</dd>
                        </div>
                      </dl>
                      <p className="mt-3 flex items-baseline justify-between rounded-lg bg-sunken px-2 py-1.5 text-[9.5px] text-muted">
                        Credits <span className="font-mono text-[14px] text-ink">{num(credits)}</span>
                      </p>
                      <span
                        data-at="start"
                        className={cn(
                          "mt-2 flex h-8 items-center justify-center rounded-full text-[11px] font-medium transition-colors",
                          v.consent ? "bg-ink text-white" : "bg-ink/10 text-ink/30",
                        )}
                      >
                        Start dubbing
                      </span>
                      <p className="mt-1.5 text-center text-[9px] text-faint">{blocker}</p>
                    </aside>
                  </div>
                ) : v.screen === "upload" ? (
                  <div key="upload" className="demo-in grid h-full place-items-center pb-10">
                    <div className="w-[260px] rounded-2xl border border-ink/[0.08] bg-white p-4">
                      <span className="grid size-8 place-items-center rounded-lg bg-violet-50 text-violet-700">
                        <Upload className="size-4" />
                      </span>
                      <p className="h-display mt-3 text-[15px] text-ink">Uploading</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">lecture.mp4</p>
                      <span className="mt-3 block h-1 overflow-hidden rounded-full bg-sunken">
                        <span className="block h-full rounded-full bg-violet-400" style={{ width: `${v.upload}%` }} />
                      </span>
                      <p className="mt-1.5 flex justify-between font-mono text-[9.5px] text-faint">
                        <span>{((v.upload / 100) * 6.2).toFixed(1)} of 6.2 MB</span>
                        <span>{v.upload}%</span>
                      </p>
                      <p className="mt-3 text-[10.5px] text-muted">× Cancel upload</p>
                    </div>
                  </div>
                ) : (
                  <div key="job" className="demo-in">
                    <p className="flex items-center gap-1 text-[10px] text-faint">
                      <ArrowLeft className="size-3" /> All dubs
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <p className="h-display text-[18px] leading-none text-ink">{done ? "Ready" : "Dubbing"}</p>
                      {!done ? <span className="size-2 animate-pulse rounded-full bg-violet-400" /> : null}
                    </div>
                    <p className="mt-1 font-mono text-[9.5px] text-faint">
                      0:{SECONDS} long, into {PICK.length} languages, {num(COST)} credits
                    </p>

                    {/* the player, with the languages to switch between in its corner */}
                    <div className="relative mt-2.5 h-[178px] overflow-hidden rounded-xl bg-ink">
                      {!CLIP ? (
                        <Drawing className="w-44" />
                      ) : still ? (
                        <Image src={CLIP.poster} alt="" fill sizes="560px" className="object-cover opacity-85" />
                      ) : (
                        <video
                          src={CLIP.video}
                          poster={CLIP.poster}
                          autoPlay
                          muted
                          loop
                          playsInline
                          preload="metadata"
                          className="absolute inset-0 size-full object-cover opacity-85"
                        />
                      )}
                      <span className="absolute inset-0 bg-[linear-gradient(to_top,rgb(31_30_38/0.75),transparent_50%)]" />
                      <span className="absolute top-2 left-2 flex gap-1">
                        <span
                          className={cn(
                            "rounded-full px-2 py-0.5 text-[10px] font-medium",
                            v.playing === "hi" ? "bg-white text-ink" : "bg-black/40 text-white/80",
                          )}
                        >
                          Original
                        </span>
                        {PICKED.map((l) => (
                          <span
                            key={l.code}
                            data-at={`play-${l.code}`}
                            lang={l.code}
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-medium transition-[background-color,color,opacity]",
                              v.playing === l.code ? "bg-white text-ink" : "bg-black/40 text-white/80",
                              v.langs[l.code] !== "ready" && "opacity-40",
                            )}
                          >
                            {l.native}
                          </span>
                        ))}
                      </span>
                      <p
                        key={v.playing}
                        lang={line.code}
                        className="demo-in absolute inset-x-4 bottom-2.5 text-center text-[11.5px] leading-snug text-white"
                      >
                        {line.line}
                      </p>
                    </div>

                    {done ? (
                      <div className="demo-in mt-2.5">
                        <div className="flex items-center gap-2 rounded-xl border border-ink/[0.08] bg-white p-2">
                          <span className="min-w-0 flex-1">
                            <span lang={line.code} className="block text-[11px] font-semibold text-ink">
                              {line.native}{" "}
                              {line.code !== "hi" ? <span className="font-normal text-faint">{line.name}</span> : null}
                            </span>
                            <span className="block text-[9.5px] text-faint">
                              {line.code === "hi" ? "Original video" : "Dubbed video"}
                            </span>
                          </span>
                          <span className="inline-flex h-7 items-center gap-1 rounded-full bg-ink px-2.5 text-[10px] font-medium text-white">
                            <Download className="size-3" /> Download video
                          </span>
                        </div>
                        <p className="mt-1.5 text-[9px] text-faint">
                          Files are kept for up to 30 days, depending on your plan, then deleted.
                        </p>
                      </div>
                    ) : null}

                    {/* languages, each with its status */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {PICKED.map((l) => {
                        const st = v.langs[l.code];
                        return (
                          <span
                            key={l.code}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-2 py-1 text-[10.5px] ring-1 ring-ink/[0.08]"
                          >
                            <span lang={l.code} className="font-semibold text-ink">
                              {l.native}
                            </span>
                            <span className="text-faint">{l.name}</span>
                            <span
                              className={cn(
                                "ml-1 inline-flex items-center gap-1 font-medium",
                                st === "ready" ? "text-ink" : st === "dubbing" ? "text-violet-700" : "text-faint",
                              )}
                            >
                              <i
                                className={cn(
                                  "size-1.5 rounded-full",
                                  st === "ready"
                                    ? "bg-ink"
                                    : st === "dubbing"
                                      ? "animate-pulse bg-violet-400"
                                      : "bg-ink/20",
                                )}
                              />
                              {LANG_TEXT[st]}
                            </span>
                          </span>
                        );
                      })}
                    </div>

                    {/* the real nine stages */}
                    {!done ? (
                      <div className="mt-2.5 rounded-xl border border-ink/[0.08] bg-white p-2.5">
                        <p className="flex items-baseline justify-between">
                          <span className="h-display text-[12px] text-ink">Progress</span>
                          <span className="font-mono text-[10px] text-ink">{v.progress}%</span>
                        </p>
                        <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-sunken">
                          <span
                            className="block h-full rounded-full bg-violet-400"
                            style={{ width: `${v.progress}%` }}
                          />
                        </span>
                        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[9.5px]">
                          {STAGES.map((st, i) => {
                            const on = v.progress >= ((i + 1) / STAGES.length) * 100;
                            const now = !on && v.progress >= (i / STAGES.length) * 100;
                            return (
                              <li
                                key={st.key}
                                className={cn(
                                  "flex items-center gap-1.5",
                                  on ? "text-ink" : now ? "text-violet-700" : "text-faint",
                                )}
                              >
                                <span
                                  className={cn(
                                    "grid size-3 place-items-center rounded-full",
                                    on
                                      ? "bg-violet-400 text-white"
                                      : now
                                        ? "animate-pulse ring-1 ring-violet-400"
                                        : "ring-1 ring-ink/15",
                                  )}
                                >
                                  {on ? <Check className="size-2" strokeWidth={4} /> : null}
                                </span>
                                {st.label}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>
            </div>

            {/* the cursor */}
            {!still ? (
              <MousePointer2
                className="demo-cursor absolute size-5 fill-ink text-white"
                style={
                  {
                    left: `${cursor.x}%`,
                    top: `${cursor.y}%`,
                    opacity: cursor.on ? 1 : 0,
                    scale: cursor.down ? "0.86" : "1",
                  } as CSSProperties
                }
              />
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
