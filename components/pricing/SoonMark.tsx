import { cn } from "@/lib/cn";

/** On anything the site shows that is not built yet: a feature of a plan, a product, a card. */
export function SoonMark({
  label = "Soon",
  isOnDark,
  className,
}: {
  label?: string;
  isOnDark?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        isOnDark ? "bg-white/12 text-white/80" : "bg-violet-100 text-violet-800",
        className,
      )}
    >
      {label}
    </span>
  );
}
