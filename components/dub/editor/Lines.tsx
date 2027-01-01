"use client";

import { ChevronLeft, ChevronRight, LockKeyhole, MicOff, PencilLine, Play } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { Button } from "@/components/ui/Button";
import { ApiError, getSegments, renderJob, saveLine, type Segment, type Translation } from "@/lib/api";
import { cn } from "@/lib/cn";
import type { Language } from "@/lib/languages";
import { TextLink } from "../auth/shared";
import { fmtTime } from "../format";

/**
 * The timeline, one calm row in the player under the video (the author found the boxed blocks and the ruler cluttered):
 * the time, then a thin track with a short bar for each line (the one that plays in violet and taller, one that needs a
 * look in amber, a changed one not voiced yet darker) and the playhead, then the line before and the next one. A click
 * or tap on the track goes to that moment; from the keyboard the two buttons and the lines' own times do the same. A
 * narrow player puts the track on a row of its own.
 */
export function Timeline({
  length,
  segments,
  time,
  current,
  onSeek,
}: {
  length: number;
  segments: { id: string; startS: number; endS: number; flagged?: boolean; needsVoice?: boolean }[];
  time: number;
  current: string | null;
  onSeek: (s: number) => void;
}) {
  const at = (s: number) => `${Math.min(100, Math.max(0, (s / length) * 100))}%`;
  // the line before the one that plays (or before this moment) and the next one to start
  const index = segments.findIndex((s) => s.id === current);
  const before = index > 0 ? segments[index - 1] : index < 0 ? segments.findLast((s) => s.endS <= time) : undefined;
  const after = segments.find((s) => s.startS > time + 0.05);
  const step =
    "grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-page hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="@container/timeline">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="flex-none font-mono text-caption text-ink tabular-nums">
          {fmtTime(time)}
          <span className="text-faint"> / {fmtTime(length)}</span>
        </p>
        <div
          aria-hidden
          className="relative h-7 min-w-0 flex-1 cursor-pointer select-none @max-xs/timeline:order-last @max-xs/timeline:basis-full"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            onSeek(((e.clientX - r.left) / r.width) * length);
          }}
        >
          {/* the rail, and a bar for each line on it */}
          <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-space" />
          {segments.map((s) => (
            <span
              key={s.id}
              className={cn(
                "absolute top-1/2 -translate-y-1/2 rounded-full transition-[height,background-color]",
                s.id === current
                  ? "h-2.5 bg-violet-600"
                  : s.flagged
                    ? "h-1.5 bg-amber-400"
                    : s.needsVoice
                      ? "h-1.5 bg-violet-500"
                      : "h-1.5 bg-violet-200",
              )}
              style={{ left: at(s.startS), width: `max(3px, calc(${at(s.endS)} - ${at(s.startS)} - 2px))` }}
            />
          ))}
          {/* the playhead */}
          <span
            className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-ink"
            style={{ left: at(time) }}
          />
        </div>
        {segments.length ? (
          <div className="ml-auto flex flex-none items-center">
            <button
              type="button"
              disabled={!before}
              onClick={() => before && onSeek(before.startS + 0.01)}
              aria-label="The line before"
              title="The line before"
              className={step}
            >
              <ChevronLeft aria-hidden className="size-4" />
            </button>
            <button
              type="button"
              disabled={!after}
              onClick={() => after && onSeek(after.startS + 0.01)}
              aria-label="The next line"
              title="The next line"
              className={step}
            >
              <ChevronRight aria-hidden className="size-4" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Beside a wide video there is room under the timeline: the line that plays, large, in both languages, like captions to
 * read along with. Between lines it shows the next one. "Change" goes to the line's box in the list.
 */
export function NowPlaying({
  rows,
  time,
  language,
  canEdit,
}: {
  rows: LineRow[];
  time: number;
  language: Language;
  canEdit: boolean;
}) {
  if (!rows.length) return null;
  const playing = rows.findIndex((s) => time >= s.startS && time < s.endS);
  const next = rows.findIndex((s) => s.startS > time);
  const i = playing >= 0 ? playing : next >= 0 ? next : rows.length - 1;
  const s = rows[i];
  return (
    <section
      aria-label="The line that plays"
      className="flex flex-col justify-center overflow-hidden rounded-[20px] bg-white px-6 py-5 ring-1 ring-line"
    >
      <div className="flex flex-none items-center gap-2.5 text-caption">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 font-medium",
            playing >= 0 ? "text-violet-700" : "text-muted",
          )}
        >
          <span aria-hidden className={cn("size-1.5 rounded-full", playing >= 0 ? "bg-violet-500" : "bg-faint")} />
          {playing >= 0 ? "Now playing" : next >= 0 ? "Next" : "Last line"}
        </span>
        <span className="font-mono text-faint tabular-nums">
          {fmtTime(s.startS)} – {fmtTime(s.endS)}
        </span>
        {canEdit ? (
          <button
            type="button"
            onClick={() => document.getElementById(`line-${s.t.id}`)?.focus()}
            className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-medium text-ink-soft ring-1 ring-line transition-colors hover:bg-page hover:text-ink"
          >
            <PencilLine aria-hidden className="size-3.5" />
            Change
          </button>
        ) : null}
      </div>
      {/* the words right under it; the two stand together in the middle of the card, like captions */}
      <div className="mt-4 min-h-0">
        <p className="line-clamp-2 text-[14px] leading-snug text-muted">{s.srcText}</p>
        <p
          lang={language.code}
          className={cn(
            "mt-1.5 line-clamp-3 text-[clamp(18px,1.9vw,32px)] leading-snug font-medium",
            s.t.unspoken ? "text-faint" : "text-ink",
          )}
        >
          {s.t.text}
        </p>
      </div>
    </section>
  );
}

