"use client";

import {
  AudioLines,
  Captions,
  Check,
  Download,
  Film,
  LoaderCircle,
  Play,
  Trash2,
  TriangleAlert,
  X,
} from "lucide-react";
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
  type Output,
  type StageStatus,
} from "@/lib/api";
import { cn } from "@/lib/cn";
import { applyEvent, isLive, JOB_STAGES, JOB_TITLE, LANGUAGE_STAGES, LANGUAGE_TEXT, languageOf } from "@/lib/dub";
import { DubPlayer, PlayerAction, type PlayerChoice } from "./DubPlayer";
import { fmtBytes, fmtTime } from "./format";
import { useSession } from "./Session";
import { LANGUAGE_TONE, Status } from "./Status";

/** Signed links last 15 minutes; fetch new ones a little before that. */
const LINK_LIFE_MS = 12 * 60 * 1000;
const stale = (at: number) => Date.now() - at > LINK_LIFE_MS;
const stamp = () => Date.now();

function StageIcon({ status }: { status?: StageStatus }) {
  if (status === "done")
    return (
      <span className="grid size-6 place-items-center rounded-full bg-violet-400 text-white">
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
  return <span className="mx-[7px] block size-2.5 rounded-full border-[1.5px] border-faint/70" />;
}

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Where a waiting dub stands in the queue. */
function queueText(job: Job) {
  if (job.status !== "queued" || job.queuePosition === null) return null;
  if (job.queuePosition === 0) return "Next in line.";
  return `${job.queuePosition} ${job.queuePosition === 1 ? "dub" : "dubs"} ahead of yours.`;
}

/** A media link that fails this many times in a row is treated as unplayable. */
const MAX_MEDIA_RETRIES = 2;

/**
 * One dub, live, on its own page (/dub/jobs?id=…): one big player for the
 * original and each finished language (switched on the video itself), one
 * download bar for whatever is playing, each language's status, and where the
 * dub is (queue, stages, progress).
 */
export function JobView({
  id,
  onJob,
  onDeleted,
}: {
  id: string;
  /** Every change to the dub, for a caller that shows its state elsewhere. */
  onJob?: (job: Job) => void;
  /** After it is deleted: the page goes back to the list. */
  onDeleted?: (id: string) => void;
}) {
  const { languages, refresh } = useSession();
  const [job, setJob] = useState<Job | null>(null);
  const [missing, setMissing] = useState(false);
  const [source, setSource] = useState("");
  const [outputs, setOutputs] = useState<{ items: Output[]; at: number } | null>(null);
  /** what the player shows; null until someone picks, then the first finished dub is shown */
  const [view, setView] = useState<string | null>(null);
  const [mediaErrors, setMediaErrors] = useState<Record<string, number>>({});
  const player = useRef<HTMLDivElement>(null);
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

  // the list beside it follows along
  useEffect(() => {
    if (job) onJob?.(job);
  }, [job, onJob]);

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
  const sourceBroken = (mediaErrors.original ?? 0) > MAX_MEDIA_RETRIES;
  useEffect(() => {
    if (!job || expired || source || sourceBroken) return;
    getSource(id)
      .then((r) => setSource(r.url))
      .catch(() => setMediaErrors((m) => ({ ...m, original: MAX_MEDIA_RETRIES + 1 })));
  }, [id, job, expired, source, sourceBroken]);

  // links to the finished videos
  const loadOutputs = useCallback(
    () =>
      getOutputs(id).then((r) => {
        const next = { items: r.items, at: stamp() };
        setOutputs(next);
        return next;
      }),
    [id],
  );
  // Fetched whenever a language the server says has files is missing from the links we hold,
  // so a dub that has just finished plays at once. A few retries cover the moment between the
  // dub finishing and its files being listed. Downloads and failed loads fetch fresh ones too.
  const missingOutputs = expired
    ? ""
    : (job?.languages ?? [])
        .filter((l) => l.hasOutput && !outputs?.items.some((o) => o.lang === l.lang))
        .map((l) => l.lang)
        .join(",");
  useEffect(() => {
    if (!missingOutputs) return;
    const want = missingOutputs.split(",");
    let gone = false;
    let timer = 0;
    let tries = 0;
    const attempt = () => {
      const again = () => {
        if (!gone && ++tries < 6) timer = window.setTimeout(attempt, 1500 * tries);
      };
      loadOutputs().then((next) => {
        if (want.some((l) => !next.items.some((o) => o.lang === l))) again();
      }, again);
    };
    attempt();
    return () => {
      gone = true;
      clearTimeout(timer);
    };
  }, [missingOutputs, loadOutputs]);

  const choose = (next: string) => {
    setView(next);
    // on narrow screens the language list sits below the player
    const r = player.current?.getBoundingClientRect();
    if (r && (r.top < 0 || r.bottom > window.innerHeight))
      player.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // a failed load is usually a lapsed link: fetch a fresh one, but give up after a few tries
  const mediaFailed = (which: string) => {
    const tries = (mediaErrors[which] ?? 0) + 1;
    setMediaErrors((m) => ({ ...m, [which]: tries }));
    if (tries > MAX_MEDIA_RETRIES) return;
    if (which === "original")
      getSource(id)
        .then((r) => setSource(r.url))
        .catch(() => {});
    else loadOutputs().catch(() => {});
  };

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
      onDeleted?.(id);
    } catch (e) {
      setBusy(false);
      setActionError(e instanceof ApiError ? e.message : "The dub could not be deleted. Try again.");
    }
  };

  if (missing)
    return (
      <div className="rounded-[28px] border border-dashed border-line bg-white px-6 py-16 text-center">
        <h2 className="h-display text-h4 text-ink">Dub not found</h2>
        <p className="mt-2 text-sm text-muted">It may have been deleted, or it belongs to another account.</p>
      </div>
    );

  if (!job)
    return (
      <div role="status" className="flex items-center justify-center gap-2.5 py-24 text-sm text-muted">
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

  // the player: the original, or a finished language
  const playable = expired ? [] : job.languages.filter((l) => l.hasOutput);
  const picked = view === "original" || playable.some((l) => l.lang === view) ? view : null;
  const shown = picked ?? (finished && playable.length ? playable[0].lang : "original");
  const shownOut = outputs?.items.find((o) => o.lang === shown);
  const shownMeta = shown === "original" ? null : languageOf(shown, languages.languages);
  const broken = (mediaErrors[shown] ?? 0) > MAX_MEDIA_RETRIES;
  const src = expired || broken ? "" : shown === "original" ? source : (shownOut?.mp4Url ?? "");
  const choices: PlayerChoice[] = expired
    ? []
    : [
        { id: "original", label: "Original", ready: true },
        ...job.languages
          .filter((l) => l.status !== "failed" && l.status !== "cancelled")
          .map((l) => {
            const m = languageOf(l.lang, languages.languages);
            return {
              id: l.lang,
              label: m.native,
              lang: m.code,
              ready: l.hasOutput,
              working: l.status === "running" || (l.status === "done" && !l.hasOutput),
            };
          }),
      ];
  const placeholder = expired ? (
    "Files deleted"
  ) : broken ? (
    shown === "original" ? (
      "The original can't be played here."
    ) : (
      "This dub can't be played here. Download it to watch."
    )
  ) : (
    <span className="inline-flex items-center gap-2">
      <LoaderCircle aria-hidden className="size-4 animate-spin" />
      Loading the video
    </span>
  );

  const meta = `${job.durationS ? `${fmtTime(job.durationS)} long, ` : ""}into ${job.languages.length} ${
    job.languages.length === 1 ? "language" : "languages"
  }, ${job.creditsCharged.toLocaleString("en-IN")} credits`;

  /* the dub's own page: what the dub is, the player and its downloads,
     the languages, then the progress and what can be done with it */
  return (
    <article aria-labelledby="job-title" className="min-w-0">
      <header className="mb-6">
        <div className="flex items-center gap-3.5">
          <h2 id="job-title" className="h-display text-h2 text-ink">
            {cancelling && live ? "Stopping" : JOB_TITLE[job.status]}
          </h2>
          {live ? (
            <span aria-hidden className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-violet-400 opacity-50" />
              <span className="relative inline-flex size-2.5 rounded-full bg-violet-400" />
            </span>
          ) : null}
        </div>
        <p className="mt-3 truncate text-title text-ink-soft">{job.title}</p>
        <p className="mt-1 font-mono text-caption text-faint">{meta}</p>
        {queueText(job) ? <p className="mt-3 text-sm text-violet-700">{queueText(job)}</p> : null}
      </header>

      <div>
        <div ref={player} className="scroll-mt-6">
          <DubPlayer
            choices={choices}
            value={shown}
            onChange={choose}
            src={src}
            placeholder={placeholder}
            onMediaError={mediaFailed}
            actions={
              shownMeta ? (
                <>
                  <PlayerAction
                    label={`Download the ${shownMeta.name} video`}
                    onClick={() => download(shown, "mp4Url")}
                  >
                    <Download aria-hidden className="size-4" />
                  </PlayerAction>
                  <PlayerAction
                    label={`Download the ${shownMeta.name} subtitles`}
                    onClick={() => download(shown, "srtUrl")}
                  >
                    <Captions aria-hidden className="size-4" />
                  </PlayerAction>
                </>
              ) : null
            }
          />
        </div>

        {playable.length ? (
          /* the same downloads, spelled out, for whatever is in the player */
          <div className="mt-4 flex flex-col gap-3 rounded-[24px] border border-line bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:pr-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-11 flex-none place-items-center rounded-2xl bg-violet-100 text-violet-700">
                {shownMeta ? <AudioLines aria-hidden className="size-5" /> : <Film aria-hidden className="size-5" />}
              </span>
              <div className="min-w-0">
                {shownMeta ? (
                  <p className="truncate text-ui text-ink">
                    <span lang={shownMeta.code} className="font-semibold">
                      {shownMeta.native}
                    </span>
                    {shownMeta.name !== shownMeta.native ? <span className="text-muted"> {shownMeta.name}</span> : null}
                  </p>
                ) : (
                  <p className="text-ui font-semibold text-ink">Original upload</p>
                )}
                <p className="mt-0.5 text-caption text-muted">
                  {shownMeta
                    ? `Dubbed video${shownOut ? `, ${fmtBytes(shownOut.sizeBytes)}` : ""}, with subtitles`
                    : "Pick a language on the video to download its dub."}
                </p>
              </div>
            </div>
            <div className="flex flex-none gap-2">
              <button
                type="button"
                disabled={!shownMeta}
                onClick={() => download(shown, "mp4Url")}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-charcoal px-4 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-charcoal-up disabled:pointer-events-none disabled:bg-space disabled:text-faint sm:flex-none"
              >
                <Download aria-hidden className="size-4" />
                Download video
              </button>
              <button
                type="button"
                disabled={!shownMeta}
                onClick={() => download(shown, "srtUrl")}
                className="inline-flex h-10 flex-none items-center justify-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-ink/25 disabled:pointer-events-none disabled:opacity-40"
              >
                <Captions aria-hidden className="size-4" />
                Subtitles
              </button>
            </div>
          </div>
        ) : null}

        <section
          aria-labelledby="langs-title"
          className="mt-5 rounded-[28px] border border-line bg-white p-5 shadow-[0_1px_2px_rgb(31_30_38/0.04)] sm:p-7"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 id="langs-title" className="h-display text-h4 text-ink">
              Languages
            </h3>
            {!expired && finished ? (
              <p className="text-caption text-faint">Files are kept until {when(job.expiresAt)}, then deleted.</p>
            ) : null}
          </div>
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {job.languages.map((l) => {
              const meta = languageOf(l.lang, languages.languages);
              const canUse = l.hasOutput && !expired;
              const on = shown === l.lang;
              const head = (
                <>
                  <span className="flex items-center gap-3">
                    <span lang={meta.code} className="text-lead text-ink">
                      {meta.native}
                    </span>
                    {meta.name !== meta.native ? <span className="text-caption text-faint">{meta.name}</span> : null}
                    {/* done, but its files come with the rest of the dub: playable once it ends */}
                    {l.status === "done" && !l.hasOutput && !expired ? (
                      <Status tone="working" className="ml-auto">
                        Finishing
                      </Status>
                    ) : (
                      <Status tone={LANGUAGE_TONE[l.status]} className="ml-auto">
                        {LANGUAGE_TEXT[l.status]}
                      </Status>
                    )}
                  </span>
                  {l.error ? (
                    <span className="mt-2 block text-caption leading-snug text-rose-700">{l.error}</span>
                  ) : null}
                </>
              );
              return (
                <li key={l.lang}>
                  {canUse ? (
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => choose(l.lang)}
                      className="group block w-full rounded-[20px] border border-line bg-white p-4 text-left transition-colors hover:border-violet-300 aria-pressed:border-violet-400 aria-pressed:bg-violet-100"
                    >
                      {head}
                      <span
                        className={cn(
                          "mt-1.5 flex items-center gap-1.5 text-caption font-medium",
                          on ? "text-violet-700" : "text-muted group-hover:text-ink",
                        )}
                      >
                        {on ? <AudioLines aria-hidden className="size-3.5" /> : <Play aria-hidden className="size-3" />}
                        {on ? "In the player" : "Watch"}
                      </span>
                    </button>
                  ) : (
                    <div className="rounded-[20px] border border-line bg-page p-4">{head}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <div className="mt-5 rounded-[28px] border border-line bg-white p-5 shadow-[0_1px_2px_rgb(31_30_38/0.04)] sm:p-7">
          {!expired ? (
            <div>
              <div className="flex items-center justify-between">
                <h3 className="h-display text-h4 text-ink">
                  {job.activeTask === "rerender" && live ? "Voicing your changes" : "Progress"}
                </h3>
                <span className="font-mono text-title text-ink tabular-nums">{pct}%</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={pct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Dub progress"
                className="mt-4 h-2 overflow-hidden rounded-full bg-violet-100"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-700 ease-[var(--ease-out-soft)]",
                    job.status === "failed" ? "bg-rose-300" : "bg-violet-400",
                  )}
                  style={{ width: `${pct}%` }}
                />
              </div>

              {/* read top to bottom, then the second column */}
              <ol className={cn("mt-6 grid gap-x-10", stages.length > 5 && "sm:grid-flow-col sm:grid-rows-5")}>
                {stages.map((s) => {
                  const st = stageOf(s.key);
                  return (
                    <li
                      key={s.key}
                      className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0 sm:[&:nth-child(5)]:border-b-0"
                    >
                      <StageIcon status={st} />
                      <span className={cn("text-sm", st ? "text-ink" : "text-faint")}>{s.label}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          ) : null}

          {job.error && (job.status === "failed" || job.status === "partial") ? (
            <p role="alert" className="mt-5 flex items-start gap-2 text-sm text-rose-700 first:mt-0">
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
            <p className="mt-5 text-sm leading-relaxed text-muted first:mt-0">
              Uploads and dubs are deleted 24 hours after they are made. Start a new dub to make this one again.
            </p>
          ) : null}
          {job.warnings.length ? (
            <ul className="mt-5 space-y-1.5 first:mt-0">
              {job.warnings.map((w, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-amber-800">
                  <TriangleAlert aria-hidden className="mt-0.5 size-4 flex-none" />
                  {w}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-6 border-t border-line pt-5">
            <div className="-ml-4 flex flex-wrap items-center gap-2">
              {live ? (
                <button
                  type="button"
                  onClick={cancel}
                  disabled={cancelling}
                  className="ml-4 inline-flex h-10 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-medium text-ink-soft transition-colors hover:border-ink/25 hover:text-ink disabled:opacity-55"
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
                <span className="ml-4 inline-flex flex-wrap items-center gap-2">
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
          </div>
          {actionError ? (
            <p role="alert" className="mt-3 text-sm text-rose-600">
              {actionError}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
