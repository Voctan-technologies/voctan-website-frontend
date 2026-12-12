/*
  Preview mode, for `next dev` only. The dub app answers from the sample data
  below instead of the API, so every screen can be seen without an account or
  a running backend: you are signed in as an admin, the list holds a dub in
  each state, and one dub plays through its stages live (it starts again on
  every reload).

  It is on whenever `next dev` runs. To use the real API in development, put
  NEXT_PUBLIC_DUB_PREVIEW=off in .env.local. A production build never uses it.

  Videos come from public/dev-preview/, which is kept out of git: orig.mp4 is
  every original, and en.mp4 / pa.mp4 are the dubs (other languages play
  en.mp4). Drop in any short clips with those names.
*/

import { ApiError } from "./api-error";
import type {
  AdminJob,
  AdminUser,
  Job,
  JobEvent,
  JobLanguage,
  Languages,
  LanguageStatus,
  Me,
  Output,
  QueueCounts,
  StageStatus,
  User,
} from "./api";
import { JOB_STAGES, LANGUAGE_STAGES } from "./dub";

const MEDIA = "/dev-preview/";
const DUB_FILES = new Set(["en", "pa"]);
const media = (lang: string) => {
  const short = lang.split("-")[0];
  return `${MEDIA}${DUB_FILES.has(short) ? short : "en"}.mp4`;
};

const NOW = Date.now();
const ago = (min: number) => new Date(NOW - min * 60_000).toISOString();
const ahead = (hours: number) => new Date(NOW + hours * 3_600_000).toISOString();

const off = () =>
  new ApiError(
    "PREVIEW",
    "Preview mode shows sample data, so this can't be done here. Put NEXT_PUBLIC_DUB_PREVIEW=off in .env.local to use the real API.",
    400,
  );

// ---------- account and languages ----------

const USER: User = {
  id: "preview-admin",
  email: "preview@voctan.local",
  name: "Preview",
  label: "dev preview",
  role: "admin",
  createdAt: ago(60 * 24 * 30),
};

const LANGS: Languages = {
  languages: [
    { code: "hi-IN", name: "Hindi", native: "हिन्दी" },
    { code: "ta-IN", name: "Tamil", native: "தமிழ்" },
    { code: "te-IN", name: "Telugu", native: "తెలుగు" },
    { code: "bn-IN", name: "Bengali", native: "বাংলা" },
    { code: "mr-IN", name: "Marathi", native: "मराठी" },
    { code: "kn-IN", name: "Kannada", native: "ಕನ್ನಡ" },
    { code: "ml-IN", name: "Malayalam", native: "മലയാളം" },
    { code: "gu-IN", name: "Gujarati", native: "ગુજરાતી" },
    { code: "pa-IN", name: "Punjabi", native: "ਪੰਜਾਬੀ" },
    { code: "en-IN", name: "English", native: "English" },
  ],
  limits: { maxVideoSeconds: 300, maxUploadBytes: 314_572_800, maxLanguagesPerJob: 5 },
  consent: {
    ownsVideo: "I own this video or have permission to dub it.",
    voiceFromVideo:
      "The voices in this video are mine, or I have the permission of everyone who speaks in it, and I agree that Voctan may make a copy of each voice to dub this video.",
  },
};

// ---------- dubs ----------

const lang = (code: string, status: LanguageStatus, extra: Partial<JobLanguage> = {}): JobLanguage => ({
  lang: code,
  name: LANGS.languages.find((l) => l.code === code)?.name ?? code,
  status,
  hasChanges: false,
  error: null,
  credits: 10,
  hasOutput: status === "done",
  renderedAt: status === "done" ? ago(5) : null,
  ...extra,
});

const KEYS = [...JOB_STAGES, ...LANGUAGE_STAGES].map((s) => s.key);
const ALL_DONE: Record<string, StageStatus> = Object.fromEntries(KEYS.map((k) => [k, "done"]));

const job = (j: Partial<Job> & Pick<Job, "id" | "title" | "languages">): Job => ({
  status: "done",
  activeTask: null,
  stage: null,
  stages: ALL_DONE,
  progress: 1,
  queuePosition: null,
  durationS: 10,
  srcLang: "hi-IN",
  voiceMode: "fromVideo",
  creditsCharged: j.languages.length * (j.durationS ?? 10),
  errorCode: null,
  error: null,
  warnings: [],
  createdAt: ago(30),
  startedAt: ago(29),
  finishedAt: ago(25),
  expiresAt: ahead(719),
  ...j,
});