/** One line of the dub in one language: the segment and its translation. */
export type LineRow = Segment & { t: Translation };

/**
 * The lines of a dub in one language. The editor holds them, because two places use them: the timeline under the
 * video and the list of lines. `version` changes when the dub was voiced again, so the lines load again.
 */
export function useLines(jobId: string, lang: string | null, version: string) {
  const key = `${lang}|${version}`;
  const [loaded, setLoaded] = useState<{ key: string; items: Segment[] } | null>(null);
  const [failed, setFailed] = useState<{ key: string; text: string } | null>(null);

  useEffect(() => {
    if (!lang) return;
    let gone = false;
    getSegments(jobId, lang).then(
      (items) => !gone && setLoaded({ key, items }),
      (e) => !gone && setFailed({ key, text: e instanceof ApiError ? e.message : "The lines could not be loaded." }),
    );
    return () => {
      gone = true;
    };
  }, [jobId, lang, key]);

  const items = loaded?.key === key ? loaded.items : null;
  const rows = useMemo<LineRow[]>(
    () =>
      (items ?? []).flatMap((s) => {
        const t = s.translations.find((x) => x.lang === lang);
        return t ? [{ ...s, t }] : [];
      }),
    [items, lang],
  );

  /** a saved line: the server's answer takes the old one's place */
  const patch = useCallback(
    (t: Pick<Translation, "id"> & Partial<Translation>) =>
      setLoaded(
        (l) =>
          l && {
            ...l,
            items: l.items.map((s) => ({
              ...s,
              translations: s.translations.map((x) => (x.id === t.id ? { ...x, ...t, flagged: false } : x)),
            })),
          },
      ),
    [],
  );

  return { rows, ready: !!items, error: failed?.key === key ? failed.text : "", patch };
}

/** A text box that grows with what is in it, so a long line is read whole. */
function GrowingText({ value, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  const box = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    // the column can change width after the first paint (the video's shape arrives, the sidebar folds): fit again then
    let width = el.offsetWidth;
    const watch = new ResizeObserver(() => {
      if (el.offsetWidth === width) return;
      width = el.offsetWidth;
      fit();
    });
    watch.observe(el);
    return () => watch.disconnect();
  }, [value]);
  return (
    <textarea ref={box} rows={1} value={value} className={cn("resize-none overflow-hidden", className)} {...rest} />
  );
}

const shortDate = (ms: number) =>
  new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** Before a dub has lines (it runs, it failed, its files are gone): a title and a sentence where the lines go. */
