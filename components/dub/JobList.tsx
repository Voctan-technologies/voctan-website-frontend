"use client";

import { ChevronRight, Library, LoaderCircle, Plus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ApiError, listJobs, type Job, type JobStatus } from "@/lib/api";
import { cn } from "@/lib/cn";
import { isLive, JOB_TITLE, languageOf } from "@/lib/dub";
import { dubHref, jobHref } from "@/lib/site";
import { fmtTime } from "./format";
import { useSession } from "./Session";

const PILL: Record<JobStatus, string> = {
  queued: "bg-violet-50 text-violet-800",
  running: "bg-violet-100 text-violet-800",
  done: "bg-charcoal text-white",
  partial: "bg-amber-100 text-amber-900",
  failed: "bg-rose-100 text-rose-700",
  cancelled: "bg-sunken text-muted",
  expired: "bg-sunken text-faint",
};

const day = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Every dub, newest first, a page at a time. Running ones refresh on their own. */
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
      <header className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="h-display text-h3 text-ink">My dubs</h1>
          <p className="mt-2 max-w-xl text-base leading-relaxed text-muted">
            Every dub you have made. Videos and subtitles are kept for 24 hours, then deleted.
          </p>
        </div>
        <Link
          href={dubHref}
          className="btn-charcoal inline-flex h-11 items-center gap-2 self-start rounded-full px-5 text-ui font-medium sm:self-auto"
        >
          <Plus aria-hidden className="size-4" />
          New dub
        </Link>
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
        <div className="flex flex-col items-center rounded-[24px] border border-dashed border-ink/12 bg-white/60 px-6 py-16 text-center">
          <span className="charcoal grid size-12 place-items-center rounded-2xl">
            <Library aria-hidden className="size-5" />
          </span>
          <p className="mt-4 font-medium text-ink">No dubs yet</p>
          <p className="mt-1 text-sm text-muted">Your first one shows up here as soon as it starts.</p>
        </div>
      ) : null}

      {items?.length ? (
        <ul className="divide-y divide-ink/[0.06] overflow-hidden rounded-[24px] border border-ink/[0.07] bg-white">
          {items.map((j) => (
            <li key={j.id}>
              <Link
                href={jobHref(j.id)}
                className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-sunken/60 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:px-6"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-ink">{j.title}</p>
                  <p className="mt-1 font-mono text-caption text-faint">
                    {day(j.createdAt)}
                    {j.durationS ? `, ${fmtTime(j.durationS)}` : ""}
                  </p>
                </div>
                <div className="col-span-2 row-start-2 flex flex-wrap gap-1.5 sm:col-span-1 sm:row-start-auto sm:justify-end">
                  {j.languages.map((l) => {
                    const m = languageOf(l.lang, languages.languages);
                    return (
                      <span
                        key={l.lang}
                        lang={m.code}
                        title={m.name}
                        className={cn(
                          "rounded-full px-2 py-0.5 text-caption",
                          l.status === "done" ? "bg-sunken text-ink" : "bg-sunken/60 text-faint",
                        )}
                      >
                        {m.native}
                      </span>
                    );
                  })}
                </div>
                <div className="row-start-1 flex items-center gap-2 sm:row-start-auto">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-caption font-medium whitespace-nowrap",
                      PILL[j.status],
                    )}
                  >
                    {JOB_TITLE[j.status]}
                    {j.status === "running" ? ` ${Math.round(j.progress * 100)}%` : ""}
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="size-4 text-faint transition-transform group-hover:translate-x-0.5"
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {cursor && items?.length ? (
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={more}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-ink ring-1 ring-ink/10 hover:bg-ink/[0.03] disabled:opacity-60"
          >
            {more ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            Show more
          </button>
        </div>
      ) : null}
    </div>
  );
}
