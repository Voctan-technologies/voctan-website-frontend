"use client";

import { Check, ChevronDown, Copy, Library, LoaderCircle, RefreshCw, RotateCcw, TriangleAlert } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { adminListJobs, adminRetryJob, ApiError, type AdminJob, type JobStatus, type LanguageStatus } from "@/lib/api";
import { cn } from "@/lib/cn";
import { isLive, languageOf } from "@/lib/dub";
import { fmtTime } from "../format";
import { useSession } from "../Session";
import { Alert, Empty, errorText, isDenied, Loading, num, Panel, quiet, solid, Tag, when } from "./shared";

/*
  Every dub on Voctan, for support: failures first. Opening one shows what the
  owner saw next to the real cause, how long each stage took, what the AI
  services cost, and a retry for failed languages.
*/

type Filter = JobStatus | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "failed", label: "Failed" },
  { value: "partial", label: "Partial" },
  { value: "running", label: "Running" },
  { value: "queued", label: "Queued" },
  { value: "done", label: "Done" },
  { value: "cancelled", label: "Cancelled" },
  { value: "expired", label: "Expired" },
  { value: "all", label: "All" },
];

const STATUS_TEXT: Record<JobStatus, string> = {
  queued: "Queued",
  running: "Running",
  done: "Done",
  partial: "Partial",
  failed: "Failed",
  cancelled: "Cancelled",
  expired: "Expired",
};

const PILL: Record<JobStatus, string> = {
  queued: "bg-violet-50 text-violet-800",
  running: "bg-violet-100 text-violet-800",
  done: "bg-charcoal text-white",
  partial: "bg-amber-100 text-amber-900",
  failed: "bg-rose-100 text-rose-700",
  cancelled: "bg-sunken text-muted",
  expired: "bg-sunken text-faint",
};

const LANG_PILL: Record<LanguageStatus, string> = {
  queued: "bg-sunken/70 text-faint",
  running: "bg-violet-100 text-violet-800",
  done: "bg-sunken text-ink",
  failed: "bg-rose-100 text-rose-700",
  cancelled: "bg-sunken/70 text-faint",
};

const LANG_TEXT: Record<LanguageStatus, string> = {
  queued: "Queued",
  running: "Running",
  done: "Done",
  failed: "Failed",
  cancelled: "Cancelled",
};

/** Title and owner, languages, credits, made, tries, status, the chevron. */
const COLS =
  "lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1.5fr)_minmax(0,0.7fr)_minmax(0,1fr)_minmax(0,0.5fr)_minmax(0,0.8fr)_20px]";

const failedLanguages = (j: AdminJob) => j.languages.filter((l) => l.status === "failed" || l.status === "cancelled");
const canRetry = (j: AdminJob) =>
  !j.deleted && (j.status === "failed" || j.status === "partial") && failedLanguages(j).length > 0;

