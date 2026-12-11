"use client";

import {
  ArrowUpRight,
  AudioLines,
  Check,
  Clapperboard,
  Info,
  Plus,
  Presentation,
  Radio,
  RefreshCw,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ACCEPT, ACCEPT_ATTR, ACCEPT_EXT, creditsFor, GLOSSARY_MAX, languageOf } from "@/lib/dub";
import { fmtBytes, fmtTime } from "./format";
import { useSession } from "./Session";

/** "profile" (a saved voice) is not in the API yet; it shows as coming soon. */
type VoiceChoice = "fromVideo" | "profile" | "stock";

/** What the form hands over to start a dub. Language codes are the API's ("ta-IN"). */
export type DubRequest = {
  file: File;
  /** null when this browser cannot read the file's length; the API reads it either way. */
  durationS: number | null;
  langs: string[];
  voice: { mode: "stock" } | { mode: "fromVideo"; consent: true };
  glossary: string[];
};

const MODES = [
  {
    id: "video",
    label: "Video",
    text: "Upload a recorded video and get it back dubbed.",
    icon: Clapperboard,
    ready: true,
  },
  { id: "stream", label: "Live stream", text: "Dub a stream while you are live.", icon: Radio, ready: false },
  { id: "class", label: "Live class", text: "Dub a class or a talk in real time.", icon: Presentation, ready: false },
];

const VOICES: { id: VoiceChoice; label: string; text: string; icon: typeof UserRound; ready: boolean }[] = [
  {
    id: "fromVideo",
    label: "Voice from this video",
    text: "We copy each speaker’s voice, so the dub sounds like them.",
    icon: UserRound,
    ready: true,
  },
  {
    id: "stock",
    label: "Studio voice",
    text: "A natural stock voice. No one’s voice is copied.",
    icon: AudioLines,
    ready: true,
  },
  {
    id: "profile",
    label: "Saved voice",
    text: "A voice you copied before, used again.",
    icon: AudioLines,
    ready: false,
  },
];

type StepState = "done" | "current" | "next";

/**
 * One step of the form: the title, what to do in a line under it, and the
 * step to do now outlined in violet. A finished step gets a dark tick.
 */
