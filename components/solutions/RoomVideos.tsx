"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ClipNote } from "@/components/ui/ClipNote";
import { cn } from "@/lib/cn";
import type { RoomVideo } from "@/lib/industries";
import { ALL_LANGUAGES } from "@/lib/languages";

/** Stops the voice that is on now. One voice at a time, also when two groups are on screen. */
let stopSpeaker: (() => void) | null = null;
const takeOver = (stop: () => void) => {
  stopSpeaker?.();
  stopSpeaker = stop;
};

/** Seconds a silent video plays before the next one takes over. One that is heard plays to its end. */
const TURN_S = 8;
/** And how long it stays at least, once the visitor leaves the languages or turns the voice off. */
const STAY_S = 3;

const REDUCE = "(prefers-reduced-motion: reduce)";
const onMotionSetting = (change: () => void) => {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
};

const languageOf = (code: string) => ALL_LANGUAGES.find((l) => l.code === code) ?? ALL_LANGUAGES[0];

/**
 * One video at a time. On the picture only the sound button and the round info sign of the demo note, which opens on a
 * click; the button to the next video and the languages stand in a white bar under it, each language in its own script
 * with the English name below, so anyone can tell them apart (the author, 30 December: the names in their own scripts
 * alone were hard to understand, and the bar over the picture was cluttered; then the sound and next buttons swapped). The video plays silently and is the clock; the voices, one audio file each, follow it, so another
 * language takes over mid-sentence, as in the Results on the home page. Plays only on screen, and waits for a click
 * when the visitor asked for less motion.
 *
 * With more than one video, the next takes over by itself (not for visitors who asked for less motion). It is timed by
 * the video, so it waits while the video is paused, loading or off screen, and while someone is picking a language.
 */