export function Dubs({ onDenied }: { onDenied: () => void }) {
  const { languages } = useSession();
  const [notice, setNotice] = useState("");
  const [filter, setFilter] = useState<Filter>("failed");
  const [items, setItems] = useState<AdminJob[] | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [more, setMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  const status = filter === "all" ? undefined : filter;

  // the first page for this filter; a refresh keeps the pages already loaded beyond it
  useEffect(() => {
    let alive = true;
    adminListJobs(status).then(
      (page) => {
        if (!alive) return;
        setItems((old) => {
          if (!old) return page.items;
          const ids = new Set(page.items.map((j) => j.id));
          return [...page.items, ...old.slice(page.items.length).filter((j) => !ids.has(j.id))];
        });
        setCursor((c) => c ?? page.nextCursor);
        setError("");
        setRefreshing(false);
      },
      (e) => {
        if (!alive) return;
        setRefreshing(false);
        if (isDenied(e)) onDenied();
        else setError(errorText(e, "The dubs could not be loaded."));
      },
    );
    return () => {
      alive = false;
    };
  }, [status, tick, onDenied]);

  // running and waiting dubs move on their own: look again every few seconds while any is on screen
  const anyLive = items?.some((j) => isLive(j.status)) ?? false;
  useEffect(() => {
    if (!anyLive) return;
    const t = window.setInterval(() => !document.hidden && setTick((n) => n + 1), 8000);
    return () => clearInterval(t);
  }, [anyLive]);

  const choose = (f: Filter) => {
    if (f === filter) return;
    setFilter(f);
    setItems(null);
    setCursor(null);
    setOpenId(null);
    setError("");
    setNotice("");
  };

  const refresh = () => {
    setRefreshing(true);
    setTick((n) => n + 1);
  };

  const loadMore = async () => {
    if (!cursor) return;
    setMore(true);
    try {
      const page = await adminListJobs(status, cursor);
      setItems((old) => [...(old ?? []), ...page.items.filter((j) => !old?.some((o) => o.id === j.id))]);
      setCursor(page.nextCursor);
    } catch (e) {
      setError(errorText(e, "More dubs could not be loaded."));
    } finally {
      setMore(false);
    }
  };

  /** After a retry the dub waits in the queue again; show that without dropping it from the list. */
  const retried = (id: string, langs: string[]) => {
    const j = items?.find((x) => x.id === id);
    const names = langs.map((l) => languageOf(l, languages.languages).name).join(", ");
    setNotice(
      `${names} of "${j?.title ?? "the dub"}" ${langs.length === 1 ? "is" : "are"} in the queue again. Follow it under Queued or Running.`,
    );
    setItems(
      (old) =>
        old?.map((j) =>
          j.id === id
            ? {
                ...j,
                status: "queued",
                error: null,
                errorCode: null,
                errorDetail: null,
                languages: j.languages.map((l) =>
                  langs.includes(l.lang) ? { ...l, status: "queued", error: null } : l,
                ),
              }
            : j,
        ) ?? null,
    );
  };

  const label = FILTERS.find((f) => f.value === filter)!.label.toLowerCase();

  return (
    <div>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="radiogroup" aria-label="Show dubs that are" className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const on = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => choose(f.value)}
                className={cn(
                  "h-9 rounded-full px-3.5 text-sm font-medium transition-colors",
                  on ? "bg-charcoal text-white" : "bg-white text-ink-soft ring-1 ring-ink/10 hover:text-ink",
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing || items === null}
          className={cn(quiet, "self-start")}
        >
          <RefreshCw aria-hidden className={cn("size-4", refreshing && "animate-spin")} />
          Refresh
        </button>
      </div>

      {error ? <Alert className="mb-4">{error}</Alert> : null}
      {notice ? (
        <p
          role="status"
          className="mb-4 rounded-2xl bg-violet-50 px-4 py-3 text-sm text-violet-900 ring-1 ring-violet-200"
        >
          {notice}
        </p>
      ) : null}
      {items === null && !error ? <Loading>Loading dubs</Loading> : null}

      {items?.length === 0 ? (
        <Empty icon={Library} title={filter === "all" ? "No dubs yet" : `No ${label} dubs`}>
          {filter === "failed"
            ? "Nothing has failed. Pick another filter to see the rest."
            : "Pick another filter to see the rest."}
        </Empty>
      ) : null}

      {items?.length ? (
        <div className="overflow-hidden rounded-[24px] border border-ink/[0.07] bg-white">
          <div
            aria-hidden
            className={cn(
              "hidden gap-x-4 border-b border-ink/[0.06] px-6 py-2.5 text-caption text-faint lg:grid",
              COLS,
            )}
          >
            <span>Dub and owner</span>
            <span>Languages</span>
            <span>Credits</span>
            <span>Made</span>
            <span>Tries</span>
            <span>Status</span>
          </div>
          <ul className="divide-y divide-ink/[0.06]">
            {items.map((j) => (
              <DubRow
                key={j.id}
                j={j}
                open={openId === j.id}
                onToggle={() => setOpenId((o) => (o === j.id ? null : j.id))}
                onRetried={retried}
              />
            ))}
          </ul>
        </div>
      ) : null}

      {cursor && items?.length ? (
        <div className="mt-5 flex justify-center">
          <button type="button" onClick={loadMore} disabled={more} className={cn(quiet, "h-10 px-5")}>
            {more ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            Show more
          </button>
        </div>
      ) : null}
    </div>
  );
}

// ---------- one dub ----------

function StatusPill({ j }: { j: AdminJob }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-2.5 text-caption font-medium whitespace-nowrap",
        PILL[j.status],
      )}
    >
      {STATUS_TEXT[j.status]}
      {j.status === "running" ? ` ${Math.round(j.progress * 100)}%` : ""}
    </span>
  );
}

