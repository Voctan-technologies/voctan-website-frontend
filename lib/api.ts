/*
  The browser's link to the Voctan API (voctan_backend, docs/api/api.md). Every call
  sends the login cookie, every failure arrives as an ApiError with the API's
  code, and the progress stream is wrapped so a page only sees events.

  NEXT_PUBLIC_API_URL picks the API; without it, local development talks to
  http://localhost:8080/v0 and a production build to https://api.voctan.com/v0.

  Under `next dev` the calls are answered by sample data instead (lib/preview.ts)
  unless NEXT_PUBLIC_DUB_PREVIEW=off. That check is written out where it is used,
  and the sample data is loaded with import(), so a production build leaves it
  out completely.
*/

import { ApiError } from "./api-error";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === "production" ? "https://api.voctan.com/v0" : "http://localhost:8080/v0")
).replace(/\/$/, "");

// ---------- types (as the API sends them) ----------

export type User = {
  id: string;
  email: string;
  name: string | null;
  label: string | null;
  role: "user" | "admin";
  /** false: signs in with Google only. Missing while the API is older than sign-up: everyone has one. */
  hasPassword?: boolean;
  createdAt: string;
};

/** What the sign-in and sign-up pages need to know before anyone is signed in. */
export type AuthOptions = {
  canSignUp: boolean;
  canUseGoogle: boolean;
  /** Credits a new account starts with. */
  freeCredits: number;
  minPasswordLength: number;
  /** Shown word for word next to a box the person ticks. */
  termsText: string;
  /** Shown word for word under the Google button. */
  googleTermsText: string;
};

export type Limits = {
  maxVideoSeconds: number;
  maxUploadBytes: number;
  maxLanguagesPerJob: number;
};

export type Me = {
  user: User;
  credits: { balance: number; unit: string };
  limits: Limits & { maxActiveJobs: number; activeJobs: number; retentionHours: number };
  /** What the account is on now, the paid plan that ran out, and what it may use. Missing while the API is older than plans. */
  plan?: AccountPlan["plan"];
  endedPlan?: AccountPlan["endedPlan"];
  features?: PlanFeatures;
};

export type ApiLanguage = { code: string; name: string; native: string };

export type Languages = {
  languages: ApiLanguage[];
  limits: Limits;
  /** Shown on screen word for word; the API stores these exact words with each consent. */
  consent: { ownsVideo: string; voiceFromVideo: string };
};

export type JobStatus = "queued" | "running" | "done" | "partial" | "failed" | "cancelled" | "expired";
export type LanguageStatus = "queued" | "running" | "done" | "failed" | "cancelled";
export type StageStatus = "running" | "done" | "failed";
export type VoiceMode = "stock" | "fromVideo";

export type JobLanguage = {
  lang: string;
  name: string;
  status: LanguageStatus;
  hasChanges: boolean;
  error: string | null;
  credits: number;
  hasOutput: boolean;
  renderedAt: string | null;
};

export type Job = {
  id: string;
  title: string;
  status: JobStatus;
  activeTask: "dub" | "rerender" | null;
  stage: string | null;
  stages: Record<string, StageStatus>;
  progress: number;
  queuePosition: number | null;
  durationS: number | null;
  srcLang: string | null;
  voiceMode: VoiceMode;
  languages: JobLanguage[];
  creditsCharged: number;
  errorCode: string | null;
  error: string | null;
  warnings: string[];
  createdAt: string;
  startedAt: string | null;
  finishedAt: string | null;
  expiresAt: string;
  canRetry?: boolean;
  /** How many people speak, as asked on the form; missing on older dubs. */
  speakers?: number | null;
};

export type Output = { lang: string; mp4Url: string; srtUrl: string | null; sizeBytes: number; createdAt: string };

export type JobEvent =
  | { type: "snapshot"; job: Job }
  | { type: "started"; attempt: number }
  | { type: "stage"; stage: string; status: StageStatus }
  | { type: "progress"; progress: number }
  | { type: "language"; lang: string; status: LanguageStatus }
  | { type: "warning"; message: string }
  | { type: "line"; idx: number; lang: string; status: string }
  | { type: "status"; status: JobStatus; error?: string | null }
  | { type: "end" };

export type Page<T> = { items: T[]; nextCursor: string | null };

// ---------- errors ----------

export { ApiError };

/** A session that ended mid-visit: the workspace listens for this and sends the person to sign in. */
export const AUTH_LOST = "voctan:auth-lost";

const unreachable = () =>
  new ApiError("NETWORK", "We could not reach the dubbing service. Check your connection and try again.", 0);

type Options = { method?: "GET" | "POST" | "PATCH" | "DELETE"; body?: unknown; signal?: AbortSignal };

