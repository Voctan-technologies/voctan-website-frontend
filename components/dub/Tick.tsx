import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A box to tick, with its text beside it. */
export function Tick({
  checked,
  onChange,
  required,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="relative flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-soft">
      <input
        type="checkbox"
        checked={checked}
        required={required}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid size-5 flex-none place-items-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
          checked ? "border-violet-700 bg-violet-700 text-white" : "border-faint bg-white",
        )}
      >
        {checked ? <Check strokeWidth={3} className="size-3.5" /> : null}
      </span>
      <span>{children}</span>
    </label>
  );
}