export function LinesWaiting({ title = "Lines", text }: { title?: string; text: ReactNode }) {
  return (
    <div className="grid flex-1 place-items-center px-6 py-12">
      <div className="max-w-[40ch] text-center">
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
      </div>
    </div>
  );
}

/**
 * Every line of a finished dub in one language, read like a transcript (the author found boxes and borders on every line
 * cluttered): the time, with small signs under it, what was said, and what the dub says. That last one is a text box that
 * looks like plain text until it is pointed at or typed in. A wide panel puts the three side by side; a narrow one puts
 * the dub under what was said. Enter saves a line; the changed lines are then voiced again together, from the bar at the
 * foot, which always says what comes next. That is free, but the worker keeps what it needs only until `editUntil`.
 */
export function Lines({
  jobId,
  rows,
  ready,
  error,
  patch,
  language,
  time,
  onSeek,
  editUntil,
  lock,
  onVoicing,
}: {
  jobId: string;
  rows: LineRow[];
  ready: boolean;
  error: string;
  patch: (t: Pick<Translation, "id"> & Partial<Translation>) => void;
  /** the language on show */
  language: Language & { api: string };
  time: number;
  onSeek: (seconds: number) => void;
  /** when changed lines can no longer be voiced; null: no end known */
  editUntil: number | null;
  /** why lines can't be changed here (the plan, the dub is being voiced); null: they can */
  lock: ReactNode | null;
  /** the changed lines are being voiced: the dub runs again */
  onVoicing: () => void;
}) {
  /** what is typed and not saved yet, by translation */
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string[]>([]);
  const [voicing, setVoicing] = useState(false);
  const [note, setNote] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const list = useRef<HTMLOListElement>(null);

  // the window for voicing again closes while the page is open
  useEffect(() => {
    if (!editUntil) return;
    const t = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, [editUntil]);

  const playing = rows.find((s) => time >= s.startS && time < s.endS)?.id ?? null;
  const changed = rows.filter((s) => s.t.needsVoice).length;
  const unsaved = Object.keys(drafts).length;
  const isOpen = !editUntil || now < editUntil;
  const canEdit = !lock && isOpen;

  // keep the line that plays in view, inside the list only (never the page), unless someone is typing in it
  useEffect(() => {
    const box = list.current;
    const row = playing ? box?.querySelector<HTMLElement>(`[data-seg="${playing}"]`) : null;
    if (!box || !row || box.scrollHeight <= box.clientHeight || box.contains(document.activeElement)) return;
    if (row.offsetTop < box.scrollTop || row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight)
      box.scrollTo({ top: row.offsetTop - 8, behavior: "smooth" });
  }, [playing]);

  const type = (t: Translation, text: string) =>
    setDrafts((d) => {
      const next = { ...d };
      if (text === t.text) delete next[t.id];
      else next[t.id] = text;
      return next;
    });
  const undo = (tid: string) =>
    setDrafts((d) => {
      const next = { ...d };
      delete next[tid];
      return next;
    });

  const saveOne = async (tid: string, text: string | undefined) => {
    const was = rows.find((s) => s.t.id === tid)?.t;
    const clean = text?.trim();
    if (!was || !clean || clean === was.text) return undo(tid);
    setSaving((s) => [...s, tid]);
    setNote("");
    try {
      patch(await saveLine(jobId, tid, clean));
      undo(tid);
    } catch (e) {
      setNote(e instanceof ApiError ? e.message : "A line could not be saved. Try again.");
    } finally {
      setSaving((s) => s.filter((x) => x !== tid));
    }
  };
  const saveAll = async () => {
    for (const [tid, text] of Object.entries(drafts)) await saveOne(tid, text);
  };

  const voice = async () => {
    setVoicing(true);
    setNote("");
    try {
      await renderJob(jobId, [language.api]);
      onVoicing();
    } catch (e) {
      setNote(e instanceof ApiError ? e.message : "The changed lines could not be voiced. Try again.");
    } finally {
      setVoicing(false);
    }
  };

  const until = editUntil ? `until ${shortDate(editUntil)}` : "";

  // the foot of the panel: always the next step
  const foot = lock ? null : !isOpen ? (
    <p className="text-[13px] leading-snug text-muted">
      Lines can be changed for 24 hours after a dub. For this one that time is over.
    </p>
  ) : unsaved ? (
    <div className="flex items-center gap-3">
      <p className="mr-auto text-[13px] leading-snug text-ink-soft">
        {unsaved} {unsaved === 1 ? "line is" : "lines are"} not saved yet.
      </p>
      <button
        type="button"
        onClick={() => setDrafts({})}
        className="h-9 flex-none rounded-full px-3 text-sm font-medium text-ink-soft hover:text-ink"
      >
        Undo
      </button>
      <Button size="sm" onClick={saveAll} disabled={saving.length > 0} aria-busy={saving.length > 0}>
        Save {unsaved} {unsaved === 1 ? "line" : "lines"}
      </Button>
    </div>
  ) : changed ? (
    <div className="flex items-center gap-3">
      <p className="mr-auto text-[13px] leading-snug text-ink-soft">
        Saved. Voice {changed === 1 ? "it" : "them"} to hear the change in the video. Free{until ? ` ${until}` : ""}.
      </p>
      <Button size="sm" onClick={voice} disabled={voicing} aria-busy={voicing} className="flex-none">
        Voice {changed} {changed === 1 ? "line" : "lines"}
      </Button>
    </div>
  ) : (
    <p className="text-[12px] text-muted">
      Click a line to change it. Enter saves it; then voice your changes again, free.
    </p>
  );

  return (
    <div className="flex flex-col min-h-0 flex-1">
      {lock || note ? (
        <div className="flex-none space-y-2 px-3 pt-3">
          {lock}
          {note ? (
            <p role="alert" className="text-[13px] text-rose-700">
              {note}
            </p>
          ) : null}
        </div>
      ) : null}

      {error && !ready ? (
        <p role="alert" className="px-5 py-10 text-center text-sm text-rose-700">
          {error}
        </p>
      ) : !ready ? (
        <p className="px-5 py-10 text-center text-sm text-muted">Loading the lines…</p>
      ) : !rows.length ? (
        <p className="px-5 py-10 text-center text-sm text-muted">No spoken lines were found in this language.</p>
      ) : (
        <>
          {/* the three columns, named once, in a wide panel */}
          <div
            aria-hidden
            className="hidden flex-none grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 px-7 pt-3 pb-1 text-[12px] text-faint @xl/lines:grid"
          >
            <span>Time</span>
            <span>Said in the video</span>
            <span>Dub in {language.name}</span>
          </div>
          <ol ref={list} data-lenis-prevent className="relative min-h-0 flex-1 overflow-y-auto px-2 py-2">
            {rows.map((s, i) => {
              const t = s.t;
              const on = s.id === playing;
              // a hairline between lines, so they don't read as one paragraph; none by the tinted one
              const rule = i > 0 && !on && rows[i - 1].id !== playing;
              const draft = drafts[t.id];
              const isSaving = saving.includes(t.id);
              return (
                <li
                  key={s.id}
                  data-seg={s.id}
                  className={cn(
                    "group/line relative grid grid-cols-[3.5rem_minmax(0,1fr)] gap-x-3 rounded-[14px] px-3 py-3 transition-colors @xl/lines:grid-cols-[3.5rem_minmax(0,1fr)_minmax(0,1fr)] @xl/lines:gap-x-6 @xl/lines:px-5",
                    rule && "before:absolute before:inset-x-3 before:top-0 before:h-px before:bg-line",
                    on ? "bg-violet-50" : "hover:bg-page/70",
                  )}
                >
                  {/* the time (plays from there) and, under it, small signs: why the line stands out */}
                  <div className="row-span-2 flex flex-col items-start gap-1.5 @xl/lines:row-span-1">
                    <button
                      type="button"
                      onClick={() => onSeek(s.startS + 0.01)}
                      title="Play from here"
                      aria-label={`Play from ${fmtTime(s.startS)}`}
                      className={cn(
                        "-ml-1.5 inline-flex h-7 items-center gap-1 rounded-full px-1.5 font-mono text-[12px] tabular-nums transition-colors hover:bg-violet-100 hover:text-violet-700",
                        on ? "text-violet-700" : "text-faint",
                      )}
                    >
                      <Play
                        aria-hidden
                        className={cn(
                          "size-2.5 fill-current transition-opacity",
                          on ? "opacity-100" : "opacity-0 group-hover/line:opacity-100",
                        )}
                      />
                      {fmtTime(s.startS)}
                    </button>
                    <span className="flex items-center gap-1.5 empty:hidden">
                      {t.needsVoice && draft === undefined ? (
                        <span title="Saved, not voiced yet" className="size-2 rounded-full bg-violet-500">
                          <span className="sr-only">Saved, not voiced yet</span>
                        </span>
                      ) : null}
                      {t.unspoken ? (
                        <span title="This line is not in the dubbed video." className="text-faint">
                          <MicOff aria-hidden className="size-3.5" />
                          <span className="sr-only">Not spoken in the dub</span>
                        </span>
                      ) : null}
                    </span>
                  </div>

                  <p className="pt-1 text-[14px] leading-snug text-muted">{s.srcText}</p>

                  <div className="col-start-2 @xl/lines:col-start-3">
                    {canEdit ? (
                      <GrowingText
                        id={`line-${t.id}`}
                        aria-label={`${language.name}, the line at ${fmtTime(s.startS)}`}
                        lang={language.code}
                        value={draft ?? t.text}
                        maxLength={500}
                        disabled={isSaving}
                        onFocus={() => {
                          if (time < s.startS || time >= s.endS) onSeek(s.startS + 0.01);
                        }}
                        onChange={(e) => type(t, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.nativeEvent.isComposing) return;
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            void saveOne(t.id, draft);
                          }
                          if (e.key === "Escape") {
                            undo(t.id);
                            e.currentTarget.blur();
                          }
                        }}
                        className={cn(
                          // plain text until pointed at or typed in
                          "-mx-2 mt-0.5 block w-[calc(100%+1rem)] rounded-[10px] px-2 py-1 text-[15px] leading-snug transition-[background-color,box-shadow] outline-none @xl/lines:mt-0",
                          t.unspoken && draft === undefined ? "text-faint" : "text-ink",
                          draft !== undefined
                            ? "bg-white ring-2 ring-violet-300"
                            : "bg-transparent hover:bg-white hover:ring-1 hover:ring-line focus:bg-white focus:ring-2 focus:ring-violet-400",
                        )}
                      />
                    ) : (
                      <p
                        lang={language.code}
                        className={cn(
                          "mt-0.5 py-1 text-[15px] leading-snug @xl/lines:mt-0",
                          t.unspoken ? "text-faint" : "text-ink",
                        )}
                      >
                        {t.text}
                      </p>
                    )}
                    {draft !== undefined ? (
                      <div className="mt-2 flex items-center gap-1.5">
                        <Button size="sm" onClick={() => saveOne(t.id, draft)} disabled={isSaving} aria-busy={isSaving}>
                          Save
                        </Button>
                        <button
                          type="button"
                          onClick={() => undo(t.id)}
                          className="h-9 rounded-full px-3 text-sm font-medium text-ink-soft hover:text-ink"
                        >
                          Undo
                        </button>
                        <span className="ml-auto hidden text-[11px] text-faint sm:inline">Enter saves</span>
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </>
      )}

      {foot ? (
        <div className="sticky bottom-0 z-10 flex-none rounded-b-[20px] border-t border-line bg-white px-4 py-3 @xl/lines:px-5">
          {foot}
        </div>
      ) : null}
    </div>
  );
}

/** Lines can be read on every plan; changing them comes with Starter. */
export function LineLock() {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] bg-page px-3 py-2.5 text-[13px] text-ink-soft">
      <LockKeyhole aria-hidden className="size-3.5 flex-none text-muted" />
      <span className="mr-auto">Changing lines comes with Starter.</span>
      <TextLink href="/pricing">See the plans</TextLink>
    </p>
  );
}