export function RoomVideos({ videos }: { videos: RoomVideo[] }) {
  const root = useRef<HTMLDivElement>(null);
  const players = useRef<(HTMLVideoElement | null)[]>([]);
  /** the voices of the open video, by language */
  const voices = useRef(new Map<string, HTMLAudioElement>());
  /** false once the visitor pauses it (or asked for less motion), so scrolling back does not start it again */
  const canAutoplay = useRef(true);
  const isLinedUp = useRef(false);
  const openNow = useRef(0);
  /** the second of the open video at which the next one takes over */
  const turnAt = useRef(TURN_S);
  const isMouseThere = useRef(false);
  const [open, setOpen] = useState(0);
  const [code, setCode] = useState(videos[0].voice);
  const [isHeard, setIsHeard] = useState(false);
  const wantsLess = useSyncExternalStore(
    onMotionSetting,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
  const isMany = videos.length > 1;
  const isAuto = isMany && !wantsLess;

  const silence = () => {
    voices.current.forEach((a) => a.pause());
    setIsHeard(false);
  };

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    canAutoplay.current = !window.matchMedia(REDUCE).matches;
    const sounds = voices.current;
    const hush = () => {
      sounds.forEach((a) => a.pause());
      setIsHeard(false);
    };
    const seen = new IntersectionObserver(
      ([entry]) => {
        const v = players.current[openNow.current];
        if (entry.isIntersecting) {
          if (canAutoplay.current) v?.play().catch(() => {});
          return;
        }
        // never leave a voice talking off screen
        v?.pause();
        hush();
      },
      { threshold: 0.25 },
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      sounds.forEach((a) => a.pause());
    };
  }, []);

  const showNext = () => {
    const next = (open + 1) % videos.length;
    players.current[open]?.pause();
    silence();
    openNow.current = next;
    turnAt.current = TURN_S;
    showTurn(0);
    setOpen(next);
    setCode(videos[next].voice);
    const v = players.current[next];
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  };

  const handleNext = () => {
    canAutoplay.current = true;
    showNext();
  };

  /**
   * Not while someone is choosing, since the languages stand in another order on the next video, or reading the note.
   * Only a mouse counts as resting there: a finger leaves nothing behind.
   */
  const isBusy = () =>
    isMouseThere.current ||
    Boolean(root.current?.querySelector("[data-languages] :focus-visible, [aria-expanded=true]"));

  const stayAtLeast = (from: number, seconds: number) => {
    turnAt.current = Math.max(turnAt.current, from + seconds);
  };

  /** How much of its turn the open video has had, 0 to 1: fills its bar. */
  const showTurn = (part: number) => root.current?.style.setProperty("--turn", String(Math.min(1, part)));

  const handleMute = () => {
    silence();
    stayAtLeast(players.current[open]?.currentTime ?? 0, STAY_S);
  };

  /** Plays the open video in this language. Called from a click: browsers allow sound only then. */
  const hear = (next: string) => {
    const v = players.current[open];
    const a = voices.current.get(next);
    if (!v || !a) return;
    if (!isHeard) {
      takeOver(silence);
      // from silence, start at the top, so the visitor hears it whole
      v.currentTime = 0;
    }
    voices.current.forEach((other) => other !== a && other.pause());
    a.currentTime = v.currentTime;
    isLinedUp.current = false;
    canAutoplay.current = true;
    setCode(next);
    setIsHeard(true);
    v.play().catch(() => {});
    // a voice that another one cut off before it began is not a failure
    a.play().catch((e: DOMException) => e.name !== "AbortError" && silence());
  };

  const handlePicture = () => {
    const v = players.current[open];
    if (!v) return;
    canAutoplay.current = v.paused;
    if (v.paused) return void v.play().catch(() => {});
    v.pause();
    silence();
  };

  /** A voice needs a moment to start, and the picture does not wait: line them up once it is really playing. */
  const handleVoicePlaying = (a: HTMLAudioElement) => {
    const v = players.current[open];
    if (!v || a.paused || isLinedUp.current) return;
    isLinedUp.current = true;
    if (Math.abs(a.currentTime - v.currentTime) > 0.05) a.currentTime = v.currentTime + 0.03;
  };

  const handleTimeUpdate = () => {
    const v = players.current[open];
    if (!v) return;
    if (isAuto) {
      if (!isHeard && isBusy()) stayAtLeast(v.currentTime, STAY_S);
      const end = isHeard ? v.duration : Math.min(turnAt.current, v.duration || TURN_S);
      if (!isHeard && !v.paused && v.currentTime >= end) return showNext();
      showTurn(v.currentTime / end || 0);
    }
    // a voice can slip behind over time: pull it back to the picture
    const a = voices.current.get(code);
    if (!a || a.paused || a.seeking) return;
    if (Math.abs(a.currentTime - v.currentTime) > 0.15) a.currentTime = v.currentTime;
  };

  /** At its end: on to the next, or round again when it is the only one. Silently either way. */
  const handleEnded = () => {
    const v = players.current[open];
    if (!v) return;
    if (isAuto && !isBusy()) return showNext();
    turnAt.current = TURN_S;
    silence();
    v.currentTime = 0;
    v.play().catch(() => {});
  };

  const now = videos[open];
  const language = languageOf(code).name;

  return (
    <div ref={root} className="relative">
      <div className="charcoal @container relative aspect-square overflow-hidden rounded-[1.25rem] sm:aspect-video">
        {videos.map((video, i) => (
          <video
            key={video.folder}
            ref={(el) => {
              players.current[i] = el;
            }}
            src={`${video.folder}/video.mp4`}
            poster={`${video.folder}/poster.jpg`}
            aria-label={video.label}
            aria-hidden={i !== open}
            muted
            playsInline
            preload="none"
            disablePictureInPicture
            disableRemotePlayback
            onClick={handlePicture}
            onTimeUpdate={i === open ? handleTimeUpdate : undefined}
            onEnded={i === open ? handleEnded : undefined}
            // on phones the picture is tall, so it is cut to where the speaker is
            style={{ objectPosition: video.face }}
            className={cn(
              "absolute inset-0 size-full cursor-pointer object-cover transition-[opacity,visibility] duration-500 motion-reduce:transition-none",
              i !== open && "invisible opacity-0",
            )}
          />
        ))}

        <button
          type="button"
          onClick={() => (isHeard ? handleMute() : hear(code))}
          aria-label={isHeard ? `Hearing in ${language}. Mute` : `Hear it in ${language}`}
          title={isHeard ? "Mute" : `Hear it in ${language}`}
          className={cn(
            "absolute top-3 left-3 flex size-9 items-center justify-center rounded-full transition-colors duration-300 sm:top-4 sm:left-4",
            isHeard ? "bg-violet-600 text-white hover:bg-violet-700" : "bg-white text-ink hover:bg-violet-50",
          )}
        >
          {isHeard ? <Volume2 aria-hidden className="size-4.5" /> : <VolumeX aria-hidden className="size-4.5" />}
        </button>
        <ClipNote key={now.folder} credit={now.credit} bare className="absolute top-3 right-3 sm:top-4 sm:right-4" />
      </div>

      <div
        data-languages
        onPointerEnter={(e) => {
          isMouseThere.current = e.pointerType === "mouse";
        }}
        onPointerLeave={() => {
          isMouseThere.current = false;
        }}
        className="mt-2 flex flex-col gap-2 rounded-[1.25rem] bg-white p-2 shadow-soft sm:mt-3 sm:flex-row sm:items-stretch"
      >
        {isMany ? (
          <button
            type="button"
            onClick={handleNext}
            aria-label={`Next video. This is ${open + 1} of ${videos.length}`}
            className="flex min-h-11 flex-none items-center justify-center gap-2.5 rounded-[0.9rem] bg-violet-50 px-3.5 text-sm font-medium whitespace-nowrap text-ink transition-colors duration-300 hover:bg-violet-100"
          >
            {/* one bar for each video, like the voice bars in our logo. The open one fills during its turn. */}
            <span aria-hidden className="flex items-center gap-[3px]">
              {videos.map((video, i) => (
                <span key={video.folder} className="h-4 w-[3px] overflow-hidden rounded-full bg-violet-200">
                  <span
                    className={cn(
                      "block size-full origin-bottom rounded-full bg-violet-600",
                      i > open && "scale-y-0",
                      i === open &&
                        isAuto &&
                        "scale-y-(--turn) transition-transform duration-300 ease-linear motion-reduce:transition-none",
                    )}
                  />
                </span>
              ))}
            </span>
            <span>Next video</span>
          </button>
        ) : null}
        <div
          role="group"
          aria-label="Language"
          className="grid flex-1 grid-cols-3 gap-1 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none"
        >
          {now.voices.map((c, i) => {
            const l = languageOf(c);
            const isOn = c === code;
            return (
              <button
                key={c}
                type="button"
                onClick={() => hear(c)}
                aria-pressed={isOn}
                aria-label={i === 0 ? `Original, in ${l.name}` : `Hear it in ${l.name}`}
                className={cn(
                  "flex min-h-11 flex-col items-center justify-center rounded-[0.9rem] px-1.5 py-1.5 leading-tight transition-colors duration-300",
                  isOn ? "graphite bg-ink text-white" : "text-ink hover:bg-violet-50",
                )}
              >
                {/* the speaker's own voice: every other one here is our dub */}
                <span lang={i === 0 ? "en" : c} className="text-sm font-medium">
                  {i === 0 ? "Original" : l.native}
                </span>
                {/* the English name, unless it would only say the same again */}
                {i === 0 || l.native !== l.name ? (
                  <span className={cn("mt-0.5 text-xs", isOn ? "text-white/65" : "text-muted")}>{l.name}</span>
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {now.voices.map((c) => (
        <audio
          key={`${now.folder}-${c}`}
          ref={(el) => {
            if (!el) return;
            const all = voices.current;
            all.set(c, el);
            return () => {
              // not paused here: this also runs on every render
              if (all.get(c) === el) all.delete(c);
            };
          }}
          src={`${now.folder}/${c}.m4a`}
          preload="none"
          onPlaying={(e) => handleVoicePlaying(e.currentTarget)}
        />
      ))}
    </div>
  );
}
