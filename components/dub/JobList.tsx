"use client";

import {
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock3,
  Hourglass,
  Library,
  LoaderCircle,
  Play,
  VideoOff,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Title } from "@/components/ui/Section";
import { ApiError, listJobs, type Job } from "@/lib/api";
import { cn } from "@/lib/cn";
import { isLive, JOB_TITLE, LANGUAGE_TEXT, languageOf } from "@/lib/dub";
import { dubHref, jobHref } from "@/lib/site";
import { fmtTime } from "./format";
import { useSession } from "./Session";
import { JOB_TONE, Status } from "./Status";

/** "Today, 9:17 pm", "Yesterday, 3:06 pm", or "8 Dec, 1:06 am" further back. */
function when(iso: string) {
  const d = new Date(iso);
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 86_400_000);
  const date =
    days === 0 ? "Today" : days === 1 ? "Yesterday" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return `${date}, ${time}`;
}

/** How long until the files are deleted: "29 days", "20 h" or "35 min"; null once they are gone. */
function left(iso: string) {
  const ms = Date.parse(iso) - Date.now();
  if (!(ms > 0)) return null;
  if (ms >= 48 * 3_600_000) return `${Math.floor(ms / 86_400_000)} days`;
  return ms >= 3_600_000 ? `${Math.floor(ms / 3_600_000)} h` : `${Math.max(1, Math.ceil(ms / 60_000))} min`;
}

const BARS = [0.45, 0.8, 1, 0.6, 0.9, 0.5];

/**
 * Where a thumbnail would be (the API has none): a tile that shows at a glance
 * how the dub stands, with the video's length in the corner.
 */
function Thumb({ job }: { job: Job }) {
  const s = job.status;
  const ready = s === "done" || s === "partial";
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid aspect-video w-28 flex-none place-items-center overflow-hidden rounded-2xl sm:w-32",
        ready || s === "running" ? "bg-violet-100" : s === "failed" ? "bg-rose-50" : "bg-sunken",
      )}
    >
      {ready ? (
        <span className="grid size-7 place-items-center rounded-full bg-white text-violet-700 sm:size-9 shadow-[0_1px_2px_rgb(31_30_38/0.08)] transition-transform duration-300 group-hover:scale-110">
          <Play className="size-3.5 translate-x-px fill-current sm:size-4" />
        </span>
      ) : s === "running" ? (
        <span className="flex h-7 items-center gap-[3px] text-violet-400">
          {BARS.map((h, i) => (
            <i
              key={i}
              className="eq-bar block w-[3px] rounded-full bg-current"
              style={{ height: `${h * 100}%`, "--d": `${-i * 0.19}s` } as CSSProperties}
            />
          ))}
        </span>
      ) : s === "queued" ? (
        <Hourglass className="size-5 text-faint" />
      ) : s === "failed" ? (
        <CircleAlert className="size-5 text-rose-500" />
      ) : (
        <VideoOff className="size-5 text-faint" />
      )}
      {job.durationS ? (
        <span className="absolute right-1.5 bottom-1.5 rounded-md bg-white px-1.5 font-mono text-[11px] leading-[18px] text-ink-soft tabular-nums">
          {fmtTime(job.durationS)}
        </span>
      ) : null}
    </span>
  );
}

/** One more fact beside the date, when there is something worth knowing. */
function noteOf(job: Job): { icon?: ReactNode; text: string; tone?: string } | null {
  switch (job.status) {
    case "done":
    case "partial": {
      const t = left(job.expiresAt);
      return { icon: <Clock3 aria-hidden className="size-3.5" />, text: t ? `Files deleted in ${t}` : "Files deleted" };
    }
    case "queued":
      return { text: job.queuePosition ? `Number ${job.queuePosition} in line` : "Starting soon" };
    case "failed":
      return job.error ? { text: job.error, tone: "text-rose-700" } : null;
    case "expired":
      return { text: "Files deleted after 30 days" };
    default:
      return null;
  }
}

