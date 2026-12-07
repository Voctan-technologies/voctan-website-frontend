import type { ReactNode } from "react";
import { ringData, type RingStop } from "@/components/motion/ringBus";
import { cn } from "@/lib/cn";

/**
 * A headline in the wordmark's lettering: capitals, one colour. Each entry of
 * `lines` is one line, and slides up from behind a mask when it scrolls into
 * view (components/motion/Reveals). `reveal={false}` leaves the motion to the section.
 */
export function Title({
  as: Tag = "h2",
  lines,
  className,
  id,
  reveal = true,
}: {
  as?: "h1" | "h2" | "h3";
  lines: ReactNode[];
  className?: string;
  id?: string;
  reveal?: boolean;
}) {
  return (
    <Tag id={id} data-lines={reveal ? "" : undefined} className={cn("h-display", className)}>
      {lines.map((line, i) => (
        <span key={i} className="block overflow-hidden pt-[0.04em] pb-[0.08em]">
          <span data-line={reveal ? "" : undefined} className="block">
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
  size = "text-[clamp(2rem,4.2vw,3.4rem)]",
}: {
  lines: ReactNode[];
  lead?: ReactNode;
  tone?: "dark" | "light";
  layout?: "split" | "stack";
  className?: string;
  size?: string;
}) {
  const split = layout === "split";
  return (
    <div className={cn("grid gap-6", split && "lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16", className)}>
      <div>
        <Title lines={lines} className={cn(size, tone === "dark" ? "text-ink" : "text-white")} />
      </div>
      {lead ? (
        <p
          data-reveal
          className={cn(
            "max-w-md text-[1.05rem] leading-relaxed text-pretty",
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
    <section
      id={id}
      aria-label={label}
      {...ringData(ring)}
      className={cn("relative px-5 py-24 sm:px-10 lg:px-14 lg:py-32", className)}
    >
      <div className="mx-auto max-w-[1240px]">{children}</div>
    </section>
  );
}