export async function api<T>(path: string, { method = "GET", body, signal }: Options = {}): Promise<T> {
  if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DUB_PREVIEW !== "off")
    return import("./preview").then((p) => p.previewApi<T>(path, method, body));
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") throw e;
    throw unreachable();
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = data?.error ?? {};
    const error = new ApiError(
      err.code ?? "INTERNAL",
      err.message ?? "Something went wrong on our side. Please try again.",
      res.status,
      err.details ?? {},
      res.headers.get("x-request-id"),
    );
    // the login check is allowed to fail quietly; anything else means the session ended
    if (error.code === "UNAUTHENTICATED" && path !== "/auth/me") window.dispatchEvent(new Event(AUTH_LOST));
    throw error;
  }
  return data as T;
}

// ---------- calls ----------

export const getLanguages = () => api<Languages>("/languages");

export const login = (email: string, password: string) =>
  api<{ user: User }>("/auth/login", { method: "POST", body: { email, password } });
export const logout = () => api<void>("/auth/logout", { method: "POST" });
export const authMe = () => api<{ user: User }>("/auth/me");

// Sign-up and lost passwords. The answers never say whether an email has an account, so the page must not either.
type SentTo = { sentTo: string };
/** 404 while the API is older than sign-up. */
export const getAuthOptions = () => api<AuthOptions>("/auth/options");
export const register = (body: { email: string; password: string; name?: string; acceptsTerms: true }) =>
  api<SentTo>("/auth/register", { method: "POST", body: { ...body, confirmBy: "code" } });
/** Opens the account and signs in this browser. */
export const verifyEmailCode = (email: string, code: string) =>
  api<{ user: User }>("/auth/verify-email", { method: "POST", body: { email, code } });
/** The same with the link from an email sent before codes. It works once. */
export const verifyEmail = (token: string) =>
  api<{ user: User }>("/auth/verify-email", { method: "POST", body: { token } });
export const resendVerification = (email: string) =>
  api<SentTo>("/auth/verify-email/resend", { method: "POST", body: { email, confirmBy: "code" } });
export const forgotPassword = (email: string) =>
  api<SentTo>("/auth/forgot-password", { method: "POST", body: { email } });
/** Sets the password and signs in. A link works once. */
export const resetPassword = (token: string, password: string) =>
  api<{ user: User }>("/auth/reset-password", { method: "POST", body: { token, password } });

/** Where the Google button goes: a plain link, not a call. The browser comes back signed in, on `next`. */
export const googleHref = (next: string) => `${API_URL}/auth/google?next=${encodeURIComponent(next)}`;

export const getMe = () => api<Me>("/me");
export const changePassword = (current: string, next: string) =>
  api<void>("/auth/password", { method: "POST", body: { current, next } });
/** Ends every session of my account, this one too. */
export const logoutEverywhere = () => api<void>("/auth/logout-everywhere", { method: "POST" });
/** For good: the account, its dubs, files and credits. Without a password (Google only) it needs a fresh login. */
export const deleteMe = (password?: string) =>
  api<void>("/me", { method: "DELETE", body: password === undefined ? undefined : { password } });