function Step({
  n,
  title,
  hint,
  state,
  aside,
  children,
}: {
  n: number;
  title: string;
  hint: string;
  state: StepState;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={`step-${n}`}
      className={cn(
        "rounded-[24px] border bg-white p-5 transition-[border-color,box-shadow] sm:p-6",
        state === "current" ? "border-violet-300 shadow-[0_24px_60px_-40px_rgb(93_96_162/0.6)]" : "border-ink/[0.07]",
      )}
    >
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h2 id={`step-${n}`} className="h-display text-title text-ink">
            {title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">{hint}</p>
        </div>
        <div className="flex flex-none items-center gap-2.5 text-sm text-faint">
          {aside}
          {state === "done" ? (
            <span className="violet grid size-7 place-items-center rounded-full">
              <Check aria-label="Done" strokeWidth={3} className="size-3.5" />
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Tick({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-soft">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid size-5 flex-none place-items-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
          checked ? "border-violet-600 bg-violet-600 text-white" : "border-violet-300 bg-white",
        )}
      >
        {checked ? <Check strokeWidth={3} className="size-3.5" /> : null}
      </span>
      <span>{children}</span>
    </label>
  );
}

/** A line of the summary, ticked once that part of the dub is set. */
function Row({ label, done, children }: { label: string; done: boolean; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="flex flex-none items-center gap-2.5 text-sm whitespace-nowrap text-ink-soft">
        <span
          aria-hidden
          className={cn(
            "grid size-5 place-items-center rounded-full transition-colors",
            done ? "violet" : "border-[1.5px] border-dashed border-violet-300",
          )}
        >
          {done ? <Check strokeWidth={3} className="size-3" /> : null}
        </span>
        {label}
      </dt>
      <dd className="text-right text-sm font-medium text-ink">{children}</dd>
    </div>
  );
}

/**
 * The "new dub" form: mode, video, languages, voice, sound and words, with a
 * summary beside it that prices the dub and starts it.
 */
export function NewDubForm({ onStart }: { onStart: (req: DubRequest) => void }) {
  const { me, languages } = useSession();
  const limits = me.limits;
  const maxLangs = limits.maxLanguagesPerJob;
  const minutes = Math.round(limits.maxVideoSeconds / 60);
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  // some files (MKV, for one) play nowhere in the browser; the API still reads their length
  const [unreadable, setUnreadable] = useState(false);
  const [fileError, setFileError] = useState("");
  const [drag, setDrag] = useState(false);
  const [langs, setLangs] = useState<string[]>([]);
  const [voice, setVoice] = useState<VoiceChoice>("fromVideo");
  const [consent, setConsent] = useState(false);
  const [glossary, setGlossary] = useState<string[]>([]);
  const [term, setTerm] = useState("");

  // the preview link to the picked file is released when it changes or the form goes away
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const pick = (f: File | undefined) => {
    if (!f) return;
    setFileError("");
    if (!ACCEPT.includes(f.type) && !ACCEPT_EXT.test(f.name))
      return setFileError("Use an MP4, MOV, WebM, MKV or M4V video.");
    if (f.size > limits.maxUploadBytes)
      return setFileError(`This file is ${fmtBytes(f.size)}. The limit is ${fmtBytes(limits.maxUploadBytes)}.`);
    setFile(f);
    setDuration(null);
    setUnreadable(false);
    setUrl(URL.createObjectURL(f));
  };

  const clear = () => {
    setFile(null);
    setUrl("");
    setDuration(null);
    setUnreadable(false);
    if (input.current) input.current.value = "";
  };

  const onMeta = (v: HTMLVideoElement) => {
    const d = v.duration;
    if (!Number.isFinite(d)) return;
    if (d > limits.maxVideoSeconds + 0.5) {
      setFileError(`This video is ${fmtTime(d)} long. The limit is ${fmtTime(limits.maxVideoSeconds)}.`);
      clear();
      return;
    }
    setDuration(d);
    v.currentTime = Math.min(1, d / 10); // show a frame, not a black first one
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
    ? `You have ${limits.activeJobs} dubs running, the most at once. Start this one when one of them ends.`
    : !file
      ? "Add a video to start."
      : duration === null && !unreadable
        ? "Reading the video."
        : !langs.length
          ? "Pick at least one language."
          : voice === "fromVideo" && !consent
            ? "Tick the voice permission."
            : credits > balance
              ? `This dub needs ${credits.toLocaleString("en-IN")} credits; you have ${balance.toLocaleString("en-IN")}.`
              : "";

  const start = () => {
    if (missing || !file || voice === "profile") return;
    onStart({
      file,
      durationS: duration,
      langs,
      voice: voice === "fromVideo" ? { mode: "fromVideo", consent: true } : { mode: "stock" },
      glossary,
    });
  };

  // where the form stands: each step is done, the one to do now, or still ahead
  const videoDone = Boolean(file) && (duration !== null || unreadable);
  const langsDone = langs.length > 0;
  const voiceDone = voice === "stock" || (voice === "fromVideo" && consent);
  const current = !videoDone ? 1 : !langsDone ? 2 : !voiceDone ? 3 : 0;
  const stateOf = (n: number, done: boolean): StepState => (done ? "done" : n === current ? "current" : "next");

  const available = languages.languages.map((l) => ({ api: l.code, ...languageOf(l.code, languages.languages) }));
  const chosen = available.filter((l) => langs.includes(l.api));

  return (
    <div className="space-y-7">
      {/* what to dub: a tab bar, so it does not read as another step */}
      <div
        role="radiogroup"
        aria-label="What to dub"
        className="flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full bg-white p-1 sm:gap-1 sm:p-1.5 ring-1 ring-ink/[0.07] [scrollbar-width:none]"
      >
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={m.ready}
            disabled={!m.ready}
            title={m.text}
            className={cn(
              "inline-flex h-10 flex-none items-center gap-1.5 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors sm:gap-2 sm:px-4",
              m.ready ? "violet" : "cursor-not-allowed text-faint",
            )}
          >
            <m.icon aria-hidden className="hidden size-4 sm:block" />
            {m.label}
            {!m.ready ? (
              <span className="rounded-full bg-ink/[0.06] px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] uppercase">
                Soon
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          {/* 1. video */}
          <Step
            n={1}
            title="Your video"
            hint={`The recorded video you want to dub. Up to ${minutes} minutes and ${fmtBytes(limits.maxUploadBytes)}.`}
            state={stateOf(1, videoDone)}
          >
            {file ? (
              <div className="violet-wash flex flex-col gap-4 rounded-[20px] border border-violet-200 p-3 sm:flex-row sm:items-center">
                <video
                  src={url}
                  muted
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => onMeta(e.currentTarget)}
                  onError={() => setUnreadable(true)}
                  className="aspect-video w-full flex-none rounded-xl bg-violet-100 object-cover sm:w-44"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{file.name}</p>
                  <p className="mt-1 font-mono text-caption text-muted">
                    {fmtBytes(file.size)}
                    <span className="mx-2 text-violet-300">|</span>
                    {duration !== null ? fmtTime(duration) : unreadable ? "length checked on upload" : "reading length"}
                  </p>
                  {unreadable ? (
                    <p className="mt-1.5 text-caption leading-snug text-muted">
                      This browser cannot preview the file. It still uploads; we read its length and price it then.
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => input.current?.click()}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-medium text-ink ring-1 ring-violet-200 transition-colors hover:bg-violet-50"
                  >
                    <RefreshCw aria-hidden className="size-3.5" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={clear}
                    aria-label="Remove video"
                    className="grid size-9 place-items-center rounded-full bg-white text-ink-soft ring-1 ring-violet-200 transition-colors hover:bg-violet-50 hover:text-ink"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                role="button"
                tabIndex={0}
                aria-label="Choose a video, or drop it here"
                onClick={() => input.current?.click()}
                onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), input.current?.click())}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDrag(true);
                }}
                onDragLeave={() => setDrag(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDrag(false);
                  pick(e.dataTransfer.files[0]);
                }}
                className={cn(
                  "violet-wash group relative isolate flex cursor-pointer flex-col items-center overflow-hidden rounded-[20px] border-2 border-dashed px-6 py-10 text-center transition-colors focus-visible:ring-4 focus-visible:ring-violet-200 focus-visible:outline-none sm:py-12",
                  drag ? "border-violet-500 bg-violet-50" : "border-violet-300 hover:border-violet-400",
                )}
              >
                <span aria-hidden className="ring-lines pointer-events-none absolute inset-0 -z-10" />
                <span className="violet grid size-12 place-items-center rounded-2xl transition-transform duration-300 group-hover:-translate-y-0.5">
                  <Upload aria-hidden className="size-5" />
                </span>
                <p className="mt-4 font-medium text-ink">Drop a video here, or choose a file</p>
                <p className="mt-1 text-sm text-muted">
                  MP4, MOV, WebM, MKV or M4V. Up to {minutes} minutes and {fmtBytes(limits.maxUploadBytes)}.
                </p>
              </div>
            )}
            <input
              ref={input}
              type="file"
              accept={ACCEPT_ATTR}
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => pick(e.target.files?.[0])}
            />
            {fileError ? (
              <p role="alert" className="mt-3 text-sm text-rose-600">
                {fileError}
              </p>
            ) : null}
          </Step>

          {/* 2. languages */}
          <Step
            n={2}
            title="Languages"
            hint={`Pick up to ${maxLangs} to dub into. You don't need to tell us what the video is in; we work that out.`}
            state={stateOf(2, langsDone)}
            aside={
              <span className={cn("font-mono tabular-nums", langs.length > 0 && "text-ink")}>
                {langs.length} of {maxLangs}
              </span>
            }
          >
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
              {available.map((l) => {
                const on = langs.includes(l.api);
                const full = !on && langs.length >= maxLangs;
                return (
                  <button
                    key={l.api}
                    type="button"
                    aria-pressed={on}
                    disabled={full}
                    onClick={() => toggleLang(l.api)}
                    className={cn(
                      "relative flex flex-col items-start rounded-2xl border px-3.5 py-3 text-left transition-colors",
                      on
                        ? "violet border-transparent"
                        : "border-ink/10 bg-white text-ink hover:border-violet-300 hover:bg-violet-50/50 disabled:cursor-not-allowed disabled:opacity-45",
                    )}
                  >
                    <span lang={l.code} className="text-lead leading-tight">
                      {l.native}
                    </span>
                    <span className={cn("mt-0.5 text-caption", on ? "text-white/80" : "text-faint")}>{l.name}</span>
                    {on ? (
                      <span className="absolute top-2.5 right-2.5 grid size-4.5 place-items-center rounded-full bg-white text-violet-600">
                        <Check strokeWidth={3} className="size-3" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Step>

          {/* 3. voice */}
          <Step n={3} title="Voice" hint="Whose voice speaks the dub." state={stateOf(3, voiceDone)}>
            <div role="radiogroup" aria-label="Voice" className="space-y-2.5">
              {VOICES.map((v) => {
                const on = voice === v.id;
                return (
                  <div
                    key={v.id}
                    className={cn(
                      "overflow-hidden rounded-2xl border transition-colors",
                      !v.ready
                        ? "border-dashed border-ink/12"
                        : on
                          ? "border-violet-300 bg-violet-50 shadow-[0_18px_40px_-30px_rgb(93_96_162/0.6)]"
                          : "border-ink/10",
                    )}
                  >
                    <label
                      className={cn(
                        "relative flex items-start gap-3.5 p-4",
                        v.ready ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                        v.ready && !on && "hover:bg-ink/[0.02]",
                      )}
                    >
                      <input
                        type="radio"
                        name="voice"
                        value={v.id}
                        checked={on}
                        disabled={!v.ready}
                        onChange={() => setVoice(v.id)}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden
                        className={cn(
                          "mt-0.5 grid size-5 flex-none place-items-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
                          on ? "border-violet-600" : "border-ink/20",
                        )}
                      >
                        {on ? <span className="size-2.5 rounded-full bg-violet-600" /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <v.icon aria-hidden className={cn("size-4", on ? "text-violet-600" : "text-ink-soft")} />
                          <span className="font-medium text-ink">{v.label}</span>
                          {!v.ready ? (
                            <span className="rounded-full bg-ink/[0.06] px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-faint uppercase">
                              Soon
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-1 block text-sm leading-snug text-muted">{v.text}</span>
                      </span>
                    </label>
                    {on && v.id === "fromVideo" ? (
                      <div className="border-t border-violet-200 px-4 py-3.5 sm:pl-[3.25rem]">
                        <Tick checked={consent} onChange={setConsent}>
                          {languages.consent.voiceFromVideo}
                        </Tick>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Step>

          {/* 4. words */}
          <Step
            n={4}
            title="Words to keep"
            hint="Names of people, brands or your channel, kept as they are and never translated."
            state={glossary.length ? "done" : "next"}
            aside={<span className="rounded-full bg-sunken px-2.5 py-1 text-caption text-muted">Optional</span>}
          >
            <div>
              <label htmlFor="glossary" className="sr-only">
                A word to keep
              </label>
              <div className="flex gap-2">
                <input
                  id="glossary"
                  value={term}
                  maxLength={60}
                  onChange={(e) => setTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTerm();
                    }
                  }}
                  placeholder="For example, Voctan"
                  className="h-11 min-w-0 flex-1 rounded-xl border border-ink/10 bg-white px-3.5 text-ui text-ink placeholder:text-faint focus:border-violet-400 focus:ring-4 focus:ring-violet-200/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addTerm}
                  disabled={!term.trim()}
                  className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-sunken px-4 text-sm font-medium text-ink ring-1 ring-ink/10 hover:bg-ink/[0.05] disabled:opacity-50"
                >
                  <Plus aria-hidden className="size-4" />
                  Add
                </button>
              </div>
              {glossary.length ? (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {glossary.map((g) => (
                    <li
                      key={g}
                      className="inline-flex items-center gap-1 rounded-full bg-sunken py-1 pr-1 pl-3 text-sm text-ink ring-1 ring-ink/[0.07]"
                    >
                      {g}
                      <button
                        type="button"
                        aria-label={`Remove ${g}`}
                        onClick={() => setGlossary(glossary.filter((x) => x !== g))}
                        className="grid size-6 place-items-center rounded-full text-faint hover:bg-white hover:text-ink"
                      >
                        <X aria-hidden className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </Step>
        </div>

        {/* summary */}
        <aside aria-label="Summary" className="xl:sticky xl:top-8">
          <div className="violet-wash relative isolate overflow-hidden rounded-[24px] border border-violet-200 p-5 shadow-[0_30px_70px_-44px_rgb(93_96_162/0.6)] sm:p-6">
            <span aria-hidden className="ring-lines pointer-events-none absolute inset-0 -z-10" />
            <h2 className="h-display text-title text-ink">Your dub</h2>
            <dl className="mt-3 divide-y divide-violet-200/70">
              <Row label="Video" done={videoDone}>
                {file ? (
                  <span className="flex max-w-[180px] flex-col items-end">
                    <span className="block max-w-full truncate">{file.name}</span>
                    <span className="font-mono text-caption font-normal text-faint">
                      {duration ? fmtTime(duration) : unreadable ? "length on upload" : "reading length"}
                    </span>
                  </span>
                ) : (
                  <span className="font-normal text-faint">Not added</span>
                )}
              </Row>
              <Row label="Languages" done={langsDone}>
                {chosen.length ? (
                  <span className="flex max-w-[190px] flex-wrap justify-end gap-1">
                    {chosen.map((l) => (
                      <span key={l.api} className="rounded-full bg-violet-100 px-2 py-0.5 text-caption text-violet-700">
                        {l.name}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="font-normal text-faint">None picked</span>
                )}
              </Row>
              <Row label="Voice" done={voiceDone}>
                <span className="block max-w-[170px]">
                  {VOICES.find((v) => v.id === voice)!.label}
                  {voice === "fromVideo" && !consent ? (
                    <span className="block text-caption font-normal text-violet-600">needs your permission</span>
                  ) : null}
                </span>
              </Row>
            </dl>
            <p className="mt-1 mb-4 text-caption leading-relaxed text-muted">
              You get a dubbed video and subtitles for each language. Music and effects stay under the new voice.
            </p>

            <div className="violet mt-2 flex items-end justify-between rounded-2xl px-4 py-3.5">
              <div>
                <p className="text-caption text-white/85">Credits</p>
                <p className="font-mono text-xs text-white/65">
                  {duration && langs.length
                    ? `${Math.ceil(duration)} s × ${langs.length}`
                    : unreadable && langs.length
                      ? "worked out on upload"
                      : "1 per second per language"}
                </p>
              </div>
              <p
                className={cn(
                  "font-mono text-h4 leading-none font-medium tabular-nums",
                  credits > balance ? "text-rose-100" : "text-white",
                )}
              >
                {credits.toLocaleString("en-IN")}
              </p>
            </div>
            <p className="mt-2 px-1 text-caption text-muted">
              Your balance: <span className="font-mono text-ink">{balance.toLocaleString("en-IN")}</span>. Credits are
              held when the dub starts; a language that fails gets them back.
            </p>

            <button
              type="button"
              onClick={start}
              disabled={Boolean(missing)}
              className="btn-charcoal group mt-5 inline-flex h-11 w-full items-center justify-between rounded-full pr-1.5 pl-5 text-base font-medium disabled:cursor-not-allowed disabled:opacity-50"
            >
              Start dubbing
              <span className="grid size-8 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight aria-hidden strokeWidth={2.2} className="size-4" />
              </span>
            </button>
            <p
              aria-live="polite"
              className={cn(
                "mt-3 flex min-h-5 items-start gap-1.5 text-sm leading-snug",
                missing ? "text-ink-soft" : "text-violet-700",
              )}
            >
              {missing ? (
                <>
                  <Info aria-hidden className="mt-0.5 size-4 flex-none text-violet-500" />
                  {missing}
                </>
              ) : (
                <>
                  <Check aria-hidden strokeWidth={2.5} className="mt-0.5 size-4 flex-none" />
                  Ready to start.
                </>
              )}
            </p>
            <p className="mt-4 border-t border-violet-200/70 pt-4 text-caption leading-relaxed text-muted">
              By starting, you confirm: “{languages.consent.ownsVideo}”
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
