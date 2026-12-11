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
  ScanSearch,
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
    id: "profile",
    label: "Saved voice",
    text: "A voice you copied before. None saved yet.",
    icon: AudioLines,
    ready: false,
  },
  {
    id: "stock",
    label: "Studio voice",
    text: "A natural stock voice. No one’s voice is copied.",
    icon: AudioLines,
    ready: true,
  },
];

/** One numbered step of the form. */
function Step({ n, title, aside, children }: { n: number; title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={`step-${n}`} className="rounded-[24px] border border-ink/[0.07] bg-white p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-7 flex-none place-items-center rounded-full bg-charcoal font-mono text-xs text-white">
          {n}
        </span>
        <h2 id={`step-${n}`} className="text-lead font-semibold tracking-[-0.01em] text-ink">
          {title}
        </h2>
        {aside ? <div className="ml-auto text-sm text-faint">{aside}</div> : null}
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
          checked ? "border-charcoal bg-charcoal text-white" : "border-ink/20 bg-white",
        )}
      >
        {checked ? <Check strokeWidth={3} className="size-3.5" /> : null}
      </span>
      <span>{children}</span>
    </label>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <dt className="flex-none text-sm whitespace-nowrap text-muted">{label}</dt>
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
  const [owns, setOwns] = useState(false);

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
            : !owns
              ? "Confirm the video is yours to dub."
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

  const available = languages.languages.map((l) => ({ api: l.code, ...languageOf(l.code, languages.languages) }));
  const chosen = available.filter((l) => langs.includes(l.api));

  return (
    <div className="space-y-6">
      {/* mode */}
      <div role="radiogroup" aria-label="Dub mode" className="grid gap-3 sm:grid-cols-3">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={m.ready}
            disabled={!m.ready}
            className={cn(
              "flex items-start gap-3 rounded-[20px] p-4 text-left transition-colors",
              m.ready
                ? "charcoal text-white shadow-[0_18px_40px_-24px_rgb(20_20_40/0.7)]"
                : "cursor-not-allowed border border-dashed border-ink/15 bg-white/50 text-ink-soft",
            )}
          >
            <span
              className={cn(
                "grid size-10 flex-none place-items-center rounded-xl",
                m.ready ? "bg-white/12" : "bg-ink/[0.05]",
              )}
            >
              <m.icon aria-hidden className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 font-semibold">
                <span className="whitespace-nowrap">{m.label}</span>
                {!m.ready ? (
                  <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-faint uppercase">
                    Soon
                  </span>
                ) : null}
              </span>
              <span className={cn("mt-1 block text-caption leading-snug", m.ready ? "text-white/65" : "text-faint")}>
                {m.text}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          {/* 1. video */}
          <Step n={1} title="Your video" aside={`Up to ${minutes} min, ${fmtBytes(limits.maxUploadBytes)}`}>
            {file ? (
              <div className="flex flex-col gap-4 rounded-2xl bg-sunken p-3 sm:flex-row sm:items-center">
                <video
                  src={url}
                  muted
                  playsInline
                  preload="metadata"
                  onLoadedMetadata={(e) => onMeta(e.currentTarget)}
                  onError={() => setUnreadable(true)}
                  className="aspect-video w-full flex-none rounded-xl bg-charcoal object-cover sm:w-44"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{file.name}</p>
                  <p className="mt-1 font-mono text-caption text-faint">
                    {fmtBytes(file.size)}
                    <span className="mx-2 text-ink/15">|</span>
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
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-medium text-ink ring-1 ring-ink/10 hover:bg-ink/[0.03]"
                  >
                    <RefreshCw aria-hidden className="size-3.5" />
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={clear}
                    aria-label="Remove video"
                    className="grid size-9 place-items-center rounded-full bg-white text-ink-soft ring-1 ring-ink/10 hover:text-ink"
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
                  "flex cursor-pointer flex-col items-center rounded-[20px] border-2 border-dashed px-6 py-10 text-center transition-colors focus-visible:ring-4 focus-visible:ring-violet-200 focus-visible:outline-none",
                  drag ? "border-violet-400 bg-violet-50" : "border-ink/12 bg-sunken/60 hover:border-ink/25",
                )}
              >
                <span className="charcoal grid size-12 place-items-center rounded-2xl">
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
          <Step n={2} title="Languages" aside={`${langs.length} of ${maxLangs}`}>
            <p className="flex items-center gap-2 text-sm text-muted">
              <ScanSearch aria-hidden className="size-4 text-violet-600" />
              We detect the language spoken in the video. Pick the ones to dub it into.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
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
                        ? "border-charcoal bg-charcoal text-white"
                        : "border-ink/10 bg-white text-ink hover:border-ink/25 disabled:cursor-not-allowed disabled:opacity-45",
                    )}
                  >
                    <span lang={l.code} className="text-lead leading-tight">
                      {l.native}
                    </span>
                    <span className={cn("mt-0.5 text-caption", on ? "text-white/60" : "text-faint")}>{l.name}</span>
                    {on ? (
                      <span className="absolute top-2.5 right-2.5 grid size-4.5 place-items-center rounded-full bg-white text-ink">
                        <Check strokeWidth={3} className="size-3" />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </Step>

          {/* 3. voice */}
          <Step n={3} title="Voice">
            <div role="radiogroup" aria-label="Voice" className="grid gap-2.5 md:grid-cols-3">
              {VOICES.map((v) => {
                const on = voice === v.id;
                return (
                  <label
                    key={v.id}
                    className={cn(
                      "relative flex flex-col rounded-2xl border p-4 transition-colors",
                      !v.ready
                        ? "cursor-not-allowed border-dashed border-ink/12 opacity-60"
                        : on
                          ? "cursor-pointer border-charcoal bg-sunken ring-1 ring-charcoal"
                          : "cursor-pointer border-ink/10 hover:border-ink/25",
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
                    <span className="flex items-center gap-2 pr-6">
                      <v.icon aria-hidden className="size-4 text-ink-soft" />
                      <span className="font-medium text-ink">{v.label}</span>
                    </span>
                    <span className="mt-1.5 text-caption leading-snug text-muted">{v.text}</span>
                    <span
                      aria-hidden
                      className={cn(
                        "absolute top-4 right-4 size-4 rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
                        on ? "border-charcoal bg-charcoal shadow-[inset_0_0_0_2.5px_white]" : "border-ink/20",
                      )}
                    />
                  </label>
                );
              })}
            </div>
            {voice === "fromVideo" ? (
              <div className="mt-4 rounded-2xl bg-violet-50 p-4">
                <Tick checked={consent} onChange={setConsent}>
                  {languages.consent.voiceFromVideo}
                </Tick>
              </div>
            ) : null}
          </Step>

          {/* 4. words */}
          <Step n={4} title="Words to keep">
            <p className="flex items-start gap-2 text-sm leading-relaxed text-muted">
              <Info aria-hidden className="mt-0.5 size-4 flex-none text-violet-600" />
              Music and effects always stay under the new voice.
            </p>
            <div className="mt-5 border-t border-ink/[0.07] pt-5">
              <label htmlFor="glossary" className="font-medium text-ink">
                Words to keep as they are
              </label>
              <p className="mt-1 text-sm text-muted">
                Names of people, brands or your channel. We never translate them.
              </p>
              <div className="mt-3 flex gap-2">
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
          <div className="rounded-[24px] border border-ink/[0.07] bg-white p-5 shadow-[0_30px_70px_-48px_rgb(40_40_80/0.55)] sm:p-6">
            <h2 className="h-display text-title text-ink">Summary</h2>
            <dl className="mt-3 divide-y divide-ink/[0.07]">
              <Row label="Video">
                <span className="block max-w-[170px] truncate">
                  {file ? file.name : <span className="text-faint">None yet</span>}
                </span>
              </Row>
              <Row label="Length">
                {duration ? fmtTime(duration) : <span className="text-faint">{unreadable ? "On upload" : "0:00"}</span>}
              </Row>
              <Row label="Languages">
                {chosen.length ? (
                  <span className="flex max-w-[190px] flex-wrap justify-end gap-1">
                    {chosen.map((l) => (
                      <span key={l.api} className="rounded-full bg-sunken px-2 py-0.5 text-caption">
                        {l.name}
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="text-faint">None yet</span>
                )}
              </Row>
              <Row label="Voice">{VOICES.find((v) => v.id === voice)!.label}</Row>
              <Row label="Background sound">Kept</Row>
              <Row label="You get">
                <span className="font-normal text-ink-soft">A video and subtitles per language</span>
              </Row>
            </dl>

            <div className="mt-2 flex items-end justify-between rounded-2xl bg-sunken px-4 py-3.5">
              <div>
                <p className="text-caption text-muted">Credits</p>
                <p className="font-mono text-xs text-faint">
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
                  credits > balance ? "text-rose-600" : "text-ink",
                )}
              >
                {credits.toLocaleString("en-IN")}
              </p>
            </div>
            <p className="mt-2 px-1 text-caption text-faint">
              Your balance: <span className="font-mono text-ink-soft">{balance.toLocaleString("en-IN")}</span>. Credits
              are held when the dub starts; a language that fails gets them back.
            </p>

            <div className="mt-5">
              <Tick checked={owns} onChange={setOwns}>
                {languages.consent.ownsVideo}
              </Tick>
            </div>

            <button
              type="button"
              onClick={start}
              disabled={Boolean(missing)}
              className="btn-charcoal group mt-5 inline-flex h-11 w-full items-center justify-between rounded-full pr-1.5 pl-5 text-base font-medium disabled:cursor-not-allowed disabled:opacity-55"
            >
              Start dubbing
              <span className="grid size-8 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight aria-hidden strokeWidth={2.2} className="size-4" />
              </span>
            </button>
            <p aria-live="polite" className="mt-3 flex min-h-5 items-center gap-1.5 text-caption text-faint">
              {missing ? (
                <>
                  <Info aria-hidden className="size-3.5 flex-none" />
                  {missing}
                </>
              ) : (
                "Ready to start."
              )}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
