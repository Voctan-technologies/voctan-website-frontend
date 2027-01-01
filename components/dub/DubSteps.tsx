"use client";

import { Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { TalkBars } from "@/components/site/LogoMotion";
import type { Job, StageStatus } from "@/lib/api";
import { cn } from "@/lib/cn";
import { isLive } from "@/lib/dub";
import { fmtTime } from "./format";

/**
 * The dub's few steps, each made of the pipeline's stages (lib/dub.ts), in the words a person uses (the author,
 * 30 December: the nine stages were more than anyone needs). Uploading is always done once the dub exists.
 */
const STEPS = [
  { key: "upload", label: "Uploading", stages: [] },
  { key: "process", label: "Processing", stages: ["extract", "separate", "segment"] },
  { key: "transcribe", label: "Transcribing", stages: ["transcribe"] },
  { key: "translate", label: "Translating", stages: ["translate"] },
  { key: "voice", label: "Generating voice", stages: ["voice", "fit"] },
  { key: "finish", label: "Finishing video", stages: ["mix", "render"] },
] as const;
/** Voicing changes again runs only the language stages. */
const RERENDER = new Set(["translate", "voice", "finish"]);

type State = "done" | "running" | "waiting" | "failed" | "stopped";

/**
 * When each step began and ended, as seen on this page. The API sends no times for its stages, so a step's time is
 * known when the page saw it start or end, or from the step before it; it lives as long as the tab.
 */
const seen = new Map<
  string,
  { start: Record<string, number>; end: Record<string, number>; last: Record<string, State> }
>();

function stateOf(stages: readonly string[], stageOf: (key: string) => StageStatus | undefined, live: boolean): State {
  if (!stages.length) return "done";
  const all = stages.map(stageOf);
  if (all.includes("failed")) return "failed";
  if (all.every((s) => s === "done")) return "done";
  if (all.some((s) => s === "running" || s === "done")) return live ? "running" : "stopped";
  return "waiting";
}

/**
 * The progress card's steps: yellow while a step runs, green once it is done, each with how long it took, and the
 * time of the whole dub above them. Read left to right; two columns on phones.
 */
export function DubSteps({ job, stageOf }: { job: Job; stageOf: (key: string) => StageStatus | undefined }) {
  const live = isLive(job.status);
  const [now, setNow] = useState(() => Date.now());
  const steps = STEPS.filter((s) => job.activeTask !== "rerender" || RERENDER.has(s.key)).map((s) => ({
    ...s,
    state: stateOf(s.stages, stageOf, live),
  }));
  const key = steps.map((s) => s.state).join();

  // note when a step is seen to start or end; then tick once a second while the dub runs
  useEffect(() => {
    const at = Date.now();
    const times = seen.get(job.id) ?? { start: {}, end: {}, last: {} };
    seen.set(job.id, times);
    for (const s of steps) {
      const was = times.last[s.key];
      if (s.state === "running" && was === "waiting" && !times.start[s.key]) times.start[s.key] = at;
      if (s.state === "done" && was === "running" && !times.end[s.key]) times.end[s.key] = at;
      times.last[s.key] = s.state;
    }
    // drawn again just after, with what was noted
    const soon = window.setTimeout(() => setNow(Date.now()));
    const tick = live ? window.setInterval(() => setNow(Date.now()), 1000) : 0;
    return () => {
      window.clearTimeout(soon);
      window.clearInterval(tick);
    };
    // `key` stands for the steps' states
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [job.id, key, live]);

  const times = seen.get(job.id);
  // the live events do not carry the start time, so a dub seen starting here is timed from that moment
  const startedAt = job.startedAt ? Date.parse(job.startedAt) : seen.get(job.id)?.start.process;
  const finishedAt = job.finishedAt ? Date.parse(job.finishedAt) : undefined;
  const timed = steps.filter((s) => s.key !== "upload");
  /** A step starts when the one before it ends; the first when the dub started. */
  const startOf = (i: number): number | undefined => times?.start[timed[i].key] ?? (i === 0 ? startedAt : endOf(i - 1));
  const endOf = (i: number): number | undefined =>
    times?.end[timed[i].key] ?? (i === timed.length - 1 && timed[i].state === "done" ? finishedAt : undefined);

  const total = startedAt ? ((live ? now : (finishedAt ?? now)) - startedAt) / 1000 : null;

  return (
    <div className="@container mt-5">
      {total !== null && job.status !== "queued" ? (
        <p className="font-mono text-xs text-muted tabular-nums">
          {live ? "Running for" : "Took"} {fmtTime(total)}
        </p>
      ) : null}
      <ol className="mt-3 grid grid-cols-2 gap-2 @md:grid-cols-3 @4xl:grid-flow-col @4xl:grid-cols-none @4xl:auto-cols-fr">
        {steps.map((s) => {
          const i = timed.findIndex((t) => t.key === s.key);
          const from = i >= 0 ? startOf(i) : undefined;
          const to = i >= 0 ? endOf(i) : undefined;
          const took = s.state === "done" && from && to ? fmtTime((to - from) / 1000) : null;
          const running = s.state === "running" && from ? fmtTime((now - from) / 1000) : null;
          return (
            <li
              key={s.key}
              aria-current={s.state === "running" ? "step" : undefined}
              className={cn(
                "flex flex-col rounded-[1.1rem] p-3 ring-1 transition-colors duration-500 ring-inset",
                s.state === "done" && "bg-emerald-50/70 ring-emerald-200",
                s.state === "running" && "bg-amber-50 ring-amber-300",
                s.state === "failed" && "bg-rose-50 ring-rose-200",
                (s.state === "waiting" || s.state === "stopped") && "bg-white/60 ring-line",
              )}
            >
              {/* this step's share of the bar */}
              <span
                aria-hidden
                className={cn(
                  "block h-1.5 rounded-full",
                  s.state === "done" && "bg-emerald-500",
                  s.state === "running" && "bg-amber-400",
                  s.state === "failed" && "bg-rose-400",
                  (s.state === "waiting" || s.state === "stopped") && "bg-ink/8",
                )}
              />
              <span className="mt-3 flex items-center gap-2">
                <StepMark state={s.state} />
                <span className={cn("text-sm font-medium", s.state === "waiting" ? "text-faint" : "text-ink")}>
                  {s.label}
                </span>
              </span>
              <span
                className={cn(
                  "mt-1.5 pl-7 font-mono text-xs tabular-nums",
                  s.state === "done" && "text-emerald-700",
                  s.state === "running" && "text-amber-800",
                  s.state === "failed" && "text-rose-700",
                  (s.state === "waiting" || s.state === "stopped") && "text-faint",
                )}
              >
                {s.state === "done" ? (took ?? "Done") : null}
                {s.state === "running" ? (running ?? "In progress") : null}
                {s.state === "waiting" ? "Waiting" : null}
                {s.state === "failed" ? "Failed" : null}
                {s.state === "stopped" ? "Stopped" : null}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function StepMark({ state }: { state: State }) {
  if (state === "done")
    return (
      <span className="grid size-5 flex-none place-items-center rounded-full bg-emerald-500 text-white">
        <Check strokeWidth={3} className="size-3" />
      </span>
    );
  if (state === "running")
    return (
      <span className="grid size-5 flex-none place-items-center text-amber-500">
        <TalkBars h={18} />
      </span>
    );
  if (state === "failed")
    return (
      <span className="grid size-5 flex-none place-items-center rounded-full bg-rose-500 text-white">
        <X strokeWidth={3} className="size-3" />
      </span>
    );
  return <span className="mx-[5px] block size-2.5 flex-none rounded-full border-[1.5px] border-faint/70" />;
}
