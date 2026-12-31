"use client";

import { Info } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";

/**
 * The label on a clip of someone else: says that the voice is AI, and opens a note that credits the speaker,
 * says they have nothing to do with us, and where to write. Every such clip on the site carries one.
 * Opens on hover, click or tap; closes with Escape, or a click elsewhere. `bare` is only the round info sign, which
 * opens on a click or tap alone (the author, 30 December, for the Solutions videos).
 */
export function ClipNote({
  credit,
  opens = "down",
  bare = false,
  className,
}: {
  bare?: boolean;
  /** who is seen and heard in the clip */
  credit: string;
  opens?: "up" | "down";
  /** where it sits. The note lines up with the label's right edge. */
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handlePointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setIsOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  return (
    <div
      ref={root}
      onPointerEnter={(e) => !bare && e.pointerType === "mouse" && setIsOpen(true)}
      onPointerLeave={(e) => !bare && e.pointerType === "mouse" && setIsOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setIsOpen(false)}
      className={cn("z-20", className)}
    >
      <button
        type="button"
        // a mouse has opened it already by being here, so only a tap or a key closes it again
        onClick={(e) =>
          setIsOpen((was) => (!bare && (e.nativeEvent as PointerEvent).pointerType === "mouse") || !was)
        }
        aria-expanded={isOpen}
        aria-controls={id}
        aria-label={bare ? "About this clip" : undefined}
        className={cn(
          "flex h-9 items-center justify-center rounded-full bg-charcoal/85 text-caption font-medium whitespace-nowrap text-white ring-1 ring-white/25 transition-colors duration-300 ring-inset hover:bg-charcoal hover:ring-white/50",
          bare ? "w-9" : "gap-2 pr-2.5 pl-3.5",
        )}
      >
        {bare ? null : "AI-dubbed demo"}
        <Info aria-hidden className="size-4" />
      </button>
      {/* the gap is padding, not margin, so the mouse can cross it to the address */}
      <div
        id={id}
        className={cn(
          "absolute right-0 w-[min(19rem,78vw)] transition-[opacity,visibility] duration-200",
          opens === "up" ? "bottom-full pb-2" : "top-full pt-2",
          !isOpen && "invisible opacity-0",
        )}
      >
        <div className="rounded-[20px] bg-white p-4 text-left text-caption leading-relaxed text-ink-soft shadow-card">
          <p className="font-medium text-ink">
            AI-dubbed demo. Not affiliated with or endorsed by the speaker.
          </p>
          <p className="mt-1.5">
            Credit: {credit}. For any issue, write to{" "}
            <a href={`mailto:${site.supportEmail}`} className="font-medium text-violet-700 underline underline-offset-2">
              {site.supportEmail}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
