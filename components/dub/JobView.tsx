"use client";

import { ArrowLeft, Captions, Check, Download, LoaderCircle, Play, Plus, Trash2, TriangleAlert, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ApiError,
  cancelJob,
  deleteJob,
  followJob,
  getJob,
  getOutputs,
  getSource,
  type Job,
  type LanguageStatus,
  type Output,
  type StageStatus,
} from "@/lib/api";
import { cn } from "@/lib/cn";
import { applyEvent, isLive, JOB_STAGES, JOB_TITLE, LANGUAGE_STAGES, LANGUAGE_TEXT, languageOf } from "@/lib/dub";
import { dubHref, jobsHref } from "@/lib/site";
import { fmtBytes, fmtTime } from "./format";
import { useSession } from "./Session";

/** Signed links last 15 minutes; fetch new ones a little before that. */
const LINK_LIFE_MS = 12 * 60 * 1000;
const stale = (at: number) => Date.now() - at > LINK_LIFE_MS;
const stamp = () => Date.now();

function StageIcon({ status }: { status?: StageStatus }) {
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
  if (status === "failed")
    return (
      <span className="grid size-6 place-items-center rounded-full bg-rose-100 text-rose-600">
        <X className="size-3.5" />
      </span>
    );
  return <span className="mx-[7px] block size-2.5 rounded-full border-2 border-ink/15" />;
}

