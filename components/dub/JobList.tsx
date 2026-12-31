"use client";

import {
  CircleAlert,
  Clock3,
  CloudOff,
  Hourglass,
  LoaderCircle,
  Play,
  RefreshCw,
  Search,
  VideoOff,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import { ApiError, listJobs, type Job } from "@/lib/api";
import { cn } from "@/lib/cn";
import { isLive, LANGUAGE_TEXT, languageOf } from "@/lib/dub";
import { dubHref, jobHref } from "@/lib/site";
import { fmtDays, fmtTime } from "./format";
import { useSession } from "./Session";
import { EmptyState, ErrorState, LoadingState, NoMatches } from "./States";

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

/** The dub's state on its tile: yellow while it works, green once ready, red when it stopped (as on a dub's page). */
const PILL: Record<Job["status"], { text: string; tone: string }> = {
  queued: { text: "In line", tone: "bg-white text-ink-soft" },
  running: { text: "Dubbing", tone: "bg-amber-300 text-amber-950" },
  done: { text: "Ready", tone: "bg-emerald-500 text-white" },
  partial: { text: "Partly ready", tone: "bg-emerald-100 text-emerald-900" },
  failed: { text: "Stopped", tone: "bg-rose-500 text-white" },
  cancelled: { text: "Cancelled", tone: "bg-white/15 text-white/80" },
  expired: { text: "Expired", tone: "bg-white/15 text-white/80" },
};

/**
 * Where a thumbnail would be (the API has none): a dark video tile that shows at a glance how the dub stands, its state
 * in the top corner and the video's length in the bottom one.
 */
function Thumb({ job }: { job: Job }) {
  const s = job.status;
  const ready = s === "done" || s === "partial";
  const gone = s === "expired" || s === "cancelled";
  const pct = Math.round(job.progress * 100);
  return (
    <span
      aria-hidden
      className={cn(
        "relative grid aspect-video place-items-center overflow-hidden rounded-[1.1rem]",
        gone ? "bg-ink-soft/70" : "charcoal",
      )}
    >
      {ready ? (
        <span className="grid size-12 place-items-center rounded-full bg-white text-ink shadow-soft transition-transform duration-300 group-hover:scale-110">
          <Play className="size-5 translate-x-px fill-current" />
        </span>
      ) : s === "running" ? (
        <span className="flex flex-col items-center gap-2.5">
          <span className="flex h-8 items-center gap-[3px] text-amber-300">
            {BARS.map((h, i) => (
              <i
                key={i}
                className="eq-bar block w-[3px] rounded-full bg-current"
                style={{ height: `${h * 100}%`, "--d": `${-i * 0.19}s` } as CSSProperties}
              />
            ))}
          </span>
          <span className="font-mono text-xs text-white/75 tabular-nums">{pct}%</span>
        </span>
      ) : s === "queued" ? (
        <Hourglass className="size-6 text-white/60" />
      ) : s === "failed" ? (
        <CircleAlert className="size-7 text-rose-300" />
      ) : (
        <VideoOff className="size-6 text-white/40" />
      )}

      <span className={cn("absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-xs font-semibold", PILL[s].tone)}>
        {PILL[s].text}
      </span>
      {job.durationS ? (
        <span className="absolute right-2.5 bottom-2.5 rounded-md bg-black/55 px-1.5 font-mono text-[11px] leading-[18px] text-white tabular-nums">
          {fmtTime(job.durationS)}
        </span>
      ) : null}
      {/* while it runs: how far it is, along the bottom edge */}
      {s === "running" ? (
        <span className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <span
            className="block h-full bg-amber-300 transition-[width] duration-700"
            style={{ width: `${Math.max(3, pct)}%` }}
          />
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
      return { text: "Files deleted" };
    default:
      return null;
  }
}

/** The empty list the ?state=empty sample shows (one array, so memos stay put). */
const NO_DUBS: Job[] = [];

/** The tabs over the grid, as a creator sorts their videos. */
const TABS = [
  { key: "all", label: "All", short: "All", has: () => true },
  { key: "live", label: "In progress", short: "Running", has: (j: Job) => isLive(j.status) },
  { key: "ready", label: "Ready", short: "Ready", has: (j: Job) => j.status === "done" || j.status === "partial" },
  {
    key: "attention",
    label: "Needs attention",
    short: "Attention",
    has: (j: Job) => j.status === "failed" || j.status === "partial",
  },
] as const;
type TabKey = (typeof TABS)[number]["key"];

/** Four numbers over the grid, from the dubs loaded so far. */
function Stats({ items, isAll }: { items: Job[]; isAll: boolean }) {
  const ready = items.filter((j) => j.status === "done" || j.status === "partial");
  const seconds = ready.reduce((sum, j) => sum + (j.durationS ?? 0), 0);
  const languages = new Set(ready.flatMap((j) => j.languages.filter((l) => l.status === "done").map((l) => l.lang)));
  const live = items.filter((j) => isLive(j.status)).length;
  const facts = [
    { label: "Dubs", value: `${items.length}${isAll ? "" : "+"}` },
    { label: "Minutes dubbed", value: String(Math.round(seconds / 60)) },
    { label: "Languages ready", value: String(languages.size) },
    { label: "In progress", value: String(live), isLive: live > 0 },
  ];
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
      {facts.map((f) => (
        <div key={f.label} className="card rounded-[1.25rem] px-4 py-3.5 sm:px-5">
          <dt className="flex items-center gap-2 text-caption text-muted">
            {f.isLive ? <span aria-hidden className="size-2 animate-pulse rounded-full bg-amber-400" /> : null}
            {f.label}
          </dt>
          <dd className="mt-1 font-mono text-h4 text-ink tabular-nums">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The main call on these pages: flat charcoal with the site's three voice bars. */
export function NewDubLink({ className, label = "New dub" }: { className?: string; label?: string }) {
  return (
    <ButtonLink href={dubHref} arrow className={className}>
      {label}
    </ButtonLink>
  );
}

/**
 * Every dub, newest first, a page at a time, as a creator's video library (the author, 31 December): four numbers, tabs
 * and a search, then a grid of video tiles. Running ones refresh on their own and show how far they are on the tile.
 */
export function JobList() {
  const { me, languages } = useSession();
  const [loaded, setItems] = useState<Job[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [failure, setError] = useState("");
  /* only in development: ?state=loading, error or empty holds that screen, to look at it */
  const sample = useSearchParams().get("state");
  const held = process.env.NODE_ENV === "development" ? sample : null;
  const items = held === "loading" || held === "error" ? null : held === "empty" ? NO_DUBS : loaded;
  const error = held === "error" ? "Sample error: the server did not answer." : held ? "" : failure;
  const [tab, setTab] = useState<TabKey>("all");
  const [query, setQuery] = useState("");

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

  const shown = useMemo(() => {
    const has = TABS.find((t) => t.key === tab)!.has;
    const q = query.trim().toLowerCase();
    return (items ?? []).filter((j) => has(j) && (!q || j.title.toLowerCase().includes(q)));
  }, [items, tab, query]);

  return (
    <div>
      <header className="mb-7 flex flex-wrap items-end justify-between gap-5">
        <div>
          <Title as="h1" lines={["My dubs."]} reveal={false} className="drop-in text-h2 text-ink" />
          <p className="drop-in mt-3 max-w-[32.5rem] text-pretty text-muted [animation-delay:80ms]">
            Videos are kept for {fmtDays(me.limits.retentionHours)}, then deleted.
          </p>
        </div>
        <NewDubLink />
      </header>

      {error && items === null ? (
        <ErrorState
          icon={CloudOff}
          title="Your dubs could not be loaded"
          body={error}
          action={
            <Button onClick={() => void first()} lead={<RefreshCw aria-hidden className="size-4" />}>
              Try again
            </Button>
          }
        />
      ) : null}

      {error && items !== null ? (
        <p role="alert" className="mb-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      {items === null && !error ? <LoadingState label="Loading your dubs" /> : null}

      {items?.length === 0 ? (
        <EmptyState
          title="No dubs yet"
          body="Upload one video. It comes back in the languages you pick, and shows up here as soon as it starts."
          action={<NewDubLink label="Make your first dub" />}
          className="card drop-in rounded-[28px]"
        />
      ) : null}

      {items?.length ? (
        <div className="drop-in [animation-delay:120ms]">
          <Stats items={items} isAll={!cursor} />

          {/* tabs and search, like a video library */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div
              role="tablist"
              aria-label="Show"
              className="flex gap-1 self-start overflow-x-auto rounded-full bg-white p-1 ring-1 ring-line"
            >
              {TABS.map((t) => {
                const count = items.filter(t.has).length;
                const on = t.key === tab;
                return (
                  <button
                    key={t.key}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setTab(t.key)}
                    className={cn(
                      "flex flex-none items-center gap-1.5 rounded-full px-2.5 py-1.5 sm:px-3.5 text-sm font-medium whitespace-nowrap transition-colors",
                      on ? "graphite bg-ink text-white" : "text-ink-soft hover:bg-violet-50 hover:text-ink",
                    )}
                  >
                    <span className="sm:hidden">{t.short}</span>
                    <span className="hidden sm:inline">{t.label}</span>
                    <span className={cn("font-mono text-xs tabular-nums", on ? "text-white/60" : "text-faint")}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <label className="relative flex items-center sm:w-64">
              <Search aria-hidden className="pointer-events-none absolute left-3.5 size-4 text-faint" />
              <span className="sr-only">Search your dubs</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title"
                className="h-10 w-full rounded-full bg-white pr-4 pl-10 text-sm text-ink ring-1 ring-line outline-none placeholder:text-faint focus:ring-2 focus:ring-violet-300"
              />
            </label>
          </div>

          {shown.length ? (
            <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((j) => {
                const gone = j.status === "expired" || j.status === "cancelled";
                const note = noteOf(j);
                const ready = j.languages.filter((l) => l.status === "done").length;
                return (
                  <li key={j.id}>
                    <Link
                      href={jobHref(j.id)}
                      className="group card flex h-full flex-col rounded-[1.5rem] p-2 transition-[border-color,translate] duration-300 hover:-translate-y-0.5 focus-visible:border-violet-300 focus-visible:ring-4 focus-visible:ring-violet-100 focus-visible:outline-none"
                    >
                      <Thumb job={j} />
                      <div className="flex flex-1 flex-col px-2.5 pt-3.5 pb-2">
                        <p className={cn("line-clamp-2 leading-snug font-medium", gone ? "text-muted" : "text-ink")}>
                          {j.title}
                        </p>
                        <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-caption text-muted">
                          <span>{when(j.createdAt)}</span>
                          {note ? (
                            <span className={cn("inline-flex min-w-0 items-center gap-1", note.tone)}>
                              {note.icon}
                              <span className="line-clamp-1">{note.text}</span>
                            </span>
                          ) : null}
                        </p>

                        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                          {/* each language in its own script, marked with how it went */}
                          <ul className="flex flex-wrap gap-1.5">
                            {j.languages.map((l) => {
                              const m = languageOf(l.lang, languages.languages);
                              const st = gone ? null : l.status;
                              return (
                                <li
                                  key={l.lang}
                                  title={`${m.name}: ${gone ? "files deleted" : LANGUAGE_TEXT[l.status].toLowerCase()}`}
                                  className={cn(
                                    "rounded-md bg-ink/[.045] px-2 py-0.5 text-caption",
                                    st === "done" ? "font-semibold text-ink" : "text-faint",
                                    st === "running" && "animate-pulse",
                                  )}
                                >
                                  <span lang={m.code}>{m.native}</span>
                                  <span className="sr-only">
                                    {" "}
                                    ({m.name}, {gone ? "files deleted" : LANGUAGE_TEXT[l.status].toLowerCase()})
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                          {!gone && j.languages.length ? (
                            <span className="flex-none font-mono text-xs text-muted tabular-nums">
                              {ready}/{j.languages.length} ready
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <NoMatches
              title={query.trim() ? "No matches" : "Nothing here"}
              action={
                query.trim() ? (
                  <Button variant="ghost-dark" size="sm" onClick={() => setQuery("")}>
                    Clear search
                  </Button>
                ) : (
                  <Button variant="ghost-dark" size="sm" onClick={() => setTab("all")}>
                    Show all
                  </Button>
                )
              }
              className="mt-5 rounded-[1.5rem] ring-1 ring-line ring-inset"
            />
          )}
        </div>
      ) : null}

      {cursor && items?.length ? (
        <div className="mt-6 flex justify-center">
          <Button
            variant="ghost-dark"
            size="sm"
            onClick={loadMore}
            disabled={more}
            aria-busy={more}
            lead={more ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
          >
            Show more
          </Button>
        </div>
      ) : null}
    </div>
  );
}
