import type { ReactNode } from "react";
import type { JobStatus, LanguageStatus } from "@/lib/api";
import { cn } from "@/lib/cn";

/*
  How a dub or a language stands, as a small dot and a word: calmer than
  coloured pills. Periwinkle for ready and working (the brand accent), rose
  only for a failure, faint grey for what is waiting or gone.
*/
export type Tone = "waiting" | "working" | "ready" | "partial" | "failed" | "off";

const TONE: Record<Tone, { dot: string; text: string }> = {
  waiting: { dot: "border-[1.5px] border-faint", text: "text-muted" },
  working: { dot: "bg-violet-400", text: "text-violet-700" },
  ready: { dot: "bg-violet-400", text: "text-ink" },
  partial: { dot: "bg-violet-300", text: "text-ink-soft" },
  failed: { dot: "bg-rose-500", text: "text-rose-700" },
  off: { dot: "bg-faint/45", text: "text-faint" },
};

export const JOB_TONE: Record<JobStatus, Tone> = {
  queued: "waiting",
  running: "working",
  done: "ready",
  partial: "partial",
  failed: "failed",
  cancelled: "off",
  expired: "off",
};

export const LANGUAGE_TONE: Record<LanguageStatus, Tone> = {
  queued: "waiting",
  running: "working",
  done: "ready",
  failed: "failed",
  cancelled: "off",
};

export function Status({ tone, children, className }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-caption font-medium whitespace-nowrap",
        TONE[tone].text,
        className,
      )}
    >
      <span aria-hidden className="relative flex size-2">
        {tone === "working" ? (
          <span className="absolute inset-0 animate-ping rounded-full bg-violet-400 opacity-50" />
        ) : null}
        <span className={cn("relative size-2 rounded-full", TONE[tone].dot)} />
      </span>
      {children}
    </span>
  );
}