const FIXED: Job[] = [
  job({
    id: "preview-thali",
    title: "Roadside ki Sabse Budget-Friendly Thali 😋 @junglifoodie #shorts #food #indianfood",
    languages: [lang("en-IN", "done"), lang("pa-IN", "done")],
    createdAt: ago(42),
  }),
  job({
    id: "preview-partial",
    title: "Founder update, December",
    status: "partial",
    durationS: 74,
    languages: [
      lang("en-IN", "done"),
      lang("bn-IN", "failed", { error: "This language could not be voiced. Its credits are back in your balance." }),
    ],
    error: "One language did not finish.",
    warnings: ["The background music was very quiet, so it may sound softer in the dub."],
    createdAt: ago(60 * 3),
  }),
  job({
    id: "preview-failed",
    title: "Product demo v2",
    status: "failed",
    durationS: 38,
    stages: { extract: "done", separate: "done", segment: "failed" },
    progress: 0.24,
    languages: [lang("hi-IN", "failed"), lang("ta-IN", "failed")],
    errorCode: "NO_SPEECH",
    error: "We could not find any speech in this video.",
    finishedAt: ago(60 * 20 - 2),
    createdAt: ago(60 * 20),
  }),
  job({
    id: "preview-expired",
    title: "Diwali greeting for the team",
    status: "expired",
    durationS: 22,
    languages: [lang("hi-IN", "done", { hasOutput: false }), lang("mr-IN", "done", { hasOutput: false })],
    createdAt: ago(60 * 24 * 31),
    expiresAt: ago(60 * 24),
  }),
];

/** The dub that runs live: a few seconds in the queue, then every stage in turn. */
const LIVE_ID = "preview-live";
const LIVE_MS = 50_000;
const QUEUED = 0.08;

function liveJob(): Job {
  const f = Math.min(1, (Date.now() - NOW) / LIVE_MS);
  const queued = f < QUEUED;
  const run = queued ? 0 : (f - QUEUED) / (1 - QUEUED);
  const at = run * KEYS.length;
  const stages: Record<string, StageStatus> = {};
  KEYS.forEach((k, i) => {
    if (at >= i + 1) stages[k] = "done";
    else if (!queued && at > i) stages[k] = "running";
  });
  const done = run >= 1;
  const status = (from: number, to: number): LanguageStatus =>
    run >= to ? "done" : run >= from ? "running" : "queued";
  // like the API: a language reports done mid-run, but its files are listed only once the whole dub has finished
  const files = { hasOutput: done, renderedAt: done ? new Date(NOW + LIVE_MS).toISOString() : null };
  return job({
    id: LIVE_ID,
    title: "Class 9 science: how plants make food",
    status: queued ? "queued" : done ? "done" : "running",
    activeTask: done ? null : "dub",
    stage: KEYS.find((k) => stages[k] === "running") ?? null,
    stages,
    progress: run,
    queuePosition: queued ? 1 : null,
    durationS: 96,
    languages: [lang("en-IN", status(0.45, 0.75), files), lang("ta-IN", status(0.45, 0.93), files)],
    createdAt: new Date(NOW).toISOString(),
    startedAt: queued ? null : new Date(NOW + LIVE_MS * QUEUED).toISOString(),
    finishedAt: done ? new Date(NOW + LIVE_MS).toISOString() : null,
    expiresAt: ahead(720),
  });
}

const deleted = new Set<string>();
const cancelled = new Set<string>();
const isLive = (j: Job) => j.status === "queued" || j.status === "running";

function allJobs(): Job[] {
  return [liveJob(), ...FIXED]
    .filter((j) => !deleted.has(j.id))
    .map((j) =>
      cancelled.has(j.id) && isLive(j)
        ? {
            ...j,
            status: "cancelled",
            activeTask: null,
            languages: j.languages.map((l) => (l.status === "done" ? l : { ...l, status: "cancelled" })),
          }
        : j,
    );
}

const me = (): Me => ({
  user: USER,
  credits: { balance: 1240, unit: "second" },
  limits: { ...LANGS.limits, maxActiveJobs: 2, activeJobs: allJobs().filter(isLive).length, retentionHours: 720 },
});

const outputsOf = (j: Job): Output[] =>
  j.status === "expired"
    ? []
    : j.languages
        .filter((l) => l.hasOutput)
        .map((l) => ({
          lang: l.lang,
          mp4Url: media(l.lang),
          srtUrl: `${MEDIA}sample.srt`,
          sizeBytes: 2_200_000,
          createdAt: l.renderedAt ?? ago(5),
        }));

// ---------- admin ----------