const LANG_PILL: Record<LanguageStatus, string> = {
  queued: "bg-white text-faint",
  running: "bg-violet-100 text-violet-800",
  done: "bg-charcoal text-white",
  failed: "bg-rose-100 text-rose-700",
  cancelled: "bg-white text-faint",
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Where a waiting dub stands in the queue. */
function queueText(job: Job) {
  if (job.status !== "queued" || job.queuePosition === null) return null;
  if (job.queuePosition === 0) return "Next in line.";
  return `${job.queuePosition} ${job.queuePosition === 1 ? "dub" : "dubs"} ahead of yours.`;
}

/**
 * One dub, live: the original video, where the dub is (queue, stages,
 * progress), each language, and the finished videos to watch or download.
 */
export function JobView({ id }: { id: string }) {
  const router = useRouter();
  const { languages, refresh } = useSession();
  const [job, setJob] = useState<Job | null>(null);
  const [missing, setMissing] = useState(false);
  const [source, setSource] = useState("");
  const [outputs, setOutputs] = useState<{ items: Output[]; at: number } | null>(null);
  const [watching, setWatching] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const wasLive = useRef(false);

  // follow the job: a snapshot first, then each event; on a dropped stream, reload and follow again
  useEffect(() => {
    let stop = () => {};
    let retry = 0;
    let gone = false;
    const settle = async () => {
      try {
        const j = await getJob(id);
        if (gone) return;
        setJob(j);
        if (isLive(j.status)) retry = window.setTimeout(follow, 3000);
      } catch (e) {
        if (gone) return;
        if (e instanceof ApiError && e.code === "NOT_FOUND") setMissing(true);
        else retry = window.setTimeout(follow, 5000);
      }
    };
    const follow = () => {
      stop = followJob(
        id,
        (ev) => {
          if (ev.type === "end") return void settle();
          setJob((j) => (ev.type === "snapshot" ? ev.job : j ? applyEvent(j, ev) : j));
        },
        () => void settle(),
      );
    };
    follow();
    return () => {
      gone = true;
      stop();
      clearTimeout(retry);
    };
  }, [id]);

  // when a dub ends, the balance changes (failed languages get their credits back)
  const live = job ? isLive(job.status) : false;
  useEffect(() => {
    if (live) wasLive.current = true;
    else if (wasLive.current) {
      wasLive.current = false;
      setCancelling(false);
      void refresh();
    }
  }, [live, refresh]);

  // the original video, for the player at the top
  const expired = job?.status === "expired";
  useEffect(() => {
    if (!job || expired || source) return;
    getSource(id)
      .then((r) => setSource(r.url))
      .catch(() => {});
  }, [id, job, expired, source]);

  // links to the finished videos, fetched when a language is ready and again before they lapse
  const ready = job?.languages.filter((l) => l.hasOutput).length ?? 0;
  const loadOutputs = useCallback(
    () =>
      getOutputs(id).then((r) => {
        const next = { items: r.items, at: stamp() };
        setOutputs(next);
        return next;
      }),
    [id],
  );
  useEffect(() => {
    if (ready && !expired) loadOutputs().catch(() => {});
  }, [ready, expired, loadOutputs]);

  const linkFor = async (lang: string) => {
    let o = outputs;
    if (!o || stale(o.at) || !o.items.some((x) => x.lang === lang)) o = await loadOutputs();
    return o.items.find((x) => x.lang === lang) ?? null;
  };

  const download = async (lang: string, kind: "mp4Url" | "srtUrl") => {
    setActionError("");
    try {
      const out = await linkFor(lang);
      if (out) window.location.assign(out[kind]);
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "The download link could not be made. Try again.");
    }
  };

  const cancel = async () => {
    setActionError("");
    setCancelling(true);
    try {
      const r = await cancelJob(id);
      if (r.status === "cancelled") setJob((j) => (j ? { ...j, status: "cancelled" } : j));
    } catch (e) {
      setCancelling(false);
      setActionError(e instanceof ApiError ? e.message : "The dub could not be cancelled. Try again.");
    }
  };

  const remove = async () => {
    setActionError("");
    setBusy(true);
    try {
      await deleteJob(id);
      void refresh();
      router.replace(jobsHref);
    } catch (e) {
      setBusy(false);
      setActionError(e instanceof ApiError ? e.message : "The dub could not be deleted. Try again.");
    }
  };

  if (missing)
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="h-display text-h4 text-ink">Dub not found</h1>
        <p className="mt-2 text-base text-muted">It may have been deleted, or it belongs to another account.</p>
        <Link
          href={jobsHref}
          className="btn-charcoal mt-6 inline-flex h-11 items-center rounded-full px-5 text-ui font-medium"
        >
          See my dubs
        </Link>
      </div>
    );

  if (!job)
    return (
      <div role="status" className="flex items-center justify-center gap-2.5 py-32 text-sm text-muted">
        <LoaderCircle aria-hidden className="size-4 animate-spin" />
        Loading the dub
      </div>
    );

  const pct = Math.round((job.status === "done" ? 1 : job.progress) * 100);
  const stages = job.activeTask === "rerender" ? LANGUAGE_STAGES : [...JOB_STAGES, ...LANGUAGE_STAGES];
  const finished = !live;
  /* the API can leave the whole-job stages out of the map once the job has
     moved on; reaching a language stage means they all finished */
  const pastJobStages =
    job.status === "done" || job.status === "partial" || LANGUAGE_STAGES.some((s) => job.stages[s.key]);
  const stageOf = (key: string) =>
    job.stages[key] ?? (pastJobStages && JOB_STAGES.some((s) => s.key === key) ? "done" : undefined);
  const failedLangs = job.languages.filter((l) => l.status === "failed").length;

  return (
    <div className="space-y-6">
      <Link
        href={jobsHref}
        className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft aria-hidden className="size-4" />
        My dubs
      </Link>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_400px]">
        <section aria-labelledby="job-title" className="rounded-[24px] border border-ink/[0.07] bg-white p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            {source && !expired ? (
              <video
                src={source}
                controls
                playsInline
                preload="metadata"
                onError={() => setSource("")}
                className="aspect-video w-full flex-none rounded-2xl bg-charcoal object-contain sm:w-64"
              />
            ) : (
              <div className="charcoal grid aspect-video w-full flex-none place-items-center rounded-2xl text-caption text-white/50 sm:w-64">
                {expired ? "Files deleted" : "Original video"}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-3">
                <h1 id="job-title" className="h-display text-h3 text-ink">
                  {cancelling && live ? "Stopping" : JOB_TITLE[job.status]}
                </h1>
                {live ? (
                  <span className="relative flex size-2.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-violet-400 opacity-60" />
                    <span className="relative inline-flex size-2.5 rounded-full bg-violet-500" />
                  </span>
                ) : null}
              </div>
              <p className="mt-1.5 truncate text-ui text-ink-soft">{job.title}</p>
              <p className="mt-1 font-mono text-caption text-faint">
                {job.durationS ? `${fmtTime(job.durationS)} long, ` : ""}into {job.languages.length}{" "}
                {job.languages.length === 1 ? "language" : "languages"}, {job.creditsCharged.toLocaleString("en-IN")}{" "}
                credits
              </p>
              {queueText(job) ? <p className="mt-2 text-sm text-ink-soft">{queueText(job)}</p> : null}
            </div>
          </div>

          {!expired ? (
            <div className="mt-6">
              <div className="flex items-center justify-between text-caption">
                <span className="text-muted">
                  {job.activeTask === "rerender" && live ? "Voicing your changes" : "Progress"}
                </span>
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
                  className={cn(
                    "h-full rounded-full transition-[width] duration-700 ease-[var(--ease-out-soft)]",
                    job.status === "failed" ? "bg-rose-300" : "bg-[linear-gradient(90deg,#757ac4,#a3a9e5)]",
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          ) : null}

          {!expired ? (
            /* read top to bottom, then the second column */
            <ol className={cn("mt-6 grid gap-x-6", stages.length > 5 && "sm:grid-flow-col sm:grid-rows-5")}>
              {stages.map((s) => {
                const st = stageOf(s.key);
                return (
                  <li key={s.key} className="flex items-center gap-3 border-b border-ink/[0.06] py-2.5">
                    <StageIcon status={st} />
                    <span className={cn("text-sm", st ? "text-ink" : "text-faint")}>{s.label}</span>
                  </li>
                );
              })}
            </ol>
          ) : null}

          {job.error && (job.status === "failed" || job.status === "partial") ? (
            <p role="alert" className="mt-5 flex items-start gap-2 text-sm text-rose-700">
              <TriangleAlert aria-hidden className="mt-0.5 size-4 flex-none" />
              {job.error}
            </p>
          ) : null}
          {job.status === "partial" || (job.status === "failed" && failedLangs) ? (
            <p className="mt-2 text-sm text-muted">
              Credits for the languages that did not finish have gone back to your balance.
            </p>
          ) : null}
          {job.status === "expired" ? (
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Uploads and dubs are deleted 24 hours after they are made. Start a new dub to make this one again.
            </p>
          ) : null}
          {job.warnings.length ? (
            <ul className="mt-5 space-y-1.5">
              {job.warnings.map((w, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                  <TriangleAlert aria-hidden className="mt-0.5 size-4 flex-none" />
                  {w}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {live ? (
              <button
                type="button"
                onClick={cancel}
                disabled={cancelling}
                className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink-soft ring-1 ring-ink/12 transition-colors hover:bg-ink/[0.04] hover:text-ink disabled:opacity-55"
              >
                {cancelling ? (
                  <LoaderCircle aria-hidden className="size-4 animate-spin" />
                ) : (
                  <X aria-hidden className="size-4" />
                )}
                {cancelling ? "Stopping" : "Cancel dub"}
              </button>
            ) : null}
            {confirmDelete ? (
              <span className="inline-flex flex-wrap items-center gap-2">
                <span className="text-sm text-ink-soft">Delete this dub and its files?</span>
                <button
                  type="button"
                  onClick={remove}
                  disabled={busy}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-rose-600 px-4 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {busy ? (
                    <LoaderCircle aria-hidden className="size-4 animate-spin" />
                  ) : (
                    <Trash2 aria-hidden className="size-4" />
                  )}
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="inline-flex h-10 items-center rounded-full px-4 text-sm font-medium text-ink-soft hover:text-ink"
                >
                  Keep it
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium text-ink-soft transition-colors hover:bg-rose-50 hover:text-rose-700"
              >
                <Trash2 aria-hidden className="size-4" />
                Delete dub
              </button>
            )}
          </div>
          {actionError ? (
            <p role="alert" className="mt-3 text-sm text-rose-600">
              {actionError}
            </p>
          ) : null}
        </section>

        <section aria-labelledby="langs-title" className="rounded-[24px] border border-ink/[0.07] bg-white p-5 sm:p-6">
          <h2 id="langs-title" className="text-lead font-semibold tracking-[-0.01em] text-ink">
            Languages
          </h2>
          <ul className="mt-4 space-y-2.5">
            {job.languages.map((l) => {
              const meta = languageOf(l.lang, languages.languages);
              const out = outputs?.items.find((o) => o.lang === l.lang);
              const canUse = l.hasOutput && !expired;
              return (
                <li key={l.lang} className="rounded-2xl bg-sunken p-3.5">
                  <div className="flex items-center gap-3">
                    <span lang={meta.code} className="text-lead text-ink">
                      {meta.native}
                    </span>
                    <span className="text-caption text-faint">{meta.name}</span>
                    <span
                      className={cn("ml-auto rounded-full px-2.5 py-1 text-caption font-medium", LANG_PILL[l.status])}
                    >
                      {LANGUAGE_TEXT[l.status]}
                    </span>
                  </div>
                  {l.error ? <p className="mt-2 text-caption leading-snug text-rose-700">{l.error}</p> : null}
                  {canUse ? (
                    <>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setWatching(watching === l.lang ? null : l.lang)}
                          aria-pressed={watching === l.lang}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-caption font-medium text-ink ring-1 ring-ink/10 hover:bg-ink/[0.03] aria-pressed:bg-charcoal aria-pressed:text-white"
                        >
                          <Play aria-hidden className="size-3.5" />
                          Watch
                        </button>
                        <button
                          type="button"
                          onClick={() => download(l.lang, "mp4Url")}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-caption font-medium text-ink ring-1 ring-ink/10 hover:bg-ink/[0.03]"
                        >
                          <Download aria-hidden className="size-3.5" />
                          Video
                        </button>
                        <button
                          type="button"
                          onClick={() => download(l.lang, "srtUrl")}
                          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-caption font-medium text-ink ring-1 ring-ink/10 hover:bg-ink/[0.03]"
                        >
                          <Captions aria-hidden className="size-3.5" />
                          Subtitles
                        </button>
                        {out ? (
                          <span className="ml-auto font-mono text-caption text-faint">{fmtBytes(out.sizeBytes)}</span>
                        ) : null}
                      </div>
                      {watching === l.lang && out ? (
                        <video
                          key={out.mp4Url}
                          src={out.mp4Url}
                          controls
                          autoPlay
                          playsInline
                          onError={() => void loadOutputs().catch(() => {})}
                          className="mt-3 aspect-video w-full rounded-xl bg-charcoal object-contain"
                        />
                      ) : null}
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>

          {!expired && finished ? (
            <p className="mt-4 text-caption leading-relaxed text-faint">
              Files are kept until {when(job.expiresAt)}, then deleted.
            </p>
          ) : null}
          {finished ? (
            <Link
              href={dubHref}
              className="btn-charcoal mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-ui font-medium"
            >
              <Plus aria-hidden className="size-4" />
              Start another dub
            </Link>
          ) : null}
        </section>
      </div>
    </div>
  );
}
