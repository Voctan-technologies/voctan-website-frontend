import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "dark" | "light" | "ghost-dark" | "ghost-light";

const styles: Record<Variant, string> = {
  dark: "btn-charcoal",
  light: "bg-white text-ink hover:bg-violet-50",
  "ghost-dark": "border border-ink/15 text-ink hover:bg-ink/5",
  "ghost-light": "border border-white/20 bg-white/[0.04] text-white hover:bg-white/10",
};

/** Pill link. `arrow` adds the round arrow tile used on the main calls to action. */
export function ButtonLink({
  href,
  children,
  variant = "dark",
  size = "md",
  arrow = false,
  className,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: "sm" | "md";
  arrow?: boolean;
  className?: string;
}) {
  const md = size === "md";
  // pages of this site go through the router; mail and files (a path ending in .pdf etc.) are plain links
  const Tag = href.startsWith("/") && !/\.\w+$/.test(href) ? Link : "a";
  return (
    <Tag
      href={href}
      className={cn(
        "group inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-colors duration-300",
        md ? "h-12 px-6 text-[0.95rem]" : "h-10 px-4.5 text-sm",
        arrow && (md ? "pr-1.5" : "pr-1"),
        styles[variant],
        className,
      )}
    >
      {children}
      {arrow ? (
        <span
          className={cn(
            "ml-1 grid place-items-center rounded-full transition-transform duration-300 group-hover:rotate-45",
            md ? "size-9" : "size-8",
            variant === "dark" ? "bg-white text-ink" : "bg-charcoal text-white",
          )}
        >
          <ArrowUpRight aria-hidden strokeWidth={2.2} className="size-4" />
        </span>
      ) : null}
    </Tag>
  );
}