/** The dub's state as a dot and a word, with a thin progress line while it runs. */
function JobState({ job }: { job: Job }) {
  const pct = Math.round(job.progress * 100);
  return (
    <div className="flex flex-col items-start gap-2">
      <Status tone={JOB_TONE[job.status]}>
        {JOB_TITLE[job.status]}
        {job.status === "running" ? <span className="font-mono tabular-nums">{pct}%</span> : null}
      </Status>
      {isLive(job.status) ? (
        <span aria-hidden className="block h-1 w-24 overflow-hidden rounded-full bg-violet-100">
          <span
            className="block h-full rounded-full bg-violet-400 transition-[width] duration-700"
            style={{ width: `${job.status === "running" ? Math.max(4, pct) : 0}%` }}
          />
        </span>
      ) : null}
    </div>
  );
}

/** The main call on these pages: flat charcoal with the site's round arrow tile. */
export function NewDubLink({ className, label = "New dub" }: { className?: string; label?: string }) {
  return (
    <Link
      href={dubHref}
      className={cn(
        "group inline-flex h-11 items-center gap-2 rounded-full bg-charcoal pr-1.5 pl-5 text-base font-medium whitespace-nowrap text-white transition-colors hover:bg-charcoal-up",
        className,
      )}
    >
      {label}
      <span className="ml-1 grid size-8 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45">
        <ArrowUpRight aria-hidden strokeWidth={2.2} className="size-4" />
      </span>
    </Link>
  );
}

/**
 * Every dub, newest first, a page at a time, on one white card. Running ones
 * refresh on their own and show a thin progress line.
 */
