import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Stacked children that take turns, one language at a time (globals.css, .cycle). */
export function Cycle({ children, className }: { children: ReactNode[]; className?: string }) {
  return (
    <span className={cn("cycle", className)}>
      {children.map((c, i) => (
        <span key={i} style={{ "--n": i } as CSSProperties}>
          {c}
        </span>
      ))}
    </span>
  );
}
