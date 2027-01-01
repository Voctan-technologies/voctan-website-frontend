"use client";

import { Captions, Check, Download, LoaderCircle, Plus, Trash2, TriangleAlert, VideoOff, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { TalkBars } from "@/components/site/LogoMotion";
import { Button, ButtonLink } from "@/components/ui/Button";
import {
  ApiError,
  cancelJob,
  deleteJob,
  followJob,
  getJob,
  getOutputs,
  getSource,
  renderJob,
  retryJob,
  type Job,
  type Output,
} from "@/lib/api";
import { cn } from "@/lib/cn";
import { applyEvent, isLive, JOB_STAGES, JOB_TITLE, LANGUAGE_STAGES, LANGUAGE_TEXT, languageOf } from "@/lib/dub";
import { dubHref } from "@/lib/site";
import { DubPlayer, PlayerAction } from "../DubPlayer";
import { DubSteps } from "../DubSteps";
import { fmtBytes, fmtTime } from "../format";
import { useSession } from "../Session";
import { ErrorState, LoadingState } from "../States";
import { JOB_TONE, Status } from "../Status";
import { Bar, EditorLayout, PanelHead, Stage } from "./Layout";
import { LineLock, Lines, LinesWaiting, NowPlaying, Timeline, useLines } from "./Lines";

/** Signed links last 15 minutes; fetch new ones a little before that. */
const LINK_LIFE_MS = 12 * 60 * 1000;
const stale = (at: number) => Date.now() - at > LINK_LIFE_MS;
const stamp = () => Date.now();
/** The worker keeps a dub's working files this long: changed lines and added languages only work until then. */
const EDIT_WINDOW_MS = 24 * 3_600_000;
/** A media link that fails this many times in a row is treated as unplayable. */
const MAX_MEDIA_RETRIES = 2;
/** Each dub's video shape once seen, so opening it again in this visit is laid out right from the start. */
const shapes = new Map<string, number>();

const longDate = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Where a waiting dub stands in the queue. */
function queueText(job: Job) {
  if (job.status !== "queued" || job.queuePosition === null) return null;
  if (job.queuePosition === 0) return "Next in line.";
  return `${job.queuePosition} ${job.queuePosition === 1 ? "dub" : "dubs"} ahead of yours.`;
}

/**
 * One dub, open in the editor and live. The bar (Download, Delete) on top; on the left the video and its timeline (and,
 * for a wide video, the line that plays, large); on the right one row of languages (the original and each dub; the one
 * picked plays and its lines show) over its lines, to read and change, or how the dub stands while it has none. The
 * layout follows the video's shape: see ./Layout.
 */
export function Editor({ id, onDeleted }: { id: string; onDeleted: () => void }) {
  const { me, languages, refresh } = useSession();
  const [job, setJob] = useState<Job | null>(null);
  const [missing, setMissing] = useState(false);
  const [source, setSource] = useState("");
  const [outputs, setOutputs] = useState<{ items: Output[]; at: number } | null>(null);
  /** what the player shows; null until someone picks, then the first finished dub is shown */
  const [view, setView] = useState<string | null>(null);
  /** the lines' language while the player shows the original */
  const [linesPick, setLinesPick] = useState<string | null>(null);
  const [mediaErrors, setMediaErrors] = useState<Record<string, number>>({});
  const [cancelling, setCancelling] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [tries, setTries] = useState(0);
  const [adding, setAdding] = useState<string[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isWarnOpen, setIsWarnOpen] = useState(false);
  const warnRef = useRef<HTMLDivElement>(null);
  // the card of what went wrong closes on a tap or click anywhere else
  useEffect(() => {
    if (!isWarnOpen) return;
    const close = (e: PointerEvent) => {
      if (!warnRef.current?.contains(e.target as Node)) setIsWarnOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [isWarnOpen]);
  const [time, setTime] = useState(0);
  /** the video's width over its height: its box takes that shape, and the layout follows it */
  const [ratio, setRatio] = useState(() => shapes.get(id) ?? 16 / 9);
  const [now, setNow] = useState(() => Date.now());
  const video = useRef<HTMLVideoElement>(null);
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

  // the time for changes runs out while the page is open
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  // the original video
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
  // Fetched whenever a language the server says has files is missing from the links we hold, so a dub that has just
  // finished plays at once. A few retries cover the moment between the dub finishing and its files being listed.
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
    let n = 0;
    const attempt = () => {
      const again = () => {
        if (!gone && ++n < 6) timer = window.setTimeout(attempt, 1500 * n);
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

  // a failed load is usually a lapsed link: fetch a fresh one, but give up after a few tries
  const mediaFailed = (which: string) => {
    const n = (mediaErrors[which] ?? 0) + 1;
    setMediaErrors((m) => ({ ...m, [which]: n }));
    if (n > MAX_MEDIA_RETRIES) return;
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

  /** the dub runs again (try again, changed lines, an added language): follow it from the start */
  const followAgain = () => {
    setTries((n) => n + 1);
    void refresh();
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
      followAgain();
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "The dub could not be started again.");
    } finally {
      setBusy(false);
    }
  };

  const addLanguages = async () => {
    setActionError("");
    setBusy(true);
    try {
      await renderJob(id, adding);
      setAdding([]);
      setIsAddOpen(false);
      followAgain();
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "The language could not be added. Try again.");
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
      onDeleted();
    } catch (e) {
      setBusy(false);
      setActionError(e instanceof ApiError ? e.message : "The dub could not be deleted. Try again.");
    }
  };

  const seek = (s: number) => {
    const v = video.current;
    if (v && v.readyState > 0) v.currentTime = Math.max(0, s);
    setTime(s);
  };

  const balance = me.credits.balance;

  // what the player shows: the original, or a finished language (the first one, once the dub is done)
  const playable = !job || expired ? [] : job.languages.filter((l) => l.hasOutput);
  const picked = view === "original" || playable.some((l) => l.lang === view) ? view : null;
  const shown = picked ?? (!live && playable.length ? playable[0].lang : "original");
  // the lines: of the language in the player, or the last one picked while the original plays
  const linesLang =
    shown !== "original" && playable.some((l) => l.lang === shown)
      ? shown
      : playable.some((l) => l.lang === linesPick)
        ? linesPick
        : (playable[0]?.lang ?? null);
  const isRerender = !!job && job.activeTask === "rerender" && live;
  const hasLines = !!job && !expired && (!live || isRerender) && !!linesLang;
  const lineVersion = `${tries}-${job?.languages.find((l) => l.lang === linesLang)?.renderedAt ?? ""}`;
  const lines = useLines(id, hasLines ? linesLang : null, lineVersion);

  if (missing || !job)
    return (
      <EditorLayout
        bar={<Bar title={missing ? "Dub not found" : "Loading the dub"} />}
        stage={
          <Stage className="grid place-items-center">
            {missing ? null : (
              <LoadingState label="Loading the dub" className="py-0 text-white sm:py-0 [&_svg]:text-white" />
            )}
          </Stage>
        }
        side={
          missing ? (
            <ErrorState
              icon={VideoOff}
              title="Dub not found"
              body="It may have been deleted, or it belongs to another account."
              action={
                <ButtonLink href={dubHref} variant="ghost-dark" size="sm">
                  Back to My dubs
                </ButtonLink>
              }
              className="py-10 sm:py-12"
            />
          ) : (
            <LinesWaiting text="Loading the lines." />
          )
        }
      />
    );

  const pct = Math.round((job.status === "done" ? 1 : job.progress) * 100);
  const finished = !live;
  /* the API can leave the whole-job stages out of the map once the job has moved on; reaching a language stage means
     they all finished */
  const pastJobStages =
    job.status === "done" || job.status === "partial" || LANGUAGE_STAGES.some((s) => job.stages[s.key]);
  const stageOf = (key: string) =>
    job.stages[key] ?? (pastJobStages && JOB_STAGES.some((s) => s.key === key) ? "done" : undefined);
  const failedLangs = job.languages.filter((l) => l.status === "failed").length;

  const shownOut = outputs?.items.find((o) => o.lang === shown);
  const shownMeta = shown === "original" ? null : languageOf(shown, languages.languages);
  const broken = (mediaErrors[shown] ?? 0) > MAX_MEDIA_RETRIES;
  const src = expired || broken ? "" : shown === "original" ? source : (shownOut?.mp4Url ?? "");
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
  /** one place picks the language: the video plays it and the lines show it */
  const pick = (code: string) => {
    setView(code);
    if (code !== "original") setLinesPick(code);
  };

  const finishedAt = job.finishedAt ? Date.parse(job.finishedAt) : null;
  const editUntil = finishedAt ? finishedAt + EDIT_WINDOW_MS : null;
  const isOpen = !editUntil || now < editUntil;
  const hasLineEditor = me.features?.hasLineEditor !== false;

  // adding a language: same price as in a new dub, while the worker still has the dub
  const room = me.limits.maxLanguagesPerJob - job.languages.length;
  const canAdd = finished && (job.status === "done" || job.status === "partial") && !expired && room > 0;
  const others = languages.languages
    .filter((l) => !job.languages.some((x) => x.lang === l.code))
    .map((l) => ({ api: l.code, ...languageOf(l.code, languages.languages) }));
  const addCost = Math.ceil(job.durationS ?? 0) * adding.length;

  const about = [
    job.durationS ? fmtTime(job.durationS) : "",
    job.voiceMode === "fromVideo" ? "Voices from the video" : "Studio voice",
    !expired && finished ? `Kept until ${longDate(job.expiresAt)}` : "",
  ]
    .filter(Boolean)
    .join(" · ");

  const bar = (
    <Bar
      title={job.title}
      sub={
        <span className="inline-flex items-center gap-2.5">
          <Status tone={JOB_TONE[job.status]}>{cancelling && live ? "Stopping" : JOB_TITLE[job.status]}</Status>
          <span>{about}</span>
        </span>
      }
      center={
        actionError ? (
          <p role="alert" className="text-[13px] text-rose-600">
            {actionError}
          </p>
        ) : null
      }
      action={
        confirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="text-[13px] text-ink-soft">Delete this dub and its files?</span>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="h-9 rounded-full px-3 text-sm font-medium text-ink-soft hover:text-ink"
            >
              Keep it
            </button>
            <Button
              variant="danger"
              size="sm"
              onClick={remove}
              disabled={busy}
              aria-busy={busy}
              lead={<Trash2 aria-hidden className="size-4" />}
            >
              Delete
            </Button>
          </div>
        ) : (
          <>
            {live ? (
              <button
                type="button"
                onClick={cancel}
                disabled={cancelling}
                aria-busy={cancelling}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-ink disabled:opacity-60"
              >
                {cancelling ? (
                  <LoaderCircle aria-hidden className="size-4 animate-spin" />
                ) : (
                  <X aria-hidden className="size-4" />
                )}
                {cancelling ? "Stopping" : "Cancel dub"}
              </button>
            ) : null}
            {shownMeta && shownOut ? (
              <Button
                size="sm"
                onClick={() => download(shown, "mp4Url")}
                title={`The ${shownMeta.name} video, ${fmtBytes(shownOut.sizeBytes)}`}
                lead={<Download aria-hidden className="size-4" />}
              >
                <span className="hidden sm:inline">Download</span>
                <span className="sm:ml-1">{shownMeta.name}</span>
              </Button>
            ) : null}
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              aria-label="Delete dub"
              title="Delete dub"
              className="grid size-10 flex-none place-items-center rounded-full bg-white text-ink-soft ring-1 ring-line transition-colors hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 aria-hidden className="size-4" />
            </button>
          </>
        )
      }
    />
  );

  const timeline = expired ? null : (
    <Timeline
      length={job.durationS ?? 60}
      segments={(hasLines ? lines.rows : []).map((s) => ({
        id: s.id,
        startS: s.startS,
        endS: s.endS,
        flagged: s.t.flagged,
        needsVoice: s.t.needsVoice,
      }))}
      time={time}
      current={hasLines ? (lines.rows.find((s) => time >= s.startS && time < s.endS)?.id ?? null) : null}
      onSeek={seek}
    />
  );

  const stage = (
    <Stage>
      <DubPlayer
        fill
        videoRef={video}
        onTime={setTime}
        onShape={(r) => {
          shapes.set(id, r);
          setRatio(r);
        }}
        choices={[]}
        value={shown}
        onChange={setView}
        src={src}
        placeholder={placeholder}
        onMediaError={mediaFailed}
        actions={
          shownMeta && shownOut?.srtUrl ? (
            <PlayerAction label={`Download the ${shownMeta.name} subtitles`} onClick={() => download(shown, "srtUrl")}>
              <Captions aria-hidden className="size-4" />
            </PlayerAction>
          ) : null
        }
      />
    </Stage>
  );

  // a language to watch and edit: its name in English too, so anyone can read it
  const langButton = (
    code: string,
    m: { code: string; name: string; native: string } | null,
    state: { ready: boolean; working?: boolean; status?: string; changed?: boolean },
  ) => {
    const on = shown === code;
    return (
      <button
        key={code}
        type="button"
        disabled={!state.ready}
        aria-pressed={on}
        onClick={() => pick(code)}
        className={cn(
          "inline-flex h-10 flex-none items-center gap-2 rounded-full px-4 text-sm whitespace-nowrap transition-colors disabled:cursor-default",
          on
            ? "graphite bg-ink text-white"
            : "bg-page text-ink hover:bg-space disabled:text-muted disabled:hover:bg-page",
        )}
      >
        {state.working ? <LoaderCircle aria-hidden className="size-3.5 animate-spin" /> : null}
        {m ? (
          <>
            <span lang={m.code} className="font-medium">
              {m.native}
            </span>
            {m.name !== m.native ? (
              <span className={cn("text-[12px]", on ? "text-white/60" : "text-muted")}>{m.name}</span>
            ) : null}
          </>
        ) : (
          <span className="font-medium">Original</span>
        )}
        {state.status ? <span className="text-[11px] text-faint">{state.status}</span> : null}
        {state.changed ? (
          <span
            title="Has changed lines"
            className={cn("size-1.5 rounded-full", on ? "bg-violet-300" : "bg-violet-500")}
          />
        ) : null}
      </button>
    );
  };

  // what went wrong in a dub that still has lines, and its notes: an icon beside the languages, the reasons when it is
  // pointed at or tapped (the author, 1 January 2027: not over the lines)
  const warningCount = job.warnings.length;
  const warnTitle =
    [
      failedLangs
        ? `${failedLangs} ${failedLangs === 1 ? "language" : "languages"} did not finish`
        : job.status === "partial"
          ? "Partly ready"
          : "",
      warningCount ? `${warningCount} ${warningCount === 1 ? "note" : "notes"}` : "",
    ]
      .filter(Boolean)
      .join(" · ") || "About this dub";
  const langErrors = job.languages.filter((l) => l.error);
  const warn =
    job.status === "partial" || warningCount || langErrors.length ? (
      <div
        ref={warnRef}
        className="flex-none"
        onPointerEnter={(e) => e.pointerType === "mouse" && setIsWarnOpen(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && setIsWarnOpen(false)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setIsWarnOpen(false)}
        onKeyDown={(e) => e.key === "Escape" && setIsWarnOpen(false)}
      >
        <button
          type="button"
          onClick={() => setIsWarnOpen(true)}
          aria-expanded={isWarnOpen}
          aria-label={warnTitle}
          className="grid size-10 place-items-center rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-200 transition-colors ring-inset hover:bg-amber-100"
        >
          <TriangleAlert aria-hidden className="size-4" />
        </button>
        {/* under the row, held to its right edge so it fits a phone; pt-2, not mt-2, so the pointer can cross to it */}
        {isWarnOpen ? (
          <div className="absolute top-full right-0 z-30 w-[min(340px,100%)] pt-2">
            <div className="space-y-1.5 rounded-[16px] bg-white p-3.5 text-[13px] leading-snug text-ink-soft shadow-[0_18px_50px_-12px_rgba(0,0,0,0.35)] ring-1 ring-line">
              <p className="flex items-center gap-2 font-medium text-ink">
                <TriangleAlert aria-hidden className="size-3.5 flex-none text-amber-600" />
                {warnTitle}
              </p>
              {/* the reasons per language say it best; the dub's own message only when there are none */}
              {job.error && job.status === "partial" && !langErrors.length ? <p>{job.error}</p> : null}
              {langErrors.map((l) => (
                <p key={l.lang}>
                  {languageOf(l.lang, languages.languages).name}: {l.error}
                </p>
              ))}
              {job.status === "partial" && !langErrors.some((l) => /credit/i.test(l.error ?? "")) ? (
                <p>Credits for the languages that did not finish have gone back to your balance.</p>
              ) : null}
              {job.warnings.map((w, i) => (
                <p key={i}>{w}</p>
              ))}
              {job.canRetry ? (
                <Button size="sm" className="mt-1" onClick={tryAgain} disabled={busy}>
                  Try again
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    ) : null;

  const languageRow = expired ? null : (
    <div role="region" aria-label="Languages" className="relative flex items-center gap-2">
      <div
        role="group"
        aria-label="Watch and edit in"
        className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none]"
      >
        {langButton("original", null, { ready: true })}
        {job.languages.map((l) => {
          const m = languageOf(l.lang, languages.languages);
          const finishing = l.status === "done" && !l.hasOutput;
          return langButton(l.lang, m, {
            ready: l.hasOutput,
            working: l.status === "running" || finishing,
            status: l.hasOutput ? undefined : finishing ? "Finishing" : LANGUAGE_TEXT[l.status],
            changed: l.hasChanges,
          });
        })}
      </div>

      {warn}

      {/* one more language, from the dub that is already there */}
      {canAdd ? (
        <div className="relative flex-none">
          <button
            type="button"
            onClick={() => setIsAddOpen((o) => !o)}
            disabled={!isOpen}
            aria-expanded={isAddOpen}
            aria-label="Add a language"
            title={isOpen ? undefined : "Languages can be added for 24 hours after a dub. Start a new dub for more."}
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors ring-inset hover:bg-page hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus aria-hidden className="size-4" />
            <span className="hidden @lg/lines:inline">Add a language</span>
          </button>
          {isAddOpen && isOpen ? (
            <div className="absolute top-full right-0 z-30 mt-2 w-[min(360px,calc(100vw-2.5rem))] rounded-[16px] bg-white p-3 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.35)] ring-1 ring-line">
              <PanelHead
                title="Add a language"
                aside={
                  <button
                    type="button"
                    onClick={() => (setIsAddOpen(false), setAdding([]))}
                    aria-label="Close"
                    className="grid size-7 place-items-center rounded-full hover:bg-page"
                  >
                    <X aria-hidden className="size-3.5" />
                  </button>
                }
              />
              <div data-lenis-prevent className="mt-2.5 grid max-h-[240px] grid-cols-2 gap-1.5 overflow-y-auto p-0.5">
                {others.map((l) => {
                  const on = adding.includes(l.api);
                  const full = !on && adding.length >= room;
                  return (
                    <button
                      key={l.api}
                      type="button"
                      aria-pressed={on}
                      disabled={full}
                      onClick={() => setAdding((a) => (on ? a.filter((c) => c !== l.api) : [...a, l.api]))}
                      className={cn(
                        "flex items-center gap-2 rounded-[10px] px-2.5 py-1.5 text-left ring-1 transition-colors",
                        on
                          ? "bg-violet-600 text-white ring-violet-600"
                          : "bg-white ring-line hover:ring-violet-300 disabled:cursor-not-allowed disabled:opacity-45",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span lang={l.code} className={cn("block truncate text-sm", !on && "text-ink")}>
                          {l.native}
                        </span>
                        <span className={cn("block truncate text-[11px]", on ? "text-white/70" : "text-muted")}>
                          {l.name}
                        </span>
                      </span>
                      {on ? <Check aria-hidden strokeWidth={3} className="size-3 flex-none" /> : null}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-[12px] leading-snug text-muted">
                {adding.length
                  ? `${addCost.toLocaleString("en-IN")} credits: ${Math.ceil(job.durationS ?? 0)} s × ${adding.length}. Made from this dub, no new upload.`
                  : `Up to ${room} more. 1 credit per second, as for a new dub.`}
              </p>
              <Button
                size="sm"
                wide
                onClick={addLanguages}
                disabled={!adding.length || addCost > balance || busy}
                className="mt-2.5"
              >
                {addCost > balance
                  ? "Not enough credits"
                  : `Add ${adding.length || ""} ${adding.length === 1 ? "language" : "languages"}`.replace("  ", " ")}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );

  // on the right while there are no lines: how the dub stands
  const progress = (
    <div className="flex flex-col min-h-0 flex-1">
      <div className="flex flex-none items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-[15px] font-semibold text-ink">{live ? "Dubbing" : "What happened"}</h2>
        {live ? (
          <span className="inline-flex items-center gap-2 font-mono text-caption text-ink tabular-nums">
            <TalkBars h={12} />
            {pct}%
          </span>
        ) : null}
      </div>
      <div data-lenis-prevent className="px-5 py-4 min-h-0 flex-1 overflow-y-auto">
        {queueText(job) ? <p className="mb-3 text-sm text-violet-700">{queueText(job)}</p> : null}
        {job.error ? (
          <p role="alert" className="mb-2 flex items-start gap-2 text-sm text-rose-700">
            <TriangleAlert aria-hidden className="mt-0.5 size-4 flex-none" />
            {job.error}
          </p>
        ) : null}
        {langErrors.length ? (
          <ul className="mb-2 space-y-1">
            {langErrors.map((l) => (
              <li key={l.lang} className="text-[13px] leading-snug text-rose-700">
                {languageOf(l.lang, languages.languages).name}: {l.error}
              </li>
            ))}
          </ul>
        ) : null}
        {job.status === "failed" && failedLangs ? (
          <p className="mb-2 text-[13px] text-muted">
            Credits for the languages that did not finish have gone back to your balance.
          </p>
        ) : null}
        {job.canRetry ? (
          <Button size="sm" className="mb-4" onClick={tryAgain} disabled={busy}>
            Try again
          </Button>
        ) : null}
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Dub progress"
          className="sr-only"
        />
        <DubSteps job={job} stageOf={stageOf} />
        {live ? (
          <p className="mt-5 text-[13px] leading-relaxed text-muted">
            Every line shows here when the dub is ready: what was said and what the dub says, each one yours to change.
          </p>
        ) : null}
      </div>
    </div>
  );

  const side = expired ? (
    <LinesWaiting
      title="Files deleted"
      text="The files of this dub are deleted, and its lines with them. Start a new dub to make it again."
    />
  ) : hasLines ? (
    <Lines
      key={`${linesLang}-${lineVersion}`}
      jobId={id}
      rows={lines.rows}
      ready={lines.ready}
      error={lines.error}
      patch={lines.patch}
      language={{ api: linesLang!, ...languageOf(linesLang!, languages.languages) }}
      time={time}
      onSeek={seek}
      editUntil={editUntil}
      lock={
        isRerender ? (
          <p className="flex items-center gap-2 rounded-[12px] bg-amber-50 px-3 py-2.5 text-[13px] text-amber-900">
            <TalkBars h={12} />
            Voicing your changes. The new video takes this one’s place when it is ready.
          </p>
        ) : !hasLineEditor ? (
          <LineLock />
        ) : null
      }
      onVoicing={followAgain}
    />
  ) : (
    progress
  );

  const nowPlaying =
    hasLines && lines.ready ? (
      <NowPlaying
        rows={lines.rows}
        time={time}
        language={languageOf(linesLang!, languages.languages)}
        canEdit={hasLineEditor && isOpen && !isRerender}
      />
    ) : null;

  return (
    <EditorLayout
      ratio={ratio}
      bar={bar}
      stage={stage}
      timeline={timeline}
      nowPlaying={nowPlaying}
      languages={languageRow}
      side={side}
    />
  );
}
