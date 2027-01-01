import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { dubHref } from "@/lib/site";

/** Wider than this (width over height), a video is laid out as a wide one, like YouTube; else as a tall one, like a reel. */
const WIDE_FROM = 1.2;
export const isWide = (ratio: number) => ratio > WIDE_FROM;

/*
  The editor's frame: one dub, opened from My dubs. Watch on the left, change the lines on the right, in one screen where
  only the lines scroll. Laid out by the video's shape (the author, 1 January 2027: "landscape (YouTube) or portrait
  (Insta)", each its own layout):

    tall, a reel                                  wide, a YouTube video
    [ bar                                   ]     [ bar                                     ]
    [ phone-  | languages                   ]     [ the video, big       | languages        ]
    [ shaped  | the lines, in three columns:]     [                      | the lines, time  ]
    [ video   | time, what was said, the dub]     [ timeline             | and what was said]
    [ timeline| the next step               ]     [ now playing, large   | over the dub box ]

  The video and its timeline share one white card, the player. A tall video stands in the middle of it with room around
  it (the author: "a bit more breathing space"); the column is that wide and the lines get the rest. A wide video fills
  its card and takes what is left beside a 30rem column of lines, no more than fits over the "now playing" card, which
  shows the line that plays in large type. Only the lines scroll (data-lenis-prevent, or the smooth page scroll takes the wheel).
  It goes by the room beside the sidebar (a container query: 48rem for a tall video, 56rem for a wide one); narrower it
  stacks, the video, the timeline, then the lines, and the page scrolls with the languages kept on top.
*/
export function EditorLayout({
  ratio = 16 / 9,
  bar,
  stage,
  timeline,
  nowPlaying,
  languages,
  side,
}: {
  /** the video's width over its height */
  ratio?: number;
  bar: ReactNode;
  /** the video */
  stage: ReactNode;
  timeline?: ReactNode;
  /** the line that plays, large: only a wide video has room for it */
  nowPlaying?: ReactNode;
  /** the languages, over the lines: they pick the video and the lines */
  languages?: ReactNode;
  /** the lines, or how the dub stands while it has none */
  side: ReactNode;
}) {
  const wide = isWide(ratio);
  return (
    <main id="top" className="@container/editor" style={{ "--r": ratio } as CSSProperties}>
      <div
        className={cn(
          "flex flex-col gap-3 p-3 sm:p-4",
          wide
            ? "@4xl/editor:grid @4xl/editor:h-dvh @4xl/editor:grid-cols-[clamp(420px,calc((100dvh_-_380px)*var(--r)),calc(100%_-_30rem))_minmax(0,1fr)] @4xl/editor:grid-rows-[auto_minmax(0,1fr)] @4xl/editor:overflow-hidden"
            : "@3xl/editor:grid @3xl/editor:h-dvh @3xl/editor:grid-cols-[clamp(300px,calc((100dvh_-_230px)*var(--r)_+_96px),46%)_minmax(0,1fr)] @3xl/editor:grid-rows-[auto_minmax(0,1fr)] @3xl/editor:overflow-hidden",
        )}
      >
        <div className={wide ? "@4xl/editor:col-span-2" : "@3xl/editor:col-span-2"}>{bar}</div>

        {/* the player (the video and its timeline), and for a wide video the line that plays */}
        <div className={cn("flex min-w-0 flex-col gap-3", wide ? "@4xl/editor:min-h-0" : "@3xl/editor:min-h-0")}>
          <div
            className={cn(
              "flex flex-col rounded-[20px] bg-white p-3 ring-1 ring-line",
              // a tall video: the card fills the column, the video stands in the middle of it with room around it
              !wide && "@3xl/editor:min-h-0 @3xl/editor:flex-1 @3xl/editor:p-5",
            )}
          >
            <div
              className={cn(
                // stacked: in the middle, about half the screen tall
                "mx-auto w-[min(100%,calc(clamp(220px,50dvh,520px)*var(--r)))]",
                wide
                  ? "@4xl/editor:w-full"
                  : // a tall video in the grid: as big as fits in the room the card has, in its own shape (the room is a
                    // size container, so the video can be sized by its width and its height at once)
                    "@3xl/editor:flex @3xl/editor:min-h-0 @3xl/editor:w-full @3xl/editor:flex-1 @3xl/editor:items-center @3xl/editor:justify-center @3xl/editor:py-2 @3xl/editor:[container-type:size] @3xl/editor:*:w-[min(100cqw,calc(100cqh*var(--r)))]",
              )}
            >
              {stage}
            </div>
            {timeline ? (
              <div className={cn("mt-3 flex-none border-t border-line pt-3", !wide && "@3xl/editor:mt-4")}>
                {timeline}
              </div>
            ) : null}
          </div>
          {wide && nowPlaying ? (
            <div className="hidden min-h-0 flex-1 @4xl/editor:flex [&>*]:flex-1">{nowPlaying}</div>
          ) : null}
        </div>

        <section
          aria-label="Lines"
          className={cn(
            "@container/lines flex min-w-0 flex-col rounded-[20px] bg-white ring-1 ring-line",
            wide ? "@4xl/editor:min-h-0" : "@3xl/editor:min-h-0",
          )}
        >
          {languages ? (
            <div
              className={cn(
                "sticky top-14 z-20 flex-none rounded-t-[20px] border-b border-line bg-white p-2 lg:top-0",
                wide ? "@4xl/editor:static" : "@3xl/editor:static",
              )}
            >
              {languages}
            </div>
          ) : null}
          {side}
        </section>
      </div>
    </main>
  );
}

/** The small title over a group inside a panel, with something on its right. */
export function PanelHead({ title, aside, className }: { title: ReactNode; aside?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {aside ? <div className="flex items-center gap-2 text-caption text-muted">{aside}</div> : null}
    </div>
  );
}

/** The video's box, in the video's own shape (`--r`, set by the layout, which also sets its width). */
export function Stage({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("charcoal relative aspect-[var(--r)] w-full overflow-hidden rounded-[20px]", className)}>
      {children}
    </div>
  );
}

/** The bar over the editor: back to My dubs, what is open, and the actions on the right. */
export function Bar({
  title,
  sub,
  center,
  action,
}: {
  title: ReactNode;
  sub?: ReactNode;
  center?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 @3xl/editor:flex-nowrap">
      <Link
        href={dubHref}
        className="inline-flex h-10 flex-none items-center gap-2 rounded-full bg-white pr-4 pl-3 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:bg-ink hover:text-white"
      >
        <ArrowLeft aria-hidden className="size-4" />
        My dubs
      </Link>
      {/* phones: the title gets a row of its own under the back link and the actions */}
      <div className="order-last w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
        <h1 className="truncate text-[15px] font-semibold text-ink">{title}</h1>
        {sub ? <div className="mt-0.5 truncate text-caption text-muted">{sub}</div> : null}
      </div>
      {center ? <div className="order-last w-full @3xl/editor:order-none @3xl/editor:w-auto">{center}</div> : null}
      {action ? <div className="ml-auto flex items-center gap-2.5 sm:ml-0">{action}</div> : null}
    </div>
  );
}