export const listJobs = (cursor?: string | null, limit = 20) =>
  api<Page<Job>>(`/jobs?limit=${limit}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
export const getJob = (id: string) => api<{ job: Job }>(`/jobs/${id}`).then((r) => r.job);
export const cancelJob = (id: string) =>
  api<{ status: "cancelled" | "cancelling" }>(`/jobs/${id}/cancel`, { method: "POST" });
export const retryJob = (id: string) => api<{ job: Job }>(`/jobs/${id}/retry`, { method: "POST" }).then((r) => r.job);
export const deleteJob = (id: string) => api<void>(`/jobs/${id}`, { method: "DELETE" });
export const getSource = (id: string) => api<{ url: string; expiresInS: number }>(`/jobs/${id}/source`);
export const getOutputs = (id: string) => api<{ items: Output[]; expiresInS: number }>(`/jobs/${id}/outputs`);

export type NewJob = {
  uploadId: string;
  targetLangs: string[];
  ownsVideo: true;
  voice: { mode: "stock" } | { mode: "fromVideo"; consent: true };
  speakers?: number;
  glossary?: string[];
};
export const createJob = (body: NewJob) => api<{ job: Job }>("/jobs", { method: "POST", body }).then((r) => r.job);

/** One line of a dub in one language. `needsVoice`: edited, not voiced yet. `fitSpeed`: how much it was sped up to fit. */
export type Translation = {
  id: string;
  lang: string;
  text: string;
  edited: boolean;
  needsVoice: boolean;
  fitSpeed: number | null;
  flagged: boolean;
  flagReason: string | null;
  unspoken: boolean;
};
/** One spoken line of the original, with its times in the video. */
export type Segment = {
  id: string;
  idx: number;
  startS: number;
  endS: number;
  srcText: string;
  translations: Translation[];
};

export const getSegments = (id: string, lang: string) =>
  api<{ items: Segment[] }>(`/jobs/${id}/segments?lang=${encodeURIComponent(lang)}`).then((r) => r.items);
/** Saves only; nothing is voiced until renderJob. */
export const saveLine = (id: string, translationId: string, text: string) =>
  api<{ translation: Pick<Translation, "id" | "lang" | "text" | "edited" | "needsVoice"> }>(
    `/jobs/${id}/translations/${translationId}`,
    { method: "PATCH", body: { text } },
  ).then((r) => r.translation);
/** Voices the edited lines of a finished language again (free), or adds a language the dub doesn't have (charged). */
export const renderJob = (id: string, langs: string[]) =>
  api<{ langs: string[]; edits: number; charged: number }>(`/jobs/${id}/render`, { method: "POST", body: { langs } });

/** `global`: set by Voctan, used in every dub, can't be deleted. */
export type GlossaryItem = { id: string; term: string; note: string | null; global: boolean };
export const GLOSSARY_LIMIT = 100;
export const listGlossary = () => api<{ items: GlossaryItem[] }>("/glossary").then((r) => r.items);
export const addGlossaryTerm = (term: string, note?: string) =>
  api<{ item: GlossaryItem }>("/glossary", { method: "POST", body: { term, note } }).then((r) => r.item);
export const deleteGlossaryTerm = (id: string) => api<void>(`/glossary/${id}`, { method: "DELETE" });

// ---------- admin (role "admin" only; the API answers 404 to anyone else) ----------

export type PlanId = "free" | "starter" | "creator" | "pro" | "enterprise";

export type PlanLimits = {
  maxVideoSeconds: number;
  maxLanguagesPerJob: number;
  maxActiveJobs: number;
  retentionDays: number;
};

export type PlanFeatures = {
  hasLineEditor: boolean;
  hasGlossary: boolean;
  hasPriorityQueue: boolean;
  hasEmailSupport: boolean;
  hasWatermark: boolean;
  hasCaptions: boolean;
  hasSavedVoices: boolean;
  hasTeamSeats: boolean;
  hasReservedServers: boolean;
};

/** An account's plan and what it may do. `limits` and `features` are what counts now, its own included. */
export type AccountPlan = {
  /** `endsAt` null: no end date. */
  plan: { id: PlanId; name: string; endsAt: string | null };
  /** The paid plan that ran out, when that is why the account is on Free. */
  endedPlan: { id: PlanId; name: string; endsAt: string } | null;
  limits: PlanLimits;
  features: PlanFeatures;
  /** What an admin set for this account alone; null: only the plan's. */
  limitOverrides: Partial<PlanLimits> | null;
  featureOverrides: Partial<PlanFeatures> | null;
};

/** The plan fields are missing while the API is older than plans. */
export type AdminUser = User & Partial<AccountPlan> & {
  maxActiveJobs: number;
  disabled: boolean;
  lastLoginAt: string | null;
  /** Credits left. */
  balance: number;
  /** Dubs made, any status. */
  jobs: number;
  /** Seconds of video dubbed, counted once per finished language. */
  secondsDubbed: number;
};

export type NewUser = {
  email: string;
  password: string;
  name?: string;
  label?: string;
  role?: "user" | "admin";
  credits?: number;
  plan?: PlanId;
  maxActiveJobs?: number;
};

export type UserChange = {
  name?: string | null;
  label?: string | null;
  role?: "user" | "admin";
  maxActiveJobs?: number;
  /** Each replaces all of the account's own ones; null goes back to the plan's. */
  limitOverrides?: Partial<Omit<PlanLimits, "maxActiveJobs">> | null;
  featureOverrides?: Partial<PlanFeatures> | null;
  disabled?: boolean;
  password?: string;
};

export const adminListUsers = () => api<{ items: AdminUser[] }>("/admin/users").then((r) => r.items);
export const adminCreateUser = (body: NewUser) =>
  api<{ user: User & Partial<AccountPlan>; credits: number }>("/admin/users", { method: "POST", body });
export const adminUpdateUser = (id: string, body: UserChange) =>
  api<{ user: User }>(`/admin/users/${id}`, { method: "PATCH", body });
export const adminAddCredits = (id: string, amount: number, note?: string) =>
  api<{ balance: number }>(`/admin/users/${id}/credits`, {
    method: "POST",
    body: { amount, ...(note ? { note } : {}) },
  });

/** Every plan as it works on this server, and the most the server allows anyone. */
export type AdminPlans = {
  items: {
    id: PlanId;
    name: string;
    /** null: agreed with the customer. */
    monthlyCredits: number | null;
    limits: PlanLimits;
    features: PlanFeatures;
  }[];
  serverCaps: { maxVideoSeconds: number; maxLanguagesPerJob: number };
};
export const adminPlans = () => api<AdminPlans>("/admin/plans");

export type PlanActivation = {
  plan: PlanId;
  /** Months paid for; null: no end date. */
  months: number | null;
  credits: number;
  /** The payment's id. The API takes each one once. */
  paymentRef?: string;
  note?: string;
};
/** Sets the plan, its end date and its credits in one step. */
export const adminActivatePlan = (id: string, body: PlanActivation) =>
  api<{ user: AdminUser; credits: number; balance: number }>(`/admin/users/${id}/plan`, { method: "POST", body });

export const adminDeleteUser = (id: string) => api<void>(`/admin/users/${id}`, { method: "DELETE" });
/** Ends every session of the account; it has to sign in again. */
export const adminSignOutEverywhere = (id: string) =>
  api<void>(`/admin/users/${id}/logout-everywhere`, { method: "POST" });

/** A dub as people see it, plus what only admins see. */
export type AdminJob = Job & {
  /** The owner's email. */
  user: string;
  /** The real error, for debugging. Never shown to the owner. */
  errorDetail: string | null;
  /** Seconds per stage as the worker reported them; "fit:ta-IN" is one language's share. */
  stageTimings: Record<string, unknown>;
  /** The worker's estimate of AI service spend, for example { gemini: { usd }, el_credits }. */
  cost: Record<string, unknown>;
  attempts: number;
  /** Deleted by the owner, or cleaned up after 30 days. */
  deleted: boolean;
};

export type QueueCounts = { waiting: number; active: number; delayed: number; completed: number; failed: number };

export const adminListJobs = (status?: JobStatus, cursor?: string | null, limit = 20) =>
  api<Page<AdminJob>>(
    `/admin/jobs?limit=${limit}${status ? `&status=${status}` : ""}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`,
  );
/** Runs a failed or partial dub's failed languages again, charging the owner again. */
export const adminRetryJob = (id: string) =>
  api<{ queueJobId: string; langs: string[] }>(`/admin/jobs/${id}/retry`, { method: "POST" });
export const adminQueue = () => api<{ counts: QueueCounts }>("/admin/queue").then((r) => r.counts);

type UploadForm = {
  uploadId: string;
  method: "POST";
  url: string;
  fields: Record<string, string>;
  contentType: string;
  expiresAt: string;
};

/**
 * Sends a video straight to storage: the API signs a form, the browser posts
 * the file with it (fields first, file last). XMLHttpRequest, because fetch
 * reports no upload progress. Returns the uploadId for POST /jobs.
 */
export async function uploadVideo(
  file: File,
  onProgress: (fraction: number) => void,
  signal?: AbortSignal,
): Promise<string> {
  const up = await api<UploadForm>("/uploads", {
    method: "POST",
    body: { fileName: file.name, sizeBytes: file.size },
    signal,
  });
  const form = new FormData();
  for (const [k, v] of Object.entries(up.fields)) form.append(k, v);
  form.append("file", file); // must be last

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", up.url); // no credentials: this goes to storage, not the API
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new ApiError("UPLOAD_FAILED", "The upload did not go through. Please try again.", xhr.status));
    xhr.onerror = () => reject(unreachable());
    xhr.onabort = () => reject(new DOMException("Upload cancelled", "AbortError"));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(form);
  });
  onProgress(1);
  return up.uploadId;
}

/**
 * Follows a job's progress (Server-Sent Events). The first event is always a
 * snapshot, also after the browser reconnects, so nothing is lost on a drop.
 * `onDrop` runs when the stream closes for good (an error response, such as an
 * ended session). Returns a function that stops listening.
 */
export function followJob(id: string, onEvent: (e: JobEvent) => void, onDrop: () => void): () => void {
  if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DUB_PREVIEW !== "off") {
    let stop = () => {};
    let gone = false;
    void import("./preview").then((p) => {
      if (!gone) stop = p.previewFollow(id, onEvent, onDrop);
    });
    return () => {
      gone = true;
      stop();
    };
  }
  const es = new EventSource(`${API_URL}/jobs/${id}/events`, { withCredentials: true });
  es.onmessage = (m) => {
    let ev: JobEvent;
    try {
      ev = JSON.parse(m.data);
    } catch {
      return;
    }
    if (ev.type === "end") es.close();
    onEvent(ev);
  };
  es.onerror = () => {
    if (es.readyState === EventSource.CLOSED) onDrop();
  };
  return () => es.close();
}
