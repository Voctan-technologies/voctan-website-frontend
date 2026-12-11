/*
  What the dub screens share: the pipeline's stages, how each status reads,
  credits, and the API's language codes ("ta-IN") shown with the site's names
  and scripts. The calls themselves live in lib/api.ts.
*/

import type { ApiLanguage, Job, JobEvent, JobStatus, LanguageStatus } from "@/lib/api";
import { ALL_LANGUAGES, type Language } from "@/lib/languages";

/** Accepted by the API (docs/API.md, uploads). */
export const ACCEPT = ["video/mp4", "video/quicktime", "video/webm", "video/x-matroska", "video/x-m4v"];
export const ACCEPT_EXT = /\.(mp4|mov|webm|mkv|m4v)$/i;
export const ACCEPT_ATTR = [...ACCEPT, ".mp4", ".mov", ".webm", ".mkv", ".m4v"].join(",");

/** Words the person can keep from being translated, per dub. */
export const GLOSSARY_MAX = 20;

/** 1 credit = 1 second of video in 1 language, rounded up. */
export const creditsFor = (seconds: number, languages: number) => Math.ceil(seconds) * languages;

/** The pipeline's stages, in order: four for the whole video, then five for each language. */
export const JOB_STAGES = [
  { key: "extract", label: "Extract audio" },
  { key: "separate", label: "Separate voice and background" },
  { key: "segment", label: "Find speech" },
  { key: "transcribe", label: "Transcribe" },
] as const;
export const LANGUAGE_STAGES = [
  { key: "translate", label: "Translate" },
  { key: "voice", label: "Speak each line" },
  { key: "fit", label: "Fit lines to timing" },
  { key: "mix", label: "Mix the new voice" },
  { key: "render", label: "Render video and subtitles" },
] as const;

export const JOB_TITLE: Record<JobStatus, string> = {
  queued: "Waiting",
  running: "Dubbing",
  done: "Ready",
  partial: "Partly ready",
  failed: "Stopped",
  cancelled: "Cancelled",
  expired: "Expired",
};

export const LANGUAGE_TEXT: Record<LanguageStatus, string> = {
  queued: "Waiting",
  running: "Dubbing",
  done: "Ready",
  failed: "Failed",
  cancelled: "Cancelled",
};

export const isLive = (s: JobStatus) => s === "queued" || s === "running";

/** "ta-IN" with the site's own name and script when we have them, the API's otherwise. */
export function languageOf(code: string, fromApi?: ApiLanguage[]): Language {
  const short = code.split("-")[0].toLowerCase();
  const site = ALL_LANGUAGES.find((l) => l.code === short);
  const api = fromApi?.find((l) => l.code === code);
  return {
    code: short,
    name: site?.name ?? api?.name ?? code,
    native: site?.native ?? api?.native ?? code,
    line: site?.line ?? "",
  };
}

/** Folds one progress event into the job on screen. */
export function applyEvent(job: Job, e: JobEvent): Job {
  switch (e.type) {
    case "snapshot":
      return e.job;
    case "started":
      return { ...job, status: "running", queuePosition: null };
    case "stage":
      return {
        ...job,
        status: job.status === "queued" ? "running" : job.status,
        stage: e.status === "running" ? e.stage : job.stage,
        stages: { ...job.stages, [e.stage]: e.status },
      };
    case "progress":
      return { ...job, progress: Math.max(job.progress, e.progress) };
    case "language":
      return {
        ...job,
        languages: job.languages.map((l) =>
          // hasOutput stays as the server last said: a language reports "done" while the dub is still
          // running, but its files are only listed (GET /outputs) once the whole dub has finished
          l.lang === e.lang ? { ...l, status: e.status } : l,
        ),
      };
    case "warning":
      return { ...job, warnings: [...job.warnings, e.message] };
    case "status":
      return {
        ...job,
        status: e.status,
        error: e.error ?? job.error,
        progress: e.status === "done" ? 1 : job.progress,
      };
    default:
      return job;
  }
}
