/*
  Preview mode, for `next dev` only. The dub app answers from the sample data
  below instead of the API, so every screen can be seen without an account or
  a running backend: you are signed in as an admin, the list holds a dub in
  each state, and one dub plays through its stages live (it starts again on
  every reload).

  The sign-in page shows other people and answers, by the first part of the email:
    free@…    on Free after a Pro plan ended: the glossary is locked, an upload is "too long"
    google@…  signs in with Google only, without a password
    new@…     the email is not confirmed yet
    limit@…   too many tries
  Any other email is the admin. The password "wrong" is always wrong, the link
  /dub/verify#token=expired is too old (/dub/reset too), and ?preview=old or
  ?preview=closed on a sign-in page shows it with an API older than sign-up, or
  with sign-up closed.

  It is on whenever `next dev` runs. To use the real API in development, put
  NEXT_PUBLIC_DUB_PREVIEW=off in .env.local. A production build never uses it.

  Videos come from public/dev-preview/, which is kept out of git: orig.mp4 is
  every original, and en.mp4 / pa.mp4 are the dubs (other languages play
  en.mp4). Drop in any short clips with those names.
*/

import { ApiError } from "./api-error";
import type {
  AccountPlan,
  AdminJob,
  AdminPlans,
  AdminUser,
  AuthOptions,
  Job,
  JobEvent,
  JobLanguage,
  Languages,
  LanguageStatus,
  Me,
  Output,
  PlanFeatures,
  PlanId,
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

type Person = "admin" | "free" | "google";
const PERSON_KEY = "voctan-preview-person";
/** Kept for this tab, so a reload stays signed in as the same one. */
const person = (): Person => {
  const saved = window.sessionStorage.getItem(PERSON_KEY);
  return saved === "free" || saved === "google" ? saved : "admin";
};
const user = (): User => {
  const who = person();
  if (who === "admin") return USER;
  return {
    ...USER,
    id: `preview-${who}`,
    email: `${who}@example.com`,
    name: who === "free" ? "Meera Nair" : "Kabir Rao",
    label: null,
    role: "user",
    hasPassword: who === "free",
  };
};

const OPTIONS: AuthOptions = {
  canSignUp: true,
  canUseGoogle: true,
  freeCredits: 100,
  minPasswordLength: 10,
  termsText: "I agree to Voctan's Terms of Service and Privacy Policy.",
  googleTermsText: "By continuing with Google, you agree to Voctan's Terms of Service and Privacy Policy.",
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
    canRetry: true,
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
/** On Free the files stay 3 days, not 30. */
const FREE_EXPIRY = ahead(71);

function allJobs(): Job[] {
  return [liveJob(), ...FIXED]
    .map((j) => (person() === "free" && j.status !== "expired" ? { ...j, expiresAt: FREE_EXPIRY } : j))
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

const me = (): Me => {
  const who = person();
  const { plan, limits, features } = on(
    who === "free" ? "free" : who === "google" ? "creator" : "enterprise",
    who === "google" ? ahead(24 * 21) : null,
  );
  return {
    user: user(),
    plan,
    endedPlan: who === "free" ? { id: "pro", name: "Pro", endsAt: ago(60 * 24 * 4) } : null,
    features,
    credits: { balance: who === "free" ? 64 : 1240, unit: "second" },
    limits: {
      maxVideoSeconds: Math.min(limits.maxVideoSeconds, LANGS.limits.maxVideoSeconds),
      maxUploadBytes: LANGS.limits.maxUploadBytes,
      maxLanguagesPerJob: Math.min(limits.maxLanguagesPerJob, LANGS.limits.maxLanguagesPerJob),
      maxActiveJobs: Math.max(2, limits.maxActiveJobs),
      activeJobs: allJobs().filter(isLive).length,
      retentionHours: limits.retentionDays * 24,
    },
  };
};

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

const FREE_FEATURES: PlanFeatures = {
  hasLineEditor: false,
  hasGlossary: false,
  hasPriorityQueue: false,
  hasEmailSupport: false,
  hasWatermark: true,
  hasCaptions: false,
  hasSavedVoices: false,
  hasTeamSeats: false,
  hasReservedServers: false,
};
const CREATOR_FEATURES = {
  ...FREE_FEATURES,
  hasWatermark: false,
  hasCaptions: true,
  hasLineEditor: true,
  hasGlossary: true,
};
const PRO_FEATURES = { ...CREATOR_FEATURES, hasPriorityQueue: true, hasEmailSupport: true, hasSavedVoices: true };

const plan = (
  id: PlanId,
  name: string,
  monthlyCredits: number | null,
  [maxVideoSeconds, maxLanguagesPerJob, maxActiveJobs, retentionDays]: number[],
  features: PlanFeatures,
) => ({
  id,
  name,
  monthlyCredits,
  limits: { maxVideoSeconds, maxLanguagesPerJob, maxActiveJobs, retentionDays },
  features,
});

const PLANS: AdminPlans = {
  items: [
    plan("free", "Free", 0, [120, 1, 1, 3], FREE_FEATURES),
    plan("starter", "Starter", 900, [300, 2, 2, 14], { ...CREATOR_FEATURES, hasGlossary: false }),
    plan("creator", "Creator", 3600, [300, 5, 2, 14], CREATOR_FEATURES),
    plan("pro", "Pro", 12000, [300, 5, 3, 30], PRO_FEATURES),
    plan("enterprise", "Enterprise", null, [1800, 10, 5, 30], {
      ...PRO_FEATURES,
      hasTeamSeats: true,
      hasReservedServers: true,
    }),
  ],
  serverCaps: { maxVideoSeconds: 1800, maxLanguagesPerJob: 10 },
};

const on = (id: PlanId, endsAt: string | null = null): AccountPlan => {
  const { name, limits, features } = PLANS.items.find((p) => p.id === id)!;
  return {
    plan: { id, name, endsAt },
    endedPlan: null,
    limits,
    features,
    limitOverrides: null,
    featureOverrides: null,
  };
};

const USERS: AdminUser[] = [
  {
    ...USER,
    ...on("enterprise"),
    maxActiveJobs: 5,
    disabled: false,
    lastLoginAt: ago(2),
    balance: 1240,
    jobs: 5,
    secondsDubbed: 1840,
  },
  {
    ...on("pro", ahead(24 * 21)),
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
    ...on("creator"),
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
    ...on("free"),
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

const signIn = (as: Person) => {
  window.sessionStorage.setItem(PERSON_KEY, as);
  return { user: user() };
};
const wrongPassword = (message: string) => new ApiError("INVALID_CREDENTIALS", message, 401);

function answerAuth(call: string, sent: Record<string, unknown>): unknown {
  const email = String(sent.email ?? "");
  const who = email.split("@")[0];
  if (who === "limit")
    throw new ApiError("RATE_LIMITED", "Too many requests. Please wait and try again.", 429, { retryAfterS: 1260 });
  if (sent.token === "expired")
    throw new ApiError("LINK_EXPIRED", "This link was already used or is too old. Ask for a new one.", 410);

  switch (call) {
    case "options": {
      const shown = new URLSearchParams(window.location.search).get("preview");
      if (shown === "old") throw new ApiError("NOT_FOUND", "Not found", 404);
      return { ...OPTIONS, canSignUp: shown !== "closed" };
    }
    case "login":
      if (sent.password === "wrong") throw wrongPassword("Wrong email or password.");
      if (who === "new")
        throw new ApiError(
          "EMAIL_NOT_VERIFIED",
          "Confirm your email first: open the link we sent you, or ask for a new one.",
          403,
        );
      return signIn(who === "free" || who === "google" ? who : "admin");
    case "register":
    case "verify-email/resend":
    case "forgot-password":
      return { sentTo: email };
    case "verify-email":
    case "reset-password":
      return signIn("free");
    case "password":
      if (sent.current === "wrong") throw wrongPassword("The current password is wrong.");
      return undefined;
    case "logout":
    case "logout-everywhere":
      return undefined;
    default:
      return { user: user() };
  }
}

function answer(method: string, path: string, body: unknown): unknown {
  const url = new URL(path, "http://preview");
  const [a, b, c] = url.pathname.split("/").filter(Boolean);
  const sent = (body ?? {}) as Record<string, unknown>;

  if (a === "auth") return answerAuth(url.pathname.slice("/auth/".length), sent);
  if (a === "me" && method === "GET") return me();
  if (a === "me" && method === "DELETE") {
    if (person() === "google")
      throw new ApiError("LOGIN_AGAIN", "To delete your account, log in with Google once more first.", 403);
    if (sent.password === "wrong") throw wrongPassword("The password is wrong.");
    return undefined;
  }
  if (a === "uploads" && person() === "free")
    throw new ApiError("VIDEO_TOO_LONG", "Videos can be at most 2 minutes long on the Free plan.", 422, {
      durationS: 184,
      maxS: 120,
      plan: "free",
      upgradeTo: "starter",
    });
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
    if (b === "plans") return PLANS;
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

export async function previewApi<T>(path: string, method: string, body?: unknown): Promise<T> {
  await new Promise((r) => setTimeout(r, 200)); // a little like the network
  return structuredClone(answer(method, path, body)) as T;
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