function DubRow({
  j,
  open,
  onToggle,
  onRetried,
}: {
  j: AdminJob;
  open: boolean;
  onToggle: () => void;
  onRetried: (id: string, langs: string[]) => void;
}) {
  const { languages } = useSession();
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          "grid w-full grid-cols-[minmax(0,1fr)_auto_20px] items-center gap-x-3 gap-y-2.5 px-5 py-4 text-left transition-colors hover:bg-sunken/50 sm:px-6 lg:gap-x-4",
          COLS,
          open && "bg-sunken/50",
        )}
      >
        <div className="min-w-0">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className={cn("truncate font-medium", j.deleted ? "text-muted" : "text-ink")}>{j.title}</span>
            {j.deleted ? <Tag>Deleted</Tag> : null}
          </div>
          <p className="truncate text-sm text-muted">{j.user}</p>
        </div>

        <div className="col-span-3 row-start-2 flex flex-wrap items-center gap-1.5 lg:col-span-1 lg:row-start-auto">
          {j.languages.map((l) => {
            const m = languageOf(l.lang, languages.languages);
            return (
              <span
                key={l.lang}
                lang={m.code}
                title={`${m.name}: ${LANG_TEXT[l.status].toLowerCase()}`}
                className={cn("rounded-full px-2 py-0.5 text-caption", LANG_PILL[l.status])}
              >
                {m.native}
              </span>
            );
          })}
          <span className="text-caption text-faint tabular-nums lg:hidden">
            {num(j.creditsCharged)} cr, {when(j.createdAt)}
            {j.attempts > 1 ? `, ${j.attempts} tries` : ""}
          </span>
        </div>

        <span className="hidden font-mono text-sm text-ink tabular-nums lg:block">{num(j.creditsCharged)}</span>
        <span className="hidden text-sm text-ink-soft lg:block">{when(j.createdAt)}</span>
        <span
          className={cn("hidden font-mono text-sm tabular-nums lg:block", j.attempts > 1 ? "text-ink" : "text-faint")}
        >
          {j.attempts}
        </span>

        <span className="col-start-2 row-start-1 lg:col-start-auto lg:row-start-auto">
          <StatusPill j={j} />
        </span>

        <ChevronDown
          aria-hidden
          className={cn(
            "col-start-3 row-start-1 size-4 text-faint transition-transform lg:col-start-auto lg:row-start-auto",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? <DubDetail j={j} onRetried={onRetried} /> : null}
    </li>
  );
}

// ---------- the opened dub ----------

const STAGE_ORDER = [
  "ingest",
  "extract",
  "separate",
  "segment",
  "transcribe",
  "clone",
  "translate",
  "voice",
  "fit",
  "mix",
  "render",
];
const STAGE_LABEL: Record<string, string> = {
  ingest: "Ingest",
  extract: "Extract audio",
  separate: "Separate voice",
  segment: "Find speech",
  transcribe: "Transcribe",
  clone: "Clone voice",
  translate: "Translate",
  voice: "Speak lines",
  fit: "Fit to timing",
  mix: "Mix",
  render: "Render",
};
const stageLabel = (k: string) => STAGE_LABEL[k] ?? k;
const rank = (k: string) => {
  const i = STAGE_ORDER.indexOf(k);
  return i === -1 ? STAGE_ORDER.length : i;
};

const secs = (s: number) => (s < 1 ? `${s.toFixed(2)} s` : s < 10 ? `${s.toFixed(1)} s` : `${Math.round(s)} s`);

/** The worker's timings: whole stages ("fit") and each language's share ("fit:ta-IN"). */
function splitTimings(t: Record<string, unknown>) {
  const whole: [string, number][] = [];
  const perLang: Record<string, [string, number][]> = {};
  for (const [k, v] of Object.entries(t)) {
    if (typeof v !== "number" || !Number.isFinite(v) || v === 0) continue;
    const [stage, lang] = k.split(":");
    if (lang) (perLang[lang] ??= []).push([stage, v]);
    else whole.push([stage, v]);
  }
  const byStage = (a: [string, number], b: [string, number]) => rank(a[0]) - rank(b[0]);
  whole.sort(byStage);
  for (const l of Object.values(perLang)) l.sort(byStage);
  return { whole, perLang };
}

const PROVIDER: Record<string, string> = {
  gemini: "Gemini",
  openai: "OpenAI",
  el: "ElevenLabs",
  elevenlabs: "ElevenLabs",
};
const usd = (v: number) => `$${v > 0 && v < 0.01 ? v.toFixed(4) : v.toFixed(2)}`;

