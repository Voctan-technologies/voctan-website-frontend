"use client";

import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ringData, setRing } from "@/components/motion/ringBus";
import { Button } from "@/components/ui/Button";
import { ClipNote } from "@/components/ui/ClipNote";
import { Title } from "@/components/ui/Section";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES } from "@/lib/languages";
import { RESULT, type ResultClip } from "@/lib/results";

const languageOf = (code: string) => ALL_LANGUAGES.find((l) => l.code === code) ?? ALL_LANGUAGES[0];

/**
 * One charcoal window that holds everything: the words, the picture and the languages.
 * One silent video is the clock and the voices, one audio file each, follow it, so
 * another language takes over mid-sentence.
 */
function Player({ clip }: { clip: ResultClip }) {
  const video = useRef<HTMLVideoElement>(null);
  const audios = useRef<(HTMLAudioElement | null)[]>([]);
  /** false once the visitor pauses it (or asked for less motion), so scrolling back does not start it again */
  const canAutoplay = useRef(true);
  const isLinedUp = useRef(false);
  /** starts on the first dub: that is what people came to hear */
  const [active, setActive] = useState(1);
  const [isHeard, setIsHeard] = useState(false);

  const silence = () => {
    audios.current.forEach((a) => a?.pause());
    setIsHeard(false);
  };

  /** Plays the picture with voice `i`. Called from a click: browsers allow sound only then. */
  const hear = (i: number, fromTop = !isHeard) => {
    const v = video.current;
    const a = audios.current[i];
    if (!v || !a) return;
    audios.current.forEach((other) => other !== a && other?.pause());
    // from silence, start at the top, so the visitor hears it whole
    if (fromTop) v.currentTime = 0;
    a.currentTime = v.currentTime;
    isLinedUp.current = false;
    canAutoplay.current = true;
    setIsHeard(true);
    setActive(i);
    setRing({ lit: [...new Set([clip.voices[0], clip.voices[i]])] });
    v.play().catch(() => {});
    a.play().catch(silence);
  };

  const handleToggle = () => {
    if (!isHeard) return hear(active);
    canAutoplay.current = false;
    video.current?.pause();
    silence();
  };

  /** Only the voice stops: the picture goes on, and the sound comes back where the picture is by then. */
  const handleMute = () => (isHeard ? silence() : hear(active, false));

  /** A voice needs a moment to start, and the picture does not wait: line them up once it is really playing. */
  const handleVoicePlaying = (i: number) => {
    const v = video.current;
    const a = audios.current[i];
    if (!v || !a || i !== active || isLinedUp.current) return;
    isLinedUp.current = true;
    if (Math.abs(a.currentTime - v.currentTime) > 0.05) a.currentTime = v.currentTime + 0.03;
  };

  /** Over a long clip a voice can slip behind the picture: pull it back. */
  const handleTimeUpdate = () => {
    const v = video.current;
    const a = audios.current[active];
    if (!v || !a || a.paused || a.seeking) return;
    if (Math.abs(a.currentTime - v.currentTime) > 0.15) a.currentTime = v.currentTime;
  };

  const handleEnded = () => {
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    // heard to the end: rest on the first frame. Silent, it simply goes round again.
    if (isHeard) {
      canAutoplay.current = false;
      silence();
    } else v.play().catch(() => {});
  };

  // fetch one screen before it is needed; play, silently, only on screen
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const sounds = audios.current;
    canAutoplay.current = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        v.preload = "auto";
        sounds.forEach((a) => a && (a.preload = "auto"));
      },
      { rootMargin: "100% 0px" },
    );
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (canAutoplay.current) v.play().catch(() => {});
          return;
        }
        // never leave a voice talking off screen
        v.pause();
        sounds.forEach((a) => a?.pause());
        setIsHeard(false);
      },
      { threshold: 0.2 },
    );
    near.observe(v);
    seen.observe(v);
    return () => {
      near.disconnect();
      seen.disconnect();
      sounds.forEach((a) => a?.pause());
    };
  }, []);

  const language = languageOf(clip.voices[active]).name;

  return (
    <div
      data-reveal
      className="charcoal relative mx-auto flex max-w-[calc(var(--container-page)+6.5rem)] flex-col overflow-hidden rounded-[32px] lg:h-[clamp(33rem,calc(100svh-6.5rem),46rem)] lg:rounded-[44px]"
    >
      <div className="relative z-10 px-5 pt-9 sm:px-8 sm:pt-11 lg:pointer-events-none lg:px-[3.25rem] lg:pt-14">
        <Title lines={["Same voice.", "New language."]} reveal={false} className="text-h2 text-white" />
        <p className="mt-5 max-w-sm text-lead text-balance text-white/70 lg:max-w-[20rem]">
          A real lecture, AI-dubbed by Voctan. Pick a language and hear the same person go on in it.
        </p>
      </div>

      {/* the picture has no frame of its own: its edges fade into the window */}
      <video
        ref={video}
        src={`${clip.folder}/video.mp4`}
        poster={`${clip.folder}/poster.jpg`}
        width={clip.width}
        height={clip.height}
        aria-label={clip.label}
        muted
        playsInline
        preload="none"
        disablePictureInPicture
        disableRemotePlayback
        onClick={handleToggle}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        className="mt-3 aspect-[5/4] h-auto w-full cursor-pointer object-cover object-[12%_50%] [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)] sm:aspect-video lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:aspect-auto lg:h-full lg:w-[72%] lg:object-left lg:[mask-image:linear-gradient(to_right,transparent,black_30%)]"
      />

      <button
        type="button"
        onClick={handleMute}
        aria-label={isHeard ? "Mute" : `Turn the sound on, in ${language}`}
        className={cn(
          "absolute top-4 right-4 z-10 grid size-11 place-items-center rounded-full ring-1 transition-colors duration-300 ring-inset lg:top-6 lg:right-6",
          isHeard
            ? "bg-white text-ink ring-white"
            : "bg-charcoal/60 text-white ring-white/25 hover:bg-charcoal/80 hover:ring-white/50",
        )}
      >
        {isHeard ? <Volume2 aria-hidden className="size-5" /> : <VolumeX aria-hidden className="size-5" />}
      </button>

      <div className="relative z-10 mt-3 px-5 pb-6 sm:px-8 sm:pb-8 lg:mt-auto lg:w-[29rem] lg:px-[3.25rem] lg:pb-[3.25rem]">
        <div role="group" aria-label="Language" className="grid grid-cols-3 gap-2 sm:max-lg:grid-cols-6">
          {clip.voices.map((code, i) => {
            const l = languageOf(code);
            return (
              <button
                key={code}
                type="button"
                lang={i === 0 ? "en" : l.code}
                onClick={() => hear(i)}
                aria-pressed={i === active}
                aria-label={i === 0 ? `Original, in ${l.name}` : `Hear it in ${l.name}`}
                className={cn(
                  "h-11 rounded-full text-ui font-medium ring-1 transition-colors duration-300 ring-inset",
                  i === active
                    ? "bg-white text-ink ring-white"
                    : "text-white/80 ring-white/15 hover:text-white hover:ring-white/40",
                )}
              >
                {/* the speaker's own voice: every other one here is our dub */}
                {i === 0 ? "Original" : l.native}
              </button>
            );
          })}
        </div>
        <Button
          variant="light"
          arrow
          wide
          className="mt-5"
          onClick={handleToggle}
          aria-label={isHeard ? `Hearing in ${language}. Pause` : undefined}
          icon={isHeard ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
        >
          {/* names the language in English too: not everyone can read the scripts above */}
          {isHeard ? `Hearing in ${language}` : `Hear it in ${language}`}
        </Button>
      </div>

      <ClipNote
        credit={clip.credit}
        opens="up"
        className="relative -mt-1 mr-5 mb-5 ml-auto w-fit sm:mr-8 sm:mb-8 lg:absolute lg:right-6 lg:bottom-6 lg:m-0"
      />

      {clip.voices.map((code, i) => (
        <audio
          key={code}
          ref={(el) => {
            audios.current[i] = el;
          }}
          src={`${clip.folder}/${code}.m4a`}
          preload="none"
          onPlaying={() => handleVoicePlaying(i)}
        />
      ))}
    </div>
  );
}

/** A real dub, right after the hero, in a window of its own. The wheel steps aside for it. */
export function Results() {
  if (!RESULT) return null;

  return (
    <section
      id="results"
      aria-label="Hear a real Voctan dub"
      {...ringData({
        // where the hero leaves it: the window slides over it
        at: "x:.76 y:.51 r:.4 rot:-60 c:1 o:0",
        m: "x:.5 y:.89 r:.25 rot:-60 c:1 o:0",
        lit: RESULT.voices.slice(0, 2).join(","),
      })}
      className="relative px-2 section-y sm:px-3"
    >
      <Player clip={RESULT} />
    </section>
  );
}
