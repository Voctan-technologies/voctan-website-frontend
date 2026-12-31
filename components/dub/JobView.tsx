"use client";

import {
  AudioLines,
  Captions,
  Download,
  Film,
  LoaderCircle,
  Play,
  Trash2,
  TriangleAlert,
  VideoOff,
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
  retryJob,
  type Job,
  type Output,
} from "@/lib/api";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { jobsHref } from "@/lib/site";
import { applyEvent, isLive, JOB_STAGES, JOB_TITLE, LANGUAGE_STAGES, LANGUAGE_TEXT, languageOf } from "@/lib/dub";
import { DubPlayer, PlayerAction, type PlayerChoice } from "./DubPlayer";
import { DubSteps } from "./DubSteps";
import { fmtBytes, fmtTime } from "./format";
import { useSession } from "./Session";
import { ErrorState, LoadingState } from "./States";
import { LANGUAGE_TONE, Status } from "./Status";

/** Signed links last 15 minutes; fetch new ones a little before that. */
const LINK_LIFE_MS = 12 * 60 * 1000;
const stale = (at: number) => Date.now() - at > LINK_LIFE_MS;
const stamp = () => Date.now();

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
  const [tries, setTries] = useState(0);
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
  }, [id, tries]);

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
      const url = (await linkFor(lang))?.[kind];
      if (url) window.location.assign(url);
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

  const tryAgain = async () => {
    setActionError("");
    setBusy(true);
    try {
      setJob(await retryJob(id));
      setTries((n) => n + 1); // follow the live progress again
      void refresh();
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "The dub could not be started again.");
    } finally {
      setBusy(false);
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
      <ErrorState
        icon={VideoOff}
        title="Dub not found"
        body="It may have been deleted, or it belongs to another account."
        action={
          <ButtonLink href={jobsHref} variant="ghost-dark">
            Back to My dubs
          </ButtonLink>
        }
        className="card rounded-[28px]"
      />
    );

  if (!job) return <LoadingState label="Loading the dub" />;

  const pct = Math.round((job.status === "done" ? 1 : job.progress) * 100);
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
                  {shownOut?.srtUrl ? (
                    <PlayerAction
                      label={`Download the ${shownMeta.name} subtitles`}
                      onClick={() => download(shown, "srtUrl")}
                    >
                      <Captions aria-hidden className="size-4" />
                    </PlayerAction>
                  ) : null}
                </>
              ) : null
            }
          />
        </div>

        {playable.length ? (
          /* the same downloads, spelled out, for whatever is in the player */
          <div className="card mt-4 flex flex-col gap-3 rounded-[24px] p-3 sm:flex-row sm:items-center sm:justify-between sm:pr-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-11 flex-none place-items-center rounded-xl bg-violet-100 text-violet-700">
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
                    ? `Dubbed video${shownOut ? `, ${fmtBytes(shownOut.sizeBytes)}` : ""}${shownOut?.srtUrl ? ", with subtitles" : ""}`
                    : "Pick a language on the video to download its dub."}
                </p>
              </div>
            </div>
            <div className="flex flex-none flex-wrap gap-2">
              <Button
                size="sm"
                disabled={!shownMeta}
                onClick={() => download(shown, "mp4Url")}
                lead={<Download aria-hidden className="size-4" />}
                className="grow sm:grow-0"
              >
                Download video
              </Button>
              {shownOut?.srtUrl ? (
                <Button
                  variant="ghost-dark"
                  size="sm"
                  disabled={!shownMeta}
                  onClick={() => download(shown, "srtUrl")}
                  lead={<Captions aria-hidden className="size-4" />}
                  className="grow sm:grow-0"
                >
                  Subtitles
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}

        <section aria-labelledby="langs-title" className="card mt-5 rounded-[28px] p-5 sm:p-7">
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
                      className="group block w-full rounded-[14px] border border-line bg-white p-4 text-left transition-colors hover:border-violet-300 aria-pressed:border-violet-400 aria-pressed:bg-violet-100"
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
                    <div className="rounded-[14px] border border-line bg-white/50 p-4">{head}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <div className="card mt-5 rounded-[28px] p-5 sm:p-7">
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
                className="sr-only"
              />
              <DubSteps job={job} stageOf={stageOf} />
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
          {job.canRetry ? (
            <Button size="sm" className="mt-4" onClick={tryAgain} disabled={busy}>
              Try again
            </Button>
          ) : null}
          {job.status === "expired" ? (
            <p className="mt-5 text-sm leading-relaxed text-muted first:mt-0">
              The files of this dub are deleted. Start a new dub to make it again.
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
                <Button
                  variant="ghost-dark"
                  size="sm"
                  onClick={cancel}
                  disabled={cancelling}
                  aria-busy={cancelling}
                  lead={
                    cancelling ? (
                      <LoaderCircle aria-hidden className="size-4 animate-spin" />
                    ) : (
                      <X aria-hidden className="size-4" />
                    )
                  }
                  className="ml-4"
                >
                  {cancelling ? "Stopping" : "Cancel dub"}
                </Button>
              ) : null}
              {confirmDelete ? (
                <span className="ml-4 inline-flex flex-wrap items-center gap-2">
                  <span className="text-sm text-ink-soft">Delete this dub and its files?</span>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={remove}
                    disabled={busy}
                    aria-busy={busy}
                    lead={
                      busy ? (
                        <LoaderCircle aria-hidden className="size-4 animate-spin" />
                      ) : (
                        <Trash2 aria-hidden className="size-4" />
                      )
                    }
                  >
                    Delete
                  </Button>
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
