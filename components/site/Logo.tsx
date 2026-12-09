import { cn } from "@/lib/cn";

/** The full VOCTAN wordmark. Takes the current text colour; size it by width or height. */
export function Wordmark({ className }: { className?: string }) {
  return <span role="img" aria-label="Voctan" className={cn("wordmark", className)} />;
}

/*
  Where the three voice bars sit in voctan-mark.png (570 × 443), as percentages,
  so the live mark draws them in exactly the same place as the logo.
*/
const BARS = [
  { left: 36.4, top: 11.63, width: 5.18, height: 20.65 },
  { left: 47.28, top: 1.47, width: 4.82, height: 43.45 },
  { left: 57.98, top: 11.63, width: 5, height: 20.65 },
];

/**
 * The V with the three voice bars, on its own. Decorative.
 * `live`: the bars move like a voice level meter (the V alone is voctan-mark-v.png).
 */
export function Mark({ className, live = false }: { className?: string; live?: boolean }) {
  if (!live) return <span aria-hidden className={cn("mark", className)} />;
  return (
    <span aria-hidden className={cn("mark-live", className)}>
      <span className="mark-v absolute inset-0" />
      {BARS.map((b, i) => (
        <span
          key={i}
          className="absolute flex items-center"
          style={{ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` }}
        >
          <span className="mark-bar block w-full rounded-full bg-current" />
        </span>
      ))}
    </span>
  );
}
