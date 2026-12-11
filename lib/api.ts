/*
  The browser's link to the Voctan API (voctan_backend, docs/API.md). Every call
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
  createdAt: string;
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
};

export type Output = { lang: string; mp4Url: string; srtUrl: string; sizeBytes: number; createdAt: string };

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
    return import("./preview").then((p) => p.previewApi<T>(path, method));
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
    // a login check is allowed to fail quietly; anything else means the session ended
    if (error.code === "UNAUTHENTICATED" && !path.startsWith("/auth/")) window.dispatchEvent(new Event(AUTH_LOST));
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
export const getMe = () => api<Me>("/me");

export const listJobs = (cursor?: string | null, limit = 20) =>
  api<Page<Job>>(`/jobs?limit=${limit}${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`);
export const getJob = (id: string) => api<{ job: Job }>(`/jobs/${id}`).then((r) => r.job);
export const cancelJob = (id: string) =>
  api<{ status: "cancelled" | "cancelling" }>(`/jobs/${id}/cancel`, { method: "POST" });
export const deleteJob = (id: string) => api<void>(`/jobs/${id}`, { method: "DELETE" });
export const getSource = (id: string) => api<{ url: string; expiresInS: number }>(`/jobs/${id}/source`);
export const getOutputs = (id: string) => api<{ items: Output[]; expiresInS: number }>(`/jobs/${id}/outputs`);

export type NewJob = {
  uploadId: string;
  targetLangs: string[];
  ownsVideo: true;
  voice: { mode: "stock" } | { mode: "fromVideo"; consent: true };
  glossary?: string[];
};
export const createJob = (body: NewJob) => api<{ job: Job }>("/jobs", { method: "POST", body }).then((r) => r.job);

// ---------- admin (role "admin" only; the API answers 404 to anyone else) ----------

export type AdminUser = User & {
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
  maxActiveJobs?: number;
};

export type UserChange = {
  name?: string | null;
  label?: string | null;
  role?: "user" | "admin";
  maxActiveJobs?: number;
  disabled?: boolean;
  password?: string;
};

export const adminListUsers = () => api<{ items: AdminUser[] }>("/admin/users").then((r) => r.items);
export const adminCreateUser = (body: NewUser) =>
  api<{ user: User; credits: number }>("/admin/users", { method: "POST", body });
export const adminUpdateUser = (id: string, body: UserChange) =>
  api<{ user: User }>(`/admin/users/${id}`, { method: "PATCH", body });
export const adminAddCredits = (id: string, amount: number, note?: string) =>
  api<{ balance: number }>(`/admin/users/${id}/credits`, {
    method: "POST",
    body: { amount, ...(note ? { note } : {}) },
  });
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
  /** Deleted by the owner, or cleaned up after 24 hours. */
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