/** The worker's cost estimate as readable rows, whatever providers it names. */
function costRows(cost: Record<string, unknown>) {
  const rows: { label: string; value: string }[] = [];
  const counts = (o: Record<string, unknown>) =>
    Object.entries(o)
      .filter(([, v]) => typeof v === "number" && v !== 0)
      .map(([k, v]) => `${num(v as number)} ${k}`)
      .join(", ") || "none";
  for (const [k, v] of Object.entries(cost)) {
    if (k === "el_credits" && typeof v === "number")
      rows.push({ label: "ElevenLabs credits", value: num(Math.round(v * 10) / 10) });
    else if (typeof v === "number") rows.push({ label: k, value: num(v) });
    else if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      const name = PROVIDER[k] ?? k;
      if (typeof o.usd === "number") rows.push({ label: `${name} spend`, value: usd(o.usd) });
      for (const [m, x] of Object.entries(o)) {
        if (m === "usd") continue;
        if (x && typeof x === "object") rows.push({ label: m, value: counts(x as Record<string, unknown>) });
        else rows.push({ label: `${name} ${m}`, value: String(x) });
      }
    } else if (v !== null && v !== undefined) rows.push({ label: k, value: String(v) });
  }
  return rows;
}

function CopyId({ id }: { id: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(id);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        } catch {
          // no clipboard: the ID is selectable
        }
      }}
      className="inline-flex max-w-full items-center gap-1.5 font-mono text-caption text-ink-soft hover:text-ink"
      title="Copy the ID"
    >
      <span className="truncate select-all">{id}</span>
      {copied ? (
        <Check aria-hidden className="size-3.5 flex-none" />
      ) : (
        <Copy aria-hidden className="size-3.5 flex-none text-faint" />
      )}
    </button>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 py-1.5">
      <dt className="text-sm text-faint">{label}</dt>
      <dd className="min-w-0 text-sm text-ink">{children}</dd>
    </div>
  );
}

