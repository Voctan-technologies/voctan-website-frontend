"use client";

import { LoaderCircle } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export type PlayerChoice = {
  id: string;
  label: string;
  /** language code, so the label renders in the right script */
  lang?: string;
  ready: boolean;
  /** still being made: shown with a spinner */
  working?: boolean;
};

/** A round icon button for the top-right corner of the player, such as download. */
export function PlayerAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-full text-white/85 transition-colors hover:bg-white hover:text-ink"
    >
      {children}
    </button>
  );
}

/**
 * One big player for the original and every finished dub. The switcher sits
 * on the video itself (top left), and switching keeps the place (and keeps
 * playing), so the same moment can be heard in each language. `actions` go in
 * the top right, for downloads.
 */
export function DubPlayer({
  choices,
  value,
  onChange,
  src,
  placeholder,
  onMediaError,
  actions,
  fill,
  videoRef,
  onTime,
  onShape,
}: {
  choices: PlayerChoice[];
  value: string;
  onChange: (id: string) => void;
  /** what to play; empty shows the placeholder */
  src: string;
  placeholder: ReactNode;
  onMediaError: (id: string) => void;
  actions?: ReactNode;
  /** fill the box it is in (the studio), instead of keeping the video's shape */
  fill?: boolean;
  /** the video element, for a caller that seeks (the lines under it) */
  videoRef?: RefObject<HTMLVideoElement | null>;
  /** where the video is, a few times a second while it plays */
  onTime?: (seconds: number) => void;
  /** the video's shape, width over height, once it is known (the editor sizes its box by it) */
  onShape?: (ratio: number) => void;
}) {
  const own = useRef<HTMLVideoElement>(null);
  const video = videoRef ?? own;
  const [playing, setPlaying] = useState(false);
  const [portrait, setPortrait] = useState(false);

  // the source is set by hand, so the old one can be read first: same moment, same play state
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (!src) return void v.pause();
    if (v.getAttribute("src") === src) return;
    const had = v.readyState > 0;
    const at = had ? v.currentTime : 0;
    const resume = had && !v.paused && !v.ended;
    v.src = src;
    if (!at && !resume) return;
    const seek = () => {
      v.currentTime = Number.isFinite(v.duration) ? Math.min(at, Math.max(0, v.duration - 0.1)) : at;
      if (resume) v.play().catch(() => {});
    };
    v.addEventListener("loadedmetadata", seek, { once: true });
    return () => v.removeEventListener("loadedmetadata", seek);
  }, [src, video]);

  return (
    <div
      className={cn(
        "group relative w-full overflow-hidden bg-charcoal",
        fill
          ? "size-full rounded-[inherit]"
          : /* tall videos get a tall frame, short enough to keep the download bar in view */
            cn(
              "rounded-[24px]",
              portrait ? "aspect-[3/4] max-h-[clamp(360px,calc(100dvh-300px),640px)]" : "aspect-video",
            ),
      )}
    >
      <video
        ref={video}
        controls
        playsInline
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={onTime ? (e) => onTime(e.currentTarget.currentTime) : undefined}
        onSeeked={onTime ? (e) => onTime(e.currentTarget.currentTime) : undefined}
        onLoadedMetadata={(e) => {
          const { videoWidth: w, videoHeight: h } = e.currentTarget;
          setPortrait(h > w);
          if (w && h) onShape?.(w / h);
        }}
        onError={() => onMediaError(value)}
        className="absolute inset-0 size-full object-contain"
      />

      {!src ? (
        <div className="absolute inset-0 grid place-items-center bg-charcoal px-6 text-center text-sm text-white/60">
          {placeholder}
        </div>
      ) : null}

      {choices.length > 1 || actions ? (
        /* hidden while playing until the pointer is over the video; always there on touch screens */
        <div
          className={cn(
            "pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2 transition-opacity duration-300",
            playing &&
              src &&
              "opacity-0 group-hover:opacity-100 focus-within:opacity-100 [@media(hover:none)]:opacity-100",
          )}
        >
          {choices.length > 1 ? (
            <div
              role="group"
              aria-label="Watch in"
              className="pointer-events-auto flex min-w-0 gap-1 overflow-x-auto rounded-full bg-black/45 p-1 ring-1 ring-white/15 backdrop-blur-md [scrollbar-width:none]"
            >
              {choices.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  lang={c.lang}
                  disabled={!c.ready}
                  aria-pressed={value === c.id}
                  onClick={() => onChange(c.id)}
                  title={c.ready ? undefined : "Not ready yet"}
                  className="inline-flex h-8 flex-none items-center gap-1.5 rounded-full px-3 text-caption font-semibold whitespace-nowrap text-white/80 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-default disabled:text-white/35 disabled:hover:bg-transparent aria-pressed:bg-white aria-pressed:text-ink aria-pressed:hover:bg-white"
                >
                  {c.working ? <LoaderCircle aria-hidden className="size-3 animate-spin" /> : null}
                  {c.label}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          {actions ? (
            <div className="pointer-events-auto flex flex-none gap-1 rounded-full bg-black/45 p-1 ring-1 ring-white/15 backdrop-blur-md">
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