export function JobList() {
  const { languages } = useSession();
  const [items, setItems] = useState<Job[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [error, setError] = useState("");

  const first = useCallback(
    () =>
      listJobs().then(
        (page) => {
          // keep the pages already loaded beyond the first
          setItems((old) => {
            if (!old) return page.items;
            const ids = new Set(page.items.map((j) => j.id));
            return [...page.items, ...old.slice(page.items.length).filter((j) => !ids.has(j.id))];
          });
          setCursor((c) => c ?? page.nextCursor);
          setError("");
        },
        (e) => setError(e instanceof ApiError ? e.message : "Your dubs could not be loaded."),
      ),
    [],
  );

  useEffect(() => {
    void first();
  }, [first]);

  const anyLive = items?.some((j) => isLive(j.status)) ?? false;
  useEffect(() => {
    if (!anyLive) return;
    const t = window.setInterval(() => void first(), 5000);
    return () => clearInterval(t);
  }, [anyLive, first]);

  const loadMore = async () => {
    if (!cursor) return;
    setMore(true);
    try {
      const page = await listJobs(cursor);
      setItems((old) => [...(old ?? []), ...page.items.filter((j) => !old?.some((o) => o.id === j.id))]);
      setCursor(page.nextCursor);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "More dubs could not be loaded.");
    } finally {
      setMore(false);
    }
  };

  return (
    <div>
      <header className="mb-8 flex flex-col gap-6 sm:mb-10 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Title as="h1" lines={["My dubs."]} reveal={false} className="drop-in text-hero text-ink" />
          <p className="drop-in mt-5 max-w-[520px] text-intro text-pretty text-ink-soft [animation-delay:80ms]">
            Every dub you have made. Videos and subtitles are kept for 30 days, then deleted.
          </p>
        </div>
        <NewDubLink className="self-start lg:self-auto" />
      </header>

      {error ? (
        <p role="alert" className="mb-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      {items === null && !error ? (
        <div role="status" className="flex items-center justify-center gap-2.5 py-24 text-sm text-muted">
          <LoaderCircle aria-hidden className="size-4 animate-spin" />
          Loading your dubs
        </div>
      ) : null}

      {items?.length === 0 ? (
        <div className="drop-in flex flex-col items-center rounded-[28px] border border-dashed border-line bg-white px-6 py-16 text-center">
          <span className="grid size-12 place-items-center rounded-2xl bg-violet-100 text-violet-700">
            <Library aria-hidden className="size-5" />
          </span>
          <p className="mt-5 h-display text-h4 text-ink">No dubs yet</p>
          <p className="mt-2 text-sm text-muted">Your first one shows up here as soon as it starts.</p>
          <NewDubLink className="mt-6" />
        </div>
      ) : null}

      {items?.length ? (
        <ul className="drop-in space-y-3 [animation-delay:120ms]">
          {items.map((j) => {
            const gone = j.status === "expired" || j.status === "cancelled";
            const note = noteOf(j);
            return (
              <li key={j.id}>
                <Link
                  href={jobHref(j.id)}
                  className="group grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-4 gap-y-3 rounded-[24px] border border-line bg-white p-3 shadow-[0_1px_2px_rgb(31_30_38/0.04)] transition-colors hover:border-violet-300 focus-visible:border-violet-300 focus-visible:ring-4 focus-visible:ring-violet-100 focus-visible:outline-none sm:gap-x-5 sm:pr-5 xl:grid-cols-[auto_minmax(0,1fr)_auto_8.5rem_auto] xl:items-center"
                >
                  <Thumb job={j} />

                  <div className="min-w-0 sm:pt-1 xl:pt-0">
                    <p
                      className={cn(
                        "line-clamp-2 leading-snug font-medium xl:line-clamp-1",
                        gone ? "text-muted" : "text-ink",
                      )}
                    >
                      {j.title}
                    </p>
                    <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-caption text-muted">
                      <span>{when(j.createdAt)}</span>
                      {note ? (
                        <span className={cn("inline-flex min-w-0 items-center gap-1", note.tone)}>
                          {note.icon}
                          <span className="xl:truncate">{note.text}</span>
                        </span>
                      ) : null}
                    </p>
                    {/* phones and tablets: the state under the title; wide screens: its own column */}
                    <div className="mt-2.5 xl:hidden">
                      <JobState job={j} />
                    </div>
                  </div>

                  {/* each language in its own script, marked with how it went */}
                  <ul className="col-start-2 flex flex-wrap gap-1.5 xl:col-start-auto xl:max-w-[260px] xl:justify-end">
                    {j.languages.map((l) => {
                      const m = languageOf(l.lang, languages.languages);
                      const st = gone ? null : l.status;
                      return (
                        <li
                          key={l.lang}
                          title={`${m.name}: ${gone ? "files deleted" : LANGUAGE_TEXT[l.status].toLowerCase()}`}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-caption",
                            st === "done"
                              ? "bg-violet-100 text-violet-700"
                              : st === "failed"
                                ? "bg-rose-50 text-rose-700"
                                : st === "running"
                                  ? "border border-violet-300 text-violet-700"
                                  : "border border-line text-faint",
                          )}
                        >
                          {st === "done" ? <Check aria-hidden strokeWidth={3} className="size-3" /> : null}
                          {st === "failed" ? <X aria-hidden strokeWidth={3} className="size-3" /> : null}
                          {st === "running" ? (
                            <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-violet-400" />
                          ) : null}
                          <span lang={m.code}>{m.native}</span>
                          <span className="sr-only">
                            {" "}
                            ({m.name}, {gone ? "files deleted" : LANGUAGE_TEXT[l.status].toLowerCase()})
                          </span>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="hidden xl:block">
                    <JobState job={j} />
                  </div>

                  <span
                    aria-hidden
                    className="hidden size-9 place-items-center rounded-full border border-line text-ink-soft transition-colors group-hover:border-transparent group-hover:bg-violet-100 group-hover:text-violet-700 xl:grid"
                  >
                    <ArrowUpRight strokeWidth={2.2} className="size-4" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}

      {cursor && items?.length ? (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={more}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-5 text-ui font-medium text-ink transition-colors hover:border-ink/25 disabled:opacity-60"
          >
            {more ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            Show more
          </button>
        </div>
      ) : null}
    </div>
  );
}