const USERS: AdminUser[] = [
  { ...USER, maxActiveJobs: 2, disabled: false, lastLoginAt: ago(2), balance: 1240, jobs: 5, secondsDubbed: 1840 },
  {
    id: "preview-asha",
    email: "asha@school.example",
    name: "Asha Verma",
    label: "beta",
    role: "user",
    createdAt: ago(60 * 24 * 6),
    maxActiveJobs: 1,
    disabled: false,
    lastLoginAt: ago(60 * 5),
    balance: 86,
    jobs: 7,
    secondsDubbed: 2310,
  },
  {
    id: "preview-rohan",
    email: "rohan@studio.example",
    name: "Rohan Iyer",
    label: "beta",
    role: "user",
    createdAt: ago(60 * 24 * 3),
    maxActiveJobs: 1,
    disabled: false,
    lastLoginAt: null,
    balance: 120,
    jobs: 0,
    secondsDubbed: 0,
  },
  {
    id: "preview-old",
    email: "old-tester@voctan.example",
    name: null,
    label: null,
    role: "user",
    createdAt: ago(60 * 24 * 20),
    maxActiveJobs: 1,
    disabled: true,
    lastLoginAt: ago(60 * 24 * 12),
    balance: 0,
    jobs: 3,
    secondsDubbed: 410,
  },
];

const adminJob = (j: Job): AdminJob => ({
  ...j,
  user: USER.email,
  errorDetail: j.status === "failed" ? "segment: voice activity detection found 0 speech regions" : null,
  stageTimings:
    j.status === "done" || j.status === "partial"
      ? {
          extract: 1.2,
          separate: 14.8,
          segment: 2.1,
          transcribe: 6.4,
          "translate:en-IN": 3.2,
          "voice:en-IN": 21.5,
          "fit:en-IN": 4.1,
          "mix:en-IN": 2.2,
          "render:en-IN": 5.9,
        }
      : {},
  cost: j.status === "done" || j.status === "partial" ? { gemini: { usd: 0.0123 }, el_credits: 640 } : {},
  attempts: 1,
  deleted: j.status === "expired",
});

const queue = (): QueueCounts => {
  const live = allJobs().filter(isLive);
  return {
    waiting: live.filter((j) => j.status === "queued").length,
    active: live.filter((j) => j.status === "running").length,
    delayed: 0,
    completed: 41,
    failed: 3,
  };
};

// ---------- the API, answered here ----------

function answer(method: string, path: string): unknown {
  const url = new URL(path, "http://preview");
  const [a, b, c] = url.pathname.split("/").filter(Boolean);

  if (a === "auth") return b === "logout" ? undefined : { user: USER };
  if (a === "me" && method === "GET") return me();
  if (a === "languages") return LANGS;

  if (a === "jobs" && b) {
    const j = allJobs().find((x) => x.id === b);
    if (!j) throw new ApiError("NOT_FOUND", "This dub was not found.", 404);
    if (!c && method === "GET") return { job: j };
    if (!c && method === "DELETE") {
      deleted.add(b);
      return undefined;
    }
    if (c === "cancel") {
      cancelled.add(b);
      return { status: "cancelled" };
    }
    if (c === "source") return { url: `${MEDIA}orig.mp4`, expiresInS: 900 };
    if (c === "outputs") return { items: outputsOf(j), expiresInS: 900 };
  }
  if (a === "jobs" && method === "GET") return { items: allJobs(), nextCursor: null };

  if (a === "admin" && method === "GET") {
    if (b === "users") return { items: USERS };
    if (b === "queue") return { counts: queue() };
    if (b === "jobs") {
      const status = url.searchParams.get("status");
      return {
        items: allJobs()
          .filter((j) => !status || j.status === status)
          .map(adminJob),
        nextCursor: null,
      };
    }
  }
  // uploads, new dubs and admin changes
  throw off();
}

export async function previewApi<T>(path: string, method: string): Promise<T> {
  await new Promise((r) => setTimeout(r, 200)); // a little like the network
  return structuredClone(answer(method, path)) as T;
}

/**
 * The progress stream, as the API sends it: a snapshot first, then one event per change
 * (started, stage, progress, language), and at the end the final status and "end".
 */
export function previewFollow(id: string, onEvent: (e: JobEvent) => void, onDrop: () => void): () => void {
  let timer = 0;
  let last: Job | null = null;
  const tick = () => {
    const j = allJobs().find((x) => x.id === id);
    if (!j) return onDrop();
    if (!last) onEvent({ type: "snapshot", job: structuredClone(j) });
    else {
      const was = last;
      if (was.status === "queued" && j.status !== "queued") onEvent({ type: "started", attempt: 1 });
      for (const [stage, status] of Object.entries(j.stages))
        if (was.stages[stage] !== status) onEvent({ type: "stage", stage, status });
      if (j.progress !== was.progress && isLive(j)) onEvent({ type: "progress", progress: j.progress });
      j.languages.forEach((l, i) => {
        if (was.languages[i]?.status !== l.status) onEvent({ type: "language", lang: l.lang, status: l.status });
      });
      if (!isLive(j)) onEvent({ type: "status", status: j.status, error: j.error });
    }
    last = j;
    if (isLive(j)) timer = window.setTimeout(tick, 1200);
    else onEvent({ type: "end" });
  };
  timer = window.setTimeout(tick, 150);
  return () => clearTimeout(timer);
}
