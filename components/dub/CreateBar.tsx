"use client";

import { AudioLines, Check, Plus, RefreshCw, Upload, UserRound, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { ApiError, createJob, uploadVideo, type Job } from "@/lib/api";
import { errorMessage } from "@/lib/api-error";
import { cn } from "@/lib/cn";
import { ACCEPT, ACCEPT_ATTR, ACCEPT_EXT, creditsFor, GLOSSARY_MAX, languageOf } from "@/lib/dub";
import { TextLink } from "./auth/shared";
import { fmtBytes, fmtTime } from "./format";
import { useSession } from "./Session";

type VoiceChoice = "fromVideo" | "stock";

const VOICES: { id: VoiceChoice; label: string; text: string; icon: typeof UserRound }[] = [
  { id: "fromVideo", label: "From the video", text: "Each speaker keeps their own voice", icon: UserRound },
  { id: "stock", label: "Studio voice", text: "A natural stock voice, no copying", icon: AudioLines },
];

const SPEAKERS = [
  { value: "0", label: "Auto" },
  { value: "1", label: "1" },
  { value: "2", label: "2" },
  { value: "3", label: "3" },
  { value: "4", label: "4 or more" },
];

type Sending = { progress: number; phase: "upload" | "start" };

/** One part of the choices: a small title, something on its right, and the choice. */
function Field({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-caption">
        <p className="font-medium text-ink-soft">{title}</p>
        {aside ? <div className="text-muted">{aside}</div> : null}
      </div>
      {children}
    </div>
  );
}

/**
 * A new dub, on top of My dubs (the author, 1 January 2027: "minimal text and useful buttons only"). A slim bar to drop
 * or choose a video; once there is one it opens into the languages, the voice and Start. Starting uploads the video
 * straight to storage, starts the dub, and hands it to the list under the bar, which follows it from there.
 */
export function CreateBar({ onStarted }: { onStarted: (job: Job) => void }) {
  const { me, languages, refresh } = useSession();
  const limits = me.limits;
  const maxLangs = limits.maxLanguagesPerJob;
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  // some files (MKV, for one) play nowhere in the browser; the API still reads their length
  const [unreadable, setUnreadable] = useState(false);
  const [fileError, setFileError] = useState("");
  const [isTooLong, setIsTooLong] = useState(false);
  const [drag, setDrag] = useState(false);
  const [langs, setLangs] = useState<string[]>([]);
  const [voice, setVoice] = useState<VoiceChoice>("fromVideo");
  const [speakers, setSpeakers] = useState(0);
  const [glossary, setGlossary] = useState<string[]>([]);
  const [term, setTerm] = useState("");
  const [sending, setSending] = useState<Sending | null>(null);
  const [error, setError] = useState("");
  const [canUpgrade, setCanUpgrade] = useState(false);
  const abort = useRef<AbortController | null>(null);

  // missing while the API is older than plans: then everyone has it
  const hasGlossary = me.features?.hasGlossary !== false;

  // the preview link to the picked file is released when it changes or the page closes
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  // leaving mid-upload stops it
  useEffect(() => () => abort.current?.abort(), []);

  const pick = (f: File | undefined) => {
    if (!f || sending) return;
    setFileError("");
    setIsTooLong(false);
    setError("");
    if (!ACCEPT.includes(f.type) && !ACCEPT_EXT.test(f.name))
      return setFileError("Use an MP4, MOV, WebM, MKV or M4V video.");
    if (f.size > limits.maxUploadBytes)
      return setFileError(`This file is ${fmtBytes(f.size)}. The limit is ${fmtBytes(limits.maxUploadBytes)}.`);
    setFile(f);
    setDuration(null);
    setUnreadable(false);
    setUrl(URL.createObjectURL(f));
  };

  /** Back to the slim bar; the choices stay for the next video. */
  const clear = () => {
    setFile(null);
    setUrl("");
    setDuration(null);
    setUnreadable(false);
    setError("");
    if (input.current) input.current.value = "";
  };

  const onMeta = (v: HTMLVideoElement) => {
    const d = v.duration;
    if (!Number.isFinite(d)) return;
    if (d > limits.maxVideoSeconds + 0.5) {
      clear();
      setFileError(`This video is ${fmtTime(d)} long. The limit is ${fmtTime(limits.maxVideoSeconds)}.`);
      setIsTooLong(true);
      return;
    }
    setDuration(d);
  };

  const toggleLang = (code: string) =>
    setLangs((l) => (l.includes(code) ? l.filter((c) => c !== code) : l.length < maxLangs ? [...l, code] : l));

  const addTerm = () => {
    const t = term.trim().slice(0, 60);
    if (t && !glossary.some((g) => g.toLowerCase() === t.toLowerCase()) && glossary.length < GLOSSARY_MAX)
      setGlossary([...glossary, t]);
    setTerm("");
  };

  const balance = me.credits.balance;
  const credits = duration ? creditsFor(duration, langs.length) : 0;
  const busyFull = limits.activeJobs >= limits.maxActiveJobs;
  const missing = busyFull
    ? `${limits.activeJobs} dubs are running, the most at once.`
    : duration === null && !unreadable
      ? "Reading the video."
      : !langs.length
        ? "Pick a language."
        : credits > balance
          ? `Needs ${credits.toLocaleString("en-IN")} credits; you have ${balance.toLocaleString("en-IN")}.`
          : "";

  const start = async () => {
    if (missing || !file || sending) return;
    setError("");
    setCanUpgrade(false);
    const ctrl = new AbortController();
    abort.current = ctrl;
    setSending({ progress: 0, phase: "upload" });
    try {
      const uploadId = await uploadVideo(file, (p) => setSending((s) => (s ? { ...s, progress: p } : s)), ctrl.signal);
      setSending({ progress: 1, phase: "start" });
      const job = await createJob({
        uploadId,
        targetLangs: langs,
        ownsVideo: true,
        voice: voice === "fromVideo" ? { mode: "fromVideo", consent: true } : { mode: "stock" },
        speakers: speakers || undefined,
        glossary: hasGlossary && glossary.length ? glossary : undefined,
      });
      void refresh(); // credits are now held
      setSending(null);
      clear();
      onStarted(job);
    } catch (err) {
      setSending(null);
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (err instanceof ApiError) {
        if (err.code === "UNAUTHENTICATED") return; // the session sends them to sign in
        setError(
          err.code === "INTERNAL" && err.requestId ? `${err.message} (reference ${err.requestId})` : errorMessage(err),
        );
        setCanUpgrade((err.code === "PLAN_LIMIT" || err.code === "VIDEO_TOO_LONG") && Boolean(err.details.upgradeTo));
      } else setError("The dub could not start. Please try again.");
      // what was picked stays, so it can be fixed and tried again
    }
  };

  const stopUpload = () => {
    abort.current?.abort();
    setSending(null);
  };

  const available = languages.languages.map((l) => ({ api: l.code, ...languageOf(l.code, languages.languages) }));
  const pct = sending ? Math.round(sending.progress * 100) : 0;

  return (
    <section
      aria-label="New dub"
      onDragOver={(e) => {
        e.preventDefault();
        if (!sending) setDrag(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        pick(e.dataTransfer.files[0]);
      }}
      className={cn(
        "rounded-[24px] bg-white p-2 text-ink transition-shadow",
        drag ? "ring-2 ring-violet-400" : "ring-1 ring-line",
      )}
    >
      <input
        ref={input}
        type="file"
        accept={ACCEPT_ATTR}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => pick(e.target.files?.[0])}
      />

      {!file ? (
        /* the slim bar */
        <div
          className={cn(
            "flex flex-wrap items-center gap-x-4 gap-y-3 rounded-[18px] border-2 border-dashed px-3 py-3 transition-colors sm:px-4",
            drag ? "border-violet-400 bg-violet-50" : "border-line",
          )}
        >
          <span className="graphite grid size-10 flex-none place-items-center rounded-xl bg-ink text-white">
            <Upload aria-hidden className="size-[18px]" />
          </span>
          <div className="min-w-0 flex-1">
            {/* a phone has nothing to drop */}
            <p className="font-medium">
              <span className="sm:hidden">Add a video</span>
              <span className="hidden sm:inline">Drop a video here</span>
            </p>
            <p className="mt-0.5 hidden text-caption text-muted sm:block">
              Up to {Math.round(limits.maxVideoSeconds / 60)} minutes and {fmtBytes(limits.maxUploadBytes)}
            </p>
          </div>
          <Button size="sm" onClick={() => input.current?.click()}>
            Choose video
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 p-1 sm:p-2 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
          {/* the video, as tall as the choices beside it */}
          <div className="flex flex-col overflow-hidden rounded-[18px] bg-black text-white">
            <div className="relative aspect-video lg:aspect-auto lg:min-h-[320px] lg:flex-1">
              <video
                src={url}
                controls={!sending}
                playsInline
                preload="metadata"
                onLoadedMetadata={(e) => onMeta(e.currentTarget)}
                onError={() => setUnreadable(true)}
                className="absolute inset-0 size-full object-contain"
              />
              {unreadable ? (
                <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-white/60">
                  This browser can’t preview the file. It still uploads.
                </p>
              ) : null}
            </div>
            <div className="flex items-center gap-2 border-t border-white/10 bg-white/[0.04] py-2 pr-2 pl-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{file.name}</p>
                <p className="font-mono text-[11px] text-white/65">
                  {fmtBytes(file.size)}
                  {duration !== null ? ` · ${fmtTime(duration)}` : ""}
                </p>
              </div>
              {!sending ? (
                <>
                  <button
                    type="button"
                    onClick={() => input.current?.click()}
                    aria-label="Replace the video"
                    title="Replace the video"
                    className="grid size-9 flex-none place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <RefreshCw aria-hidden className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={clear}
                    aria-label="Remove the video"
                    title="Remove the video"
                    className="grid size-9 flex-none place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </>
              ) : null}
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-5 px-1 pb-1 lg:px-0 lg:py-2 lg:pr-2">
            {sending ? (
              /* the upload, in place of the choices */
              <div aria-live="polite" className="my-auto py-6">
                <p className="h-display text-h4">{sending.phase === "upload" ? "Uploading" : "Starting your dub"}</p>
                <div className="mt-4 flex items-center justify-between gap-3 text-caption">
                  <span className="text-muted">
                    {sending.phase === "upload"
                      ? `${fmtBytes(file.size * sending.progress)} of ${fmtBytes(file.size)}`
                      : "Checking the video and holding the credits"}
                  </span>
                  <span className="font-mono tabular-nums">{pct}%</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Upload progress"
                  className="mt-2 h-1.5 overflow-hidden rounded-full bg-violet-100"
                >
                  <div
                    className="h-full rounded-full bg-violet-500 transition-[width] duration-300"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {sending.phase === "upload" ? (
                  <Button
                    variant="ghost-dark"
                    size="sm"
                    onClick={stopUpload}
                    lead={<X aria-hidden className="size-4" />}
                    className="mt-5"
                  >
                    Cancel upload
                  </Button>
                ) : null}
              </div>
            ) : (
              <>
                <Field
                  title="Languages"
                  aside={
                    <span className={cn("font-mono tabular-nums", langs.length > 0 && "text-violet-700")}>
                      {langs.length}/{maxLangs}
                    </span>
                  }
                >
                  <div className="-mx-2 grid grid-cols-2 gap-x-1 sm:grid-cols-3">
                    {available.map((l) => {
                      const on = langs.includes(l.api);
                      const full = !on && langs.length >= maxLangs;
                      return (
                        <button
                          key={l.api}
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          disabled={full}
                          onClick={() => toggleLang(l.api)}
                          className="flex h-10 min-w-0 items-center gap-2.5 rounded-[10px] px-2 text-left transition-colors hover:bg-page disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "grid size-[18px] flex-none place-items-center rounded-[5px] transition-colors",
                              on ? "bg-violet-600 text-white" : "ring-[1.5px] ring-ink/30 ring-inset",
                            )}
                          >
                            {on ? <Check strokeWidth={3.5} className="size-3" /> : null}
                          </span>
                          {/* in its own script, and in English for everyone who can't read that script */}
                          <span className="flex min-w-0 items-baseline gap-1.5">
                            <span
                              lang={l.code}
                              className={cn("flex-none text-[15px]", on ? "font-medium text-ink" : "text-ink-soft")}
                            >
                              {l.native}
                            </span>
                            {l.name !== l.native ? (
                              <span className="truncate text-[12px] text-muted">{l.name}</span>
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Field>

                <Field title="Voice">
                  <div role="radiogroup" aria-label="Voice" className="grid gap-2 sm:grid-cols-2">
                    {VOICES.map((v) => {
                      const on = voice === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setVoice(v.id)}
                          className={cn(
                            "flex items-center gap-3 rounded-[14px] px-3 py-2.5 text-left ring-1 transition-colors ring-inset",
                            on ? "bg-violet-50 ring-violet-400" : "ring-line hover:bg-page",
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              "grid size-9 flex-none place-items-center rounded-full transition-colors",
                              on ? "bg-violet-600 text-white" : "bg-page text-ink-soft",
                            )}
                          >
                            <v.icon className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium">{v.label}</span>
                            <span className="block text-[12px] leading-snug text-muted">{v.text}</span>
                          </span>
                          <span
                            aria-hidden
                            className={cn(
                              "grid size-4 flex-none place-items-center rounded-full ring-2 ring-inset",
                              on ? "ring-violet-600" : "ring-ink/25",
                            )}
                          >
                            {on ? <span className="size-2 rounded-full bg-violet-600" /> : null}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </Field>

                <div className="grid gap-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-4">
                  <Field title="Speakers">
                    <Select
                      label="How many people speak"
                      value={String(speakers)}
                      onChange={(v) => setSpeakers(Number(v))}
                      options={SPEAKERS}
                      className="h-10 w-full min-w-32 rounded-[12px] bg-page px-3.5 text-sm font-medium text-ink ring-1 ring-line"
                    />
                  </Field>
                  <Field title="Words to keep" aside="Never translated">
                    {hasGlossary ? (
                      <>
                        <div className="flex gap-1.5">
                          <label htmlFor="keep" className="sr-only">
                            A word to keep as it is
                          </label>
                          <input
                            id="keep"
                            value={term}
                            maxLength={60}
                            onChange={(e) => setTerm(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addTerm();
                              }
                            }}
                            placeholder="A name or a brand"
                            className="h-10 w-0 min-w-0 flex-1 rounded-[12px] bg-page px-3.5 text-sm text-ink ring-1 ring-line outline-none placeholder:text-faint focus:ring-2 focus:ring-violet-300"
                          />
                          <button
                            type="button"
                            onClick={addTerm}
                            disabled={!term.trim()}
                            aria-label="Add the word"
                            className="grid size-10 flex-none place-items-center rounded-[12px] bg-ink text-white transition-opacity disabled:opacity-25"
                          >
                            <Plus aria-hidden className="size-4" />
                          </button>
                        </div>
                        {glossary.length ? (
                          <ul className="mt-2 flex flex-wrap gap-1.5">
                            {glossary.map((g) => (
                              <li
                                key={g}
                                className="inline-flex h-7 items-center gap-0.5 rounded-full bg-violet-100 pr-0.5 pl-2.5 text-[13px] text-violet-700"
                              >
                                {g}
                                <button
                                  type="button"
                                  aria-label={`Remove ${g}`}
                                  onClick={() => setGlossary(glossary.filter((x) => x !== g))}
                                  className="grid size-6 place-items-center rounded-full hover:bg-white"
                                >
                                  <X aria-hidden className="size-3" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </>
                    ) : (
                      <p className="flex h-10 items-center gap-2 text-sm text-ink-soft">
                        Comes with Creator. <TextLink href="/pricing">See the plans</TextLink>
                      </p>
                    )}
                  </Field>
                </div>

                {/* the price and Start, at the foot */}
                <div className="mt-auto">
                  <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-3 border-t border-line pt-4">
                    <p aria-live="polite" className="mr-auto text-[13px] text-ink-soft">
                      {missing || "Ready to start."}
                    </p>
                    <p className="flex items-baseline gap-1.5">
                      <span
                        className={cn(
                          "font-mono text-h4 leading-none tabular-nums",
                          credits > balance && "text-rose-600",
                        )}
                      >
                        {credits.toLocaleString("en-IN")}
                      </span>
                      <span className="text-[12px] text-muted">credits</span>
                    </p>
                    <Button arrow onClick={start} disabled={Boolean(missing)}>
                      Start dubbing
                    </Button>
                  </div>
                  {error ? (
                    <p role="alert" className="mt-3 rounded-[12px] bg-rose-50 px-3 py-2.5 text-[13px] text-rose-700">
                      {error}
                      {canUpgrade ? (
                        <>
                          {" "}
                          <TextLink href="/pricing">See the plans</TextLink>
                        </>
                      ) : null}
                    </p>
                  ) : null}
                  {/* the API keeps these exact words with the dub, as the record of what was agreed to. Both versions
                      share one spot, the other one hidden, so switching the voice never changes the height */}
                  <div className="mt-3 grid text-[11px] leading-snug text-muted">
                    <p
                      aria-hidden={voice !== "fromVideo"}
                      className={cn("col-start-1 row-start-1", voice !== "fromVideo" && "invisible")}
                    >
                      By starting, you confirm: “{languages.consent.ownsVideo}” And: “{languages.consent.voiceFromVideo}
                      ”
                    </p>
                    <p
                      aria-hidden={voice === "fromVideo"}
                      className={cn("col-start-1 row-start-1", voice === "fromVideo" && "invisible")}
                    >
                      By starting, you confirm: “{languages.consent.ownsVideo}”
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {fileError ? (
        <p role="alert" className="mx-2 mt-2 mb-1 rounded-[12px] bg-rose-50 px-3 py-2.5 text-[13px] text-rose-700">
          {fileError}
          {/* every paid plan takes longer videos than Free */}
          {isTooLong && me.plan?.id === "free" ? (
            <>
              {" "}
              <TextLink href="/pricing">See the plans</TextLink>
            </>
          ) : null}
        </p>
      ) : null}
    </section>
  );
}
