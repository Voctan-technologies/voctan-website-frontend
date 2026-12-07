import { cn } from "@/lib/cn";

/** The full VOCTAN wordmark. Takes the current text colour; size it by width or height. */
export function Wordmark({ className }: { className?: string }) {
  return <span role="img" aria-label="Voctan" className={cn("wordmark", className)} />;
}

/** The V with the three voice bars, on its own. Decorative. */
export function Mark({ className }: { className?: string }) {
  return <span aria-hidden className={cn("mark", className)} />;
}
