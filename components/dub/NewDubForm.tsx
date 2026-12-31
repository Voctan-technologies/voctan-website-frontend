"use client";

import {
  AudioLines,
  Check,
  Clapperboard,
  Info,
  LockKeyhole,
  Plus,
  Presentation,
  Radio,
  RefreshCw,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { ACCEPT, ACCEPT_ATTR, ACCEPT_EXT, creditsFor, GLOSSARY_MAX, languageOf } from "@/lib/dub";
import { TextLink } from "./auth/shared";
import { fmtBytes, fmtTime } from "./format";
import { useSession } from "./Session";
import { Tick } from "./Tick";

/** "profile" (a saved voice) is not in the API yet; it shows as coming soon. */
type VoiceChoice = "fromVideo" | "profile" | "stock";

/** What the form hands over to start a dub. Language codes are the API's ("ta-IN"). */
export type DubRequest = {
  file: File;
  /** null when this browser cannot read the file's length; the API reads it either way. */
  durationS: number | null;
  langs: string[];
  voice: { mode: "stock" } | { mode: "fromVideo"; consent: true };
  /** How many people speak: 0 is Auto, 4 is four or more. */
  speakers: number;
  glossary: string[];
};

const SPEAKERS = [
  { n: 0, label: "Auto", said: "Auto" },
  { n: 1, label: "1", said: "1" },
  { n: 2, label: "2", said: "2" },
  { n: 3, label: "3", said: "3" },
  { n: 4, label: "4+", said: "4 or more" },
];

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

/*
  Colours follow the brand guide (docs/Voctan Presentation Style Guide.pdf), all flat:
  white cards with a line-grey edge on the page grey; periwinkle only as the accent
  (100 for tinted boxes and tags, 300 for the step you are on, 400 for ticks and
  icons, 700 for accent text and small controls); charcoal for the one main button.
*/
const card = "card rounded-[28px]";

/**
 * One step of the form, on a white card: the title, what to do in a line under
 * it, and the step to do now outlined in periwinkle. A finished step gets a tick.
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
      className={cn(card, "p-5 transition-colors sm:p-7", state === "current" && "border-violet-400")}
    >
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h2 id={`step-${n}`} className="h-display text-h4 text-ink">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">{hint}</p>
        </div>
        <div className="flex flex-none items-center gap-2.5 text-sm text-faint">
          {aside}
          {state === "done" ? (
            <span className="grid size-7 place-items-center rounded-full bg-violet-400 text-white">
              <Check aria-label="Done" strokeWidth={3} className="size-3.5" />
            </span>
          ) : null}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** A line of the summary: a quiet label, and what is set (or faint, while it is not). */
function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <dt className="flex-none text-sm text-muted">{label}</dt>
      <dd className="min-w-0 text-right text-sm font-medium text-ink">{children}</dd>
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
  const [isTooLong, setIsTooLong] = useState(false);
  const [drag, setDrag] = useState(false);
  const [langs, setLangs] = useState<string[]>([]);
  const [voice, setVoice] = useState<VoiceChoice>("fromVideo");
  const [consent, setConsent] = useState(false);
  const [speakers, setSpeakers] = useState(0);
  const [glossary, setGlossary] = useState<string[]>([]);
  const [term, setTerm] = useState("");

  // the preview link to the picked file is released when it changes or the form goes away
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);

  const pick = (f: File | undefined) => {
    if (!f) return;
    setFileError("");
    setIsTooLong(false);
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
      setIsTooLong(true);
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

  // missing while the API is older than plans: then everyone has it
  const hasGlossary = me.features?.hasGlossary !== false;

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
      speakers,
      glossary: hasGlossary ? glossary : [],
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
      {/* what to dub: a tab bar, so it does not read as another step; the one in use is charcoal, like the site's picked chips */}
      <div
        data-reveal
        role="radiogroup"
        aria-label="What to dub"
        className="flex w-fit max-w-full gap-0.5 overflow-x-auto rounded-full border border-line bg-white p-1 sm:gap-1 sm:p-1.5 [scrollbar-width:none]"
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
              m.ready ? "bg-charcoal text-white" : "cursor-not-allowed text-faint",
            )}
          >
            <m.icon aria-hidden className="hidden size-4 sm:block" />
            {m.label}
            {!m.ready ? (
              <span className="rounded-full bg-space px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] uppercase">
                Soon
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div data-reveal className="space-y-6 lg:space-y-8">
          {/* 1. video */}
          <Step
            n={1}
            title="Your video"
            hint={`The recorded video you want to dub. Up to ${minutes} minutes and ${fmtBytes(limits.maxUploadBytes)}.`}
            state={stateOf(1, videoDone)}
          >
            {file ? (
              <div className="flex flex-col gap-4 rounded-[14px] border border-line bg-white/70 p-3 sm:flex-row sm:items-center">
                <video
                  src={url}
                  muted
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => onMeta(e.currentTarget)}
                  onError={() => setUnreadable(true)}
                  className="aspect-video w-full flex-none rounded-[7px] bg-space object-cover sm:w-44"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{file.name}</p>
                  <p className="mt-1 font-mono text-caption text-muted">
                    {fmtBytes(file.size)}
                    <span className="mx-2 text-line">|</span>
                    {duration !== null ? fmtTime(duration) : unreadable ? "length checked on upload" : "reading length"}
                  </p>
                  {unreadable ? (
                    <p className="mt-1.5 text-caption leading-snug text-muted">
                      This browser cannot preview the file. It still uploads; we read its length and price it then.
                    </p>
                  ) : null}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost-dark"
                    size="sm"
                    onClick={() => input.current?.click()}
                    lead={<RefreshCw aria-hidden className="size-3.5" />}
                  >
                    Replace
                  </Button>
                  <button
                    type="button"
                    onClick={clear}
                    aria-label="Remove video"
                    className="grid size-[2.625rem] place-items-center rounded-full border border-line bg-white text-ink-soft transition-colors hover:border-ink/25 hover:text-ink"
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
                  "group flex cursor-pointer flex-col items-center rounded-[14px] border-2 border-dashed px-6 py-10 text-center transition-colors focus-visible:ring-4 focus-visible:ring-violet-100 focus-visible:outline-none sm:py-12",
                  drag ? "border-violet-400 bg-violet-100" : "border-violet-300/60 bg-white/60 hover:border-violet-400",
                )}
              >
                <span className="grid size-12 place-items-center rounded-2xl bg-violet-400 text-white transition-transform duration-300 group-hover:-translate-y-0.5">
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
                {/* every paid plan takes longer videos than Free */}
                {isTooLong && me.plan?.id === "free" ? (
                  <>
                    {" "}
                    <TextLink href="/pricing">See the plans</TextLink>
                  </>
                ) : null}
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
                      "relative flex flex-col items-start rounded-[14px] border px-3.5 py-3 text-left transition-colors",
                      on
                        ? "border-violet-400 bg-violet-100 text-ink"
                        : "border-line bg-white text-ink hover:border-violet-300 disabled:cursor-not-allowed disabled:opacity-45",
                    )}
                  >
                    <span lang={l.code} className="text-lead leading-tight">
                      {l.native}
                    </span>
                    <span className={cn("mt-0.5 text-caption", on ? "text-violet-700" : "text-faint")}>{l.name}</span>
                    {on ? (
                      <span className="absolute top-2.5 right-2.5 grid size-4.5 place-items-center rounded-full bg-violet-400 text-white">
                        <Check strokeWidth={3} className="size-3" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Step>

          {/* 3. voice */}
          <Step
            n={3}
            title="Voice"
            hint="Whose voice speaks the dub. Music and effects stay under it."
            state={stateOf(3, voiceDone)}
          >
            <div role="radiogroup" aria-label="Voice" className="space-y-2.5">
              {VOICES.map((v) => {
                const on = voice === v.id;
                return (
                  <div
                    key={v.id}
                    className={cn(
                      "overflow-hidden rounded-[14px] border transition-colors",
                      !v.ready ? "border-dashed border-line" : on ? "border-violet-400 bg-violet-50" : "border-line",
                    )}
                  >
                    <label
                      className={cn(
                        "relative flex items-start gap-3.5 p-4",
                        v.ready ? "cursor-pointer" : "cursor-not-allowed opacity-60",
                        v.ready && !on && "hover:bg-page",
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
                          on ? "border-violet-700" : "border-faint/70",
                        )}
                      >
                        {on ? <span className="size-2.5 rounded-full bg-violet-700" /> : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <v.icon aria-hidden className={cn("size-4", on ? "text-violet-700" : "text-ink-soft")} />
                          <span className="font-medium text-ink">{v.label}</span>
                          {!v.ready ? (
                            <span className="rounded-full bg-space px-1.5 py-0.5 font-mono text-[9px] tracking-[0.12em] text-faint uppercase">
                              Soon
                            </span>
                          ) : null}
                        </span>
                        <span className="mt-1 block text-sm leading-snug text-muted">{v.text}</span>
                      </span>
                    </label>
                    {on && v.id === "fromVideo" ? (
                      <div className="border-t border-violet-100 px-4 py-3.5 sm:pl-[3.25rem]">
                        <Tick checked={consent} onChange={setConsent}>
                          {languages.consent.voiceFromVideo}
                        </Tick>
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* how many people speak: radios, so the arrow keys move between them */}
            <fieldset className="mt-5">
              <legend className="text-sm font-medium text-ink">How many people speak?</legend>
              <p className="mt-0.5 text-sm text-muted">Leave it on Auto if you are not sure.</p>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {SPEAKERS.map((s) => {
                  const on = speakers === s.n;
                  return (
                    <label
                      key={s.n}
                      className={cn(
                        "grid h-11 cursor-pointer place-items-center rounded-[14px] border text-sm font-medium transition-colors has-focus-visible:ring-2 has-focus-visible:ring-violet-400 has-focus-visible:ring-offset-2",
                        on
                          ? "border-violet-400 bg-violet-100 text-violet-700"
                          : "border-line bg-white text-ink hover:border-violet-300",
                      )}
                    >
                      <input
                        type="radio"
                        name="speakers"
                        value={s.n}
                        checked={on}
                        onChange={() => setSpeakers(s.n)}
                        className="sr-only"
                      />
                      <span aria-hidden>{s.label}</span>
                      <span className="sr-only">{s.said}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </Step>

          {/* 4. words */}
          <Step
            n={4}
            title="Words to keep"
            hint="Names of people, brands or your channel, kept as they are and never translated."
            state={hasGlossary && glossary.length ? "done" : "next"}
            aside={<span className="rounded-full bg-space px-2.5 py-1 text-caption text-muted">Optional</span>}
          >
            {hasGlossary ? (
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
                    className="h-12 min-w-0 flex-1 rounded-[14px] border border-line bg-white px-4 text-base text-ink transition-[border-color,box-shadow] placeholder:text-faint focus:border-violet-400 focus:ring-4 focus:ring-violet-100 focus:outline-none"
                  />
                  <Button
                    variant="ghost-dark"
                    onClick={addTerm}
                    disabled={!term.trim()}
                    lead={<Plus aria-hidden className="size-4" />}
                    className="h-12!"
                  >
                    Add
                  </Button>
                </div>
                {glossary.length ? (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {glossary.map((g) => (
                      <li
                        key={g}
                        className="inline-flex items-center gap-1 rounded-full bg-violet-100 py-1 pr-1 pl-3 text-sm text-violet-700"
                      >
                        {g}
                        <button
                          type="button"
                          aria-label={`Remove ${g}`}
                          onClick={() => setGlossary(glossary.filter((x) => x !== g))}
                          className="grid size-6 place-items-center rounded-full text-violet-700 hover:bg-white"
                        >
                          <X aria-hidden className="size-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[14px] bg-space px-4 py-3.5 text-sm text-ink-soft">
                <LockKeyhole aria-hidden className="size-4 flex-none text-muted" />
                <span className="mr-auto">Comes with Creator</span>
                <TextLink href="/pricing">See the plans</TextLink>
              </p>
            )}
          </Step>
        </div>

        {/* summary */}
        <aside data-reveal aria-label="Summary" className="xl:sticky xl:top-8">
          <div className={cn(card, "p-5 sm:p-7")}>
            <h2 className="h-display text-h4 text-ink">Your dub</h2>
            <dl className="mt-4">
              <Row label="Video">
                {file ? (
                  <span className="flex max-w-[190px] flex-col items-end">
                    <span className="block max-w-full truncate">{file.name}</span>
                    <span className="font-mono text-caption font-normal text-faint">
                      {duration ? fmtTime(duration) : unreadable ? "length on upload" : "reading length"}
                    </span>
                  </span>
                ) : (
                  <span className="font-normal text-faint">Not added</span>
                )}
              </Row>
              <Row label="Languages">
                {chosen.length ? (
                  <span className="flex max-w-[200px] flex-wrap justify-end gap-1">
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
              <Row label="Voice">
                {VOICES.find((v) => v.id === voice)!.label}
                {voice === "fromVideo" && !consent ? (
                  <span className="block text-caption font-normal text-violet-700">needs your permission</span>
                ) : null}
              </Row>
            </dl>

            {/* the price: one total, and how it is worked out under the label */}
            <div className="mt-5 flex items-center justify-between rounded-[14px] bg-violet-100 px-4 py-3.5">
              <div>
                <p className="text-sm font-medium text-ink">Credits</p>
                <p className="mt-0.5 font-mono text-xs text-violet-700">
                  {duration && langs.length
                    ? `${Math.ceil(duration)} s × ${langs.length} ${langs.length === 1 ? "language" : "languages"}`
                    : unreadable && langs.length
                      ? "worked out on upload"
                      : "1 per second per language"}
                </p>
              </div>
              <p
                className={cn(
                  "font-mono text-h4 leading-none font-medium tabular-nums",
                  credits > balance ? "text-rose-600" : "text-ink",
                )}
              >
                {credits.toLocaleString("en-IN")}
              </p>
            </div>

            <Button onClick={start} disabled={Boolean(missing)} arrow wide className="mt-5">
              Start dubbing
            </Button>
            <p
              aria-live="polite"
              className={cn(
                "mt-3 flex min-h-5 items-start justify-center gap-1.5 text-center text-sm leading-snug",
                missing ? "text-ink-soft" : "text-violet-700",
              )}
            >
              {missing ? (
                <>
                  <Info aria-hidden className="mt-0.5 size-4 flex-none text-violet-400" />
                  {missing}
                </>
              ) : (
                <>
                  <Check aria-hidden strokeWidth={2.5} className="mt-0.5 size-4 flex-none" />
                  Ready to start.
                </>
              )}
            </p>
            {/* the small print, together at the foot */}
            <div className="mt-5 space-y-1.5 border-t border-line pt-4 text-caption leading-relaxed text-faint">
              <p>Credits are held when the dub starts. Any language that fails gets them back.</p>
              <p>By starting, you confirm: “{languages.consent.ownsVideo}”</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