function DubDetail({ j, onRetried }: { j: AdminJob; onRetried: (id: string, langs: string[]) => void }) {
  const { languages } = useSession();
  const { whole, perLang } = splitTimings(j.stageTimings);
  const longest = Math.max(...whole.map(([, v]) => v), 0.001);
  const total = whole.reduce((n, [, v]) => n + v, 0);
  const cost = costRows(j.cost);
  const src = j.srcLang ? languageOf(j.srcLang, languages.languages) : null;
  const wentWrong = j.error || j.errorDetail || j.languages.some((l) => l.error);

  return (
    <div className="border-t border-ink/[0.06] bg-sunken/50 px-3 pt-3 pb-4 sm:px-6 sm:pb-6">
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-3">
          {wentWrong ? (
            <Panel
              title="What went wrong"
              aside={j.errorCode ? <span className="font-mono text-caption text-faint">{j.errorCode}</span> : null}
            >
              <dl>
                <dt className="text-sm text-faint">The owner saw</dt>
                <dd className="mt-1 text-sm text-ink">
                  {j.error ?? "No error on the dub itself; see the languages below."}
                </dd>
                <dt className="mt-4 text-sm text-faint">The real cause</dt>
                <dd className="mt-1">
                  {j.errorDetail ? (
                    <pre className="max-h-64 overflow-auto rounded-xl bg-sunken p-3 font-mono text-[12px] leading-relaxed whitespace-pre-wrap text-ink-soft select-all">
                      {j.errorDetail}
                    </pre>
                  ) : (
                    <span className="text-sm text-muted">Nothing technical was recorded.</span>
                  )}
                </dd>
              </dl>
            </Panel>
          ) : null}

          <Panel
            title="Languages"
            aside={
              <span className="font-mono text-caption text-faint tabular-nums">
                {num(j.creditsCharged)} credits charged
              </span>
            }
          >
            <ul className="divide-y divide-ink/[0.06]">
              {j.languages.map((l) => {
                const m = languageOf(l.lang, languages.languages);
                const t = perLang[l.lang];
                return (
                  <li key={l.lang} className="py-2.5 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span lang={m.code} className="font-medium text-ink">
                        {m.native}
                      </span>
                      <span className="text-sm text-muted">{m.name}</span>
                      <span className={cn("rounded-full px-2 py-0.5 text-caption", LANG_PILL[l.status])}>
                        {LANG_TEXT[l.status]}
                      </span>
                      <span className="ml-auto font-mono text-caption text-faint tabular-nums">
                        {num(l.credits)} cr
                      </span>
                    </div>
                    {l.error ? <p className="mt-1 text-sm text-rose-700">{l.error}</p> : null}
                    {t?.length ? (
                      <p className="mt-1 font-mono text-[12px] text-faint tabular-nums">
                        {t.map(([s, v]) => `${stageLabel(s).toLowerCase()} ${secs(v)}`).join(", ")}
                      </p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </Panel>

          {j.warnings.length ? (
            <Panel title="Warnings">
              <ul className="space-y-1.5">
                {j.warnings.map((w, i) => (
                  <li key={i} className="flex gap-2 text-sm text-ink-soft">
                    <TriangleAlert aria-hidden className="mt-0.5 size-4 flex-none text-amber-600" />
                    {w}
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          {canRetry(j) ? <Retry j={j} onRetried={onRetried} /> : null}
        </div>

        <div className="min-w-0 space-y-3">
          <Panel
            title="Stage timings"
            aside={
              whole.length ? (
                <span className="font-mono text-caption text-faint tabular-nums">{secs(total)} in all</span>
              ) : null
            }
          >
            {whole.length ? (
              <ul className="space-y-2">
                {whole.map(([k, v]) => (
                  <li key={k} className="grid grid-cols-[104px_minmax(0,1fr)_56px] items-center gap-3">
                    <span className="truncate text-sm text-ink-soft">{stageLabel(k)}</span>
                    <span className="h-1.5 overflow-hidden rounded-full bg-sunken">
                      <span
                        className="block h-full rounded-full bg-violet-400"
                        style={{ width: `${Math.max(2, (v / longest) * 100)}%` }}
                      />
                    </span>
                    <span className="text-right font-mono text-caption text-ink tabular-nums">{secs(v)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">The worker has not reported any yet.</p>
            )}
          </Panel>

          <Panel title="Service cost">
            {cost.length ? (
              <dl className="divide-y divide-ink/[0.06]">
                {cost.map((r) => (
                  <div key={r.label} className="flex items-baseline justify-between gap-4 py-1.5 first:pt-0 last:pb-0">
                    <dt className="text-sm text-ink-soft">{r.label}</dt>
                    <dd className="text-right font-mono text-caption text-ink tabular-nums">{r.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-muted">Nothing recorded.</p>
            )}
          </Panel>

          <Panel title="Details">
            <dl>
              <Row label="ID">
                <CopyId id={j.id} />
              </Row>
              <Row label="Owner">{j.user}</Row>
              <Row label="Video">
                {src ? `${src.name}, ` : ""}
                {j.durationS ? fmtTime(j.durationS) : "length unknown"}
                {j.voiceMode === "fromVideo" ? ", voice from the video" : ", stock voice"}
              </Row>
              <Row label="Made">{when(j.createdAt)}</Row>
              {j.startedAt ? <Row label="Started">{when(j.startedAt)}</Row> : null}
              {j.finishedAt ? <Row label="Finished">{when(j.finishedAt)}</Row> : null}
              <Row label={j.deleted ? "Deleted" : "Files kept to"}>{when(j.expiresAt)}</Row>
              {j.queuePosition !== null ? (
                <Row label="In queue">{j.queuePosition === 0 ? "next" : `${j.queuePosition} ahead`}</Row>
              ) : null}
              <Row label="Tries">{j.attempts}</Row>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}

// ---------- retry ----------

function Retry({ j, onRetried }: { j: AdminJob; onRetried: (id: string, langs: string[]) => void }) {
  const { languages } = useSession();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const langs = failedLanguages(j);
  const need = langs.reduce((n, l) => n + l.credits, 0);
  const names = langs.map((l) => languageOf(l.lang, languages.languages).name).join(", ");

  const retry = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await adminRetryJob(j.id);
      onRetried(j.id, r.langs);
    } catch (e) {
      const code = e instanceof ApiError ? e.code : "";
      setError(
        code === "INSUFFICIENT_CREDITS"
          ? `${errorText(e, "")} Give them credits on the Accounts tab, then retry.`
          : code === "JOB_EXPIRED"
            ? "The upload was already deleted (files are kept for as long as the plan says), so this dub cannot run again. Ask them to upload the video again."
            : errorText(e, "The dub could not be retried."),
      );
      setBusy(false);
    }
  };

  return (
    <section className="rounded-[20px] bg-white p-4 ring-1 ring-ink/[0.06] sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-ui font-semibold text-ink">Run it again</h3>
          <p className="mt-0.5 text-sm text-muted">
            {names} {langs.length === 1 ? "runs" : "run"} again on the worker. {num(need)} credits are taken from{" "}
            {j.user} now and come back if it fails again.
          </p>
        </div>
        {!asking ? (
          <button type="button" className={quiet} onClick={() => setAsking(true)}>
            <RotateCcw aria-hidden className="size-4" />
            Retry
          </button>
        ) : null}
      </div>
      {asking ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button type="button" disabled={busy} onClick={retry} className={solid}>
            {busy ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <RotateCcw aria-hidden className="size-4" />
            )}
            Retry {names}
          </button>
          <button type="button" className={quiet} onClick={() => setAsking(false)} disabled={busy}>
            Cancel
          </button>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="mt-3 text-sm text-rose-700">
          {error}
        </p>
      ) : null}
    </section>
  );
}
