import type { ReactNode } from "react";
import { ringData, type RingStop } from "@/components/motion/ringBus";
import { cn } from "@/lib/cn";

/**
 * A headline in the wordmark's lettering: capitals, one colour. Each entry of
 * `lines` is one line, and slides up from behind a mask when it scrolls into
 * view (components/motion/Reveals). `reveal={false}` leaves the motion to the section.
 * `quiet`: how many of the last lines take a quieter shade of the same colour.
 */
export function Title({
  as: Tag = "h2",
  lines,
  className,
  id,
  reveal = true,
  quiet = 0,
}: {
  as?: "h1" | "h2" | "h3";
  lines: ReactNode[];
  className?: string;
  id?: string;
  reveal?: boolean;
  quiet?: number;
}) {
  return (
    <Tag id={id} data-lines={reveal ? "" : undefined} className={cn("h-display", className)}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pt-[0.04em] pb-[0.08em]">
          <span
            data-line={reveal ? "" : undefined}
            className={cn("block", i >= lines.length - quiet && "title-quiet")}
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Section opening: the headline, and a lead. The lead sits beside the headline on
 * wide screens (`split`), or under it (`stack`) when the ring needs the other side.
 */
export function SectionHead({
  lines,
  lead,
  tone = "dark",
  layout = "split",
  className,
  size = "text-h2",
  quiet,
}: {
  lines: ReactNode[];
  lead?: ReactNode;
  tone?: "dark" | "light";
  layout?: "split" | "stack";
  className?: string;
  size?: string;
  quiet?: number;
}) {
  const split = layout === "split";
  return (
    <div className={cn("grid gap-6", split && "lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16", className)}>
      <div>
        <Title lines={lines} quiet={quiet} className={cn(size, tone === "dark" ? "text-ink" : "text-white")} />
      </div>
      {lead ? (
        <p
          data-reveal
          className={cn(
            "max-w-md text-lead text-pretty",
            split && "lg:justify-self-end",
            tone === "dark" ? "text-muted" : "text-white/70",
          )}
        >
          {lead}
        </p>
      ) : null}
    </div>
  );
}

/** A section on the page's one shared background. No card around it, so the page reads as one piece. */
export function Block({
  id,
  children,
  className,
  label,
  ring,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
  label?: string;
  /** Where the voice ring travels when this section arrives (components/motion/VoiceRing). */
  ring?: RingStop;
}) {
  return (
    <section id={id} aria-label={label} {...ringData(ring)} className={cn("relative gutter section-y", className)}>
      <div className="mx-auto max-w-page">{children}</div>
    </section>
  );
}
