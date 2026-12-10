"use client";

import { ArrowLeft, Captions, Check, Download, LoaderCircle, Minus, Play, X } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  DUB_LANGUAGES,
  isPreview,
  STAGES,
  type JobStatus,
  type LanguageStatus,
  type StageKey,
  type StageStatus,
} from "@/lib/dub";
import { fmtTime } from "./format";

export type JobState = {
  jobId: string;
  fileName: string;
  url: string;
  durationS: number;
  langs: string[];
  status: JobStatus;
  progress: number;
  stages: Partial<Record<StageKey, StageStatus>>;
  languages: Record<string, LanguageStatus>;
  error?: string;
};

const TITLE: Record<JobStatus, string> = {
  queued: "In line",
  running: "Dubbing",
  done: "Ready",
  failed: "Stopped",
  cancelled: "Cancelled",
};

const LANG_TEXT: Record<LanguageStatus, string> = {
  waiting: "Waiting",
  running: "Voicing",
  done: "Ready",
  failed: "Failed",
};

function StageIcon({ status }: { status: StageStatus }) {
  if (status === "done")
    return (
      <span className="grid size-6 place-items-center rounded-full bg-charcoal text-white">
        <Check strokeWidth={3} className="size-3.5" />
      </span>
    );
  if (status === "running")
    return (
      <span className="grid size-6 place-items-center rounded-full bg-violet-100 text-violet-700">
        <LoaderCircle className="size-3.5 animate-spin" />
      </span>
    );
  if (status === "skipped")
    return (
      <span className="grid size-6 place-items-center rounded-full bg-sunken text-faint">
        <Minus className="size-3.5" />
      </span>
    );
  if (status === "failed")
    return (
      <span className="grid size-6 place-items-center rounded-full bg-rose-100 text-rose-600">
        <X className="size-3.5" />
      </span>
    );
  return <span className="mx-[7px] block size-2.5 rounded-full border-2 border-ink/15" />;
}

/** A dub on its way: the pipeline's stages, each language, and the results. */
export function JobView({ job, onCancel, onNew }: { job: JobState; onCancel: () => void; onNew: () => void }) {
  const live = job.status === "queued" || job.status === "running";
  const pct = Math.round(job.progress * 100);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onNew}
        className="inline-flex items-center gap-2 text-[0.9rem] text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" />
        New dub
      </button>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section aria-labelledby="job-title" className="rounded-[24px] border border-ink/[0.07] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <video
              src={job.url}
              muted
              playsInline
              preload="metadata"
              onLoadedMetadata={(e) => (e.currentTarget.currentTime = Math.min(1, job.durationS / 10))}
              className="aspect-video w-full flex-none rounded-2xl bg-charcoal object-cover sm:w-56"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <h1 id="job-title" className="h-display text-[clamp(1.6rem,3vw,2.2rem)] text-ink">
                  {TITLE[job.status]}
                </h1>
                {live ? (
                  <span className="relative flex size-2.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-violet-400 opacity-60" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-violet-500" />
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 truncate text-[0.95rem] text-ink-soft">{job.fileName}</p>
              <p className="mt-1 font-mono text-[0.78rem] text-faint">
                {fmtTime(job.durationS)} long, into {job.langs.length}{" "}
                {job.langs.length === 1 ? "language" : "languages"}
              </p>
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between text-[0.84rem]">
              <span className="text-muted">Progress</span>
              <span className="font-mono text-ink tabular-nums">{pct}%</span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Dub progress"
              className="mt-2 h-2 overflow-hidden rounded-full bg-sunken"
            >
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,#757ac4,#a3a9e5)] transition-[width] duration-700 ease-[var(--ease-out-soft)]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          {/* read top to bottom, then the second column */}
          <ol className="mt-6 grid gap-x-6 sm:grid-flow-col sm:grid-rows-5">
            {STAGES.map((s) => {
              const st = job.stages[s.key] ?? "waiting";
              return (
                <li key={s.key} className="flex items-center gap-3 border-b border-ink/[0.06] py-2.5">
                  <StageIcon status={st} />
                  <span
                    className={cn("text-[0.9rem]", st === "waiting" || st === "skipped" ? "text-faint" : "text-ink")}
                  >
                    {s.label}
                  </span>
                  {st === "skipped" ? <span className="ml-auto text-[0.78rem] text-faint">Skipped</span> : null}
                </li>
              );
            })}
          </ol>

          {live ? (
            <button
              type="button"
              onClick={onCancel}
              className="mt-6 inline-flex h-10 items-center gap-2 rounded-full px-4 text-[0.88rem] font-medium text-ink-soft ring-1 ring-ink/12 transition-colors hover:bg-ink/[0.04] hover:text-ink"
            >
              <X aria-hidden className="size-4" />
              Cancel dub
            </button>
          ) : null}
          {job.status === "failed" && job.error ? (
            <p role="alert" className="mt-4 text-[0.9rem] text-rose-600">
              {job.error}
            </p>
          ) : null}
        </section>

        <section aria-labelledby="langs-title" className="rounded-[24px] border border-ink/[0.07] bg-white p-5 sm:p-6">
          <h2 id="langs-title" className="text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">
            Languages
          </h2>
          <ul className="mt-4 space-y-2.5">
            {job.langs.map((code) => {
              const l = DUB_LANGUAGES.find((x) => x.code === code)!;
              const st = job.languages[code] ?? "waiting";
              const ready = st === "done";
              return (
                <li key={code} className="rounded-2xl bg-sunken p-3.5">
                  <div className="flex items-center gap-3">
                    <span lang={code} className="text-[1.1rem] text-ink">
                      {l.native}
                    </span>
                    <span className="text-[0.82rem] text-faint">{l.name}</span>
                    <span
                      className={cn(
                        "ml-auto rounded-full px-2.5 py-1 text-[0.76rem] font-medium",
                        ready
                          ? "bg-charcoal text-white"
                          : st === "running"
                            ? "bg-violet-100 text-violet-800"
                            : st === "failed"
                              ? "bg-rose-100 text-rose-700"
                              : "bg-white text-faint",
                      )}
                    >
                      {LANG_TEXT[st]}
                    </span>
                  </div>
                  {ready ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {[
                        { label: "Watch", icon: Play },
                        { label: "Video", icon: Download },
                        { label: "Subtitles", icon: Captions },
                      ].map((a) => (
                        <button
                          key={a.label}
                          type="button"
                          disabled={isPreview}
                          title={isPreview ? "Available once the dubbing service is connected" : undefined}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[0.82rem] font-medium text-ink ring-1 ring-ink/10 hover:bg-ink/[0.03] disabled:cursor-not-allowed disabled:opacity-55"
                        >
                          <a.icon aria-hidden className="size-3.5" />
                          {a.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {job.status === "done" && isPreview ? (
            <p className="mt-4 text-[0.84rem] leading-relaxed text-faint">
              This was a preview run. Watching and downloads open once the dubbing service is connected.
            </p>
          ) : null}
          {!live ? (
            <button
              type="button"
              onClick={onNew}
              className="btn-charcoal mt-5 inline-flex h-11 w-full items-center justify-center rounded-full text-[0.92rem] font-medium"
            >
              Start another dub
            </button>
          ) : null}
        </section>
      </div>
    </div>
  );
}
