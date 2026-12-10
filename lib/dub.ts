/*
  The dub page's link to the dubbing service. Everything the page sends and
  receives goes through here, shaped like the job contract in the backend
  blueprint (BharatDUB/docs/aditya/BACKEND_BLUEPRINT.md, sections 5 and 9),
  so connecting the real API later changes this file only.

  Until NEXT_PUBLIC_DUB_API_URL is set, startDub runs a preview in the browser:
  it plays the real stages with made-up timing and uploads nothing.
*/

import { ALL_LANGUAGES } from "@/lib/languages";

export const DUB_API = process.env.NEXT_PUBLIC_DUB_API_URL ?? "";
export const isPreview = !DUB_API;

/** Product rules from the blueprint (5.4). */
export const LIMITS = {
  seconds: 5 * 60,
  bytes: 300 * 1024 * 1024,
  languages: 5,
  glossaryTerms: 20,
};

export const ACCEPT = ["video/mp4", "video/quicktime", "video/webm"];
export const ACCEPT_EXT = /\.(mp4|mov|webm)$/i;

/** 1 credit = 1 second of video per language. */
export const creditsFor = (seconds: number, languages: number) => Math.ceil(seconds) * languages;

/** The site's language codes ("ta") as the API's locales ("ta-IN"). */
export const toLocale = (code: string) => `${code}-IN`;

export const DUB_LANGUAGES = ALL_LANGUAGES;

export type VoiceMode = "fromVideo" | "profile" | "stock";

/** Shown next to the tick box and stored word for word with the consent record. */
export const VOICE_CONSENT =
  "The voice in this video is mine, or I have the speaker's permission, and I agree that Voctan may make a copy of it to dub this video.";

export type DubRequest = {
  file: File;
  durationS: number;
  /** Site codes; sent as locales. */
  langs: string[];
  voice: { mode: VoiceMode; profileId?: string; consent?: true };
  ownsVideo: true;
  keepBackground: boolean;
  glossary: string[];
};

/** The pipeline's stages, in order (worker → API progress events). */
export const STAGES = [
  { key: "extract", label: "Extract audio" },
  { key: "separate", label: "Separate voice and background" },
  { key: "segment", label: "Find speech" },
  { key: "transcribe", label: "Transcribe" },
  { key: "translate", label: "Translate" },
  { key: "voice", label: "Speak each line" },
  { key: "fit", label: "Fit lines to timing" },
  { key: "mix", label: "Mix the new voice" },
  { key: "render", label: "Render video and subtitles" },
] as const;

export type StageKey = (typeof STAGES)[number]["key"];
export type StageStatus = "waiting" | "running" | "done" | "skipped" | "failed";
export type LanguageStatus = "waiting" | "running" | "done" | "failed";
export type JobStatus = "queued" | "running" | "done" | "failed" | "cancelled";

/** Mirrors the worker's progress events (blueprint 9.3). */
export type DubEvent =
  | { type: "stage"; stage: StageKey; status: StageStatus }
  | { type: "progress"; progress: number }
  | { type: "language"; lang: string; status: LanguageStatus }
  | { type: "status"; status: JobStatus; error?: string };

export type DubRun = { jobId: string; cancel: () => void };

/**
 * Starts a dub and reports progress through `onEvent` until a final status.
 * Connected version (to build): POST /v1/uploads → PUT the file to the signed
 * link → POST /v1/jobs {uploadId, targetLangs, ownsVideo, voice} → listen to
 * the job's event stream; cancel is DELETE /v1/jobs/:id.
 */
export async function startDub(req: DubRequest, onEvent: (e: DubEvent) => void): Promise<DubRun> {
  if (!isPreview) throw new Error("The dubbing service client is not built yet.");
  return preview(req, onEvent);
}

/** Plays the stages with short made-up timings. Nothing leaves the browser. */
function preview(req: DubRequest, onEvent: (e: DubEvent) => void): DubRun {
  const timers: number[] = [];
  let stopped = false;
  const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => !stopped && fn(), ms));

  const stages = STAGES.map((s) => s.key);
  const step = 1300;
  let t = 400;
  at(0, () => onEvent({ type: "status", status: "queued" }));
  at(t, () => onEvent({ type: "status", status: "running" }));

  stages.forEach((stage, i) => {
    if (stage === "separate" && !req.keepBackground) {
      at(t, () => onEvent({ type: "stage", stage, status: "skipped" }));
      return;
    }
    at(t, () => {
      onEvent({ type: "stage", stage, status: "running" });
      if (stage === "voice") req.langs.forEach((lang) => onEvent({ type: "language", lang, status: "running" }));
    });
    t += step;
    at(t, () => {
      onEvent({ type: "stage", stage, status: "done" });
      onEvent({ type: "progress", progress: (i + 1) / stages.length });
    });
  });

  // languages finish one after another during the render
  req.langs.forEach((lang, i) =>
    at(t - step + ((i + 1) * step) / req.langs.length, () => onEvent({ type: "language", lang, status: "done" })),
  );
  at(t + 200, () => onEvent({ type: "status", status: "done" }));

  return {
    jobId: `preview-${Date.now().toString(36)}`,
    cancel: () => {
      stopped = true;
      timers.forEach(clearTimeout);
      onEvent({ type: "status", status: "cancelled" });
    },
  };
}
