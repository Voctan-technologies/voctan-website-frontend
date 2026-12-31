import { Check } from "lucide-react";
import { cn } from "@/lib/cn";

/** A tick in a round badge, for what a plan has. `tone`: black on light cards, violet for our pick, white on dark ones. */
export function Tick({ tone = "ink", className }: { tone?: "ink" | "violet" | "white"; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-[1.2rem] flex-none place-items-center rounded-full",
        tone === "ink" && "bg-ink text-white",
        tone === "violet" && "bg-violet-600 text-white",
        tone === "white" && "bg-white text-ink",
        className,
      )}
    >
      <Check strokeWidth={3} className="size-3" />
    </span>
  );
}
