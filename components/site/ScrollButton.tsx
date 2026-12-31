"use client";

import { ArrowDown } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { scrollToY } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/cn";
import { isAppRoute } from "@/lib/site";

/** How close to the end of the page, in screens, the arrow turns to take the visitor back up. */
const NEAR_END = 0.6;

/**
 * The round button in the bottom right corner of every site page (the author, 30 December). Pointing down, it takes the
 * visitor straight to the bottom (the author's choice). Near the end of the page it turns round and goes white, to stand
 * out on the dark footer, and takes the visitor back to the top. Not on pages too short to scroll, and not in the dub app, which has its own
 * frame.
 */
export function ScrollButton() {
  const pathname = usePathname();
  const [isAtEnd, setIsAtEnd] = useState(false);
  const [canScroll, setCanScroll] = useState(false);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const page = document.documentElement.scrollHeight;
      const screen = window.innerHeight;
      setCanScroll(page > screen * 1.3);
      setIsAtEnd(window.scrollY + screen >= page - screen * NEAR_END);
    };
    const onChange = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onChange, { passive: true });
    window.addEventListener("resize", onChange);
    // pages grow as images and fonts arrive
    const grow = new ResizeObserver(onChange);
    grow.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onChange);
      window.removeEventListener("resize", onChange);
      grow.disconnect();
    };
  }, [pathname]);

  if (isAppRoute(pathname)) return null;

  const handleClick = () => scrollToY(isAtEnd ? 0 : document.documentElement.scrollHeight - window.innerHeight);

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={isAtEnd ? "Back to top" : "Go to the bottom"}
      title={isAtEnd ? "Back to top" : "Go to the bottom"}
      className={cn(
        "fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 grid size-11 place-items-center rounded-full shadow-soft transition-[background-color,color,opacity,visibility,translate] duration-500 ease-(--ease-out-soft) sm:right-6 sm:bottom-6 sm:size-12",
        isAtEnd
          ? "bg-white text-ink ring-1 ring-ink/10 hover:bg-violet-50"
          : "graphite bg-ink text-white ring-1 ring-white/10 hover:bg-violet-700",
        !canScroll && "invisible translate-y-3 opacity-0",
      )}
    >
      <ArrowDown
        aria-hidden
        className={cn("size-5 transition-transform duration-500 ease-(--ease-out-soft)", isAtEnd && "rotate-180")}
      />
    </button>
  );
}
