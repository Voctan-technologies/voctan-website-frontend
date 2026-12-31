import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Voctan's buttons. The look lives in app/globals.css (.btn and friends).
 *
 * dark        – the main action on light surfaces: black with a purple end
 * light       – the main action on dark surfaces: white with a purple end
 * ghost-dark  – the quieter action on light surfaces: white with a hairline
 * ghost-light – the quieter action on dark surfaces
 * danger      – deletes something for good
 *
 * With `arrow` the button is cut in two like the O of our logo: the label, and an end piece with the three voice bars.
 * Keep that for the one thing we want people to do; everything else is one plain piece.
 */
export type ButtonVariant = "dark" | "light" | "ghost-dark" | "ghost-light" | "danger";
export type ButtonSize = "sm" | "md";

type Common = {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** a call to action: the cut, and the end piece with our three voice bars */
  arrow?: boolean;
  /** stands in the end piece instead of the bars, e.g. a spinner while sending */
  icon?: ReactNode;
  /** a small icon before the label, where it helps to tell buttons apart */
  lead?: ReactNode;
  /** full width; with `arrow` the label stands on the left (phone menus, form footers) */
  wide?: boolean;
  className?: string;
};

type Look = Omit<Common, "children" | "icon" | "lead">;

/** For the few buttons that are not made here, such as the Google link. */
export const buttonClass = ({ variant = "dark", size = "md", arrow, wide, className }: Look = {}) =>
  cn("btn", `btn-${variant}`, size === "sm" && "btn-sm", arrow && "btn-cut", wide && "btn-wide", className);

const BARS = (
  <>
    <span className="btn-bar" />
    <span className="btn-bar" />
    <span className="btn-bar" />
  </>
);

function Inside({ arrow, icon, lead, children }: Pick<Common, "arrow" | "icon" | "lead" | "children">) {
  const label = (
    <>
      {lead}
      <span className="min-w-0 truncate">{children}</span>
    </>
  );
  if (!arrow) return label;
  return (
    <>
      <span className="btn-label">{label}</span>
      <span aria-hidden className="btn-mark">
        {icon ?? BARS}
      </span>
    </>
  );
}

/** A button-styled link. Pages of this site go through the router; mail and files are plain links. */
export function ButtonLink({
  href,
  children,
  icon,
  lead,
  download,
  ...look
}: Common & { href: string; download?: boolean }) {
  const inside = (
    <Inside arrow={look.arrow} icon={icon} lead={lead}>
      {children}
    </Inside>
  );
  if (href.startsWith("/") && !/\.\w+$/.test(href))
    return (
      <Link href={href} className={buttonClass(look)}>
        {inside}
      </Link>
    );
  return (
    <a href={href} download={download} className={buttonClass(look)}>
      {inside}
    </a>
  );
}

/** The same look as a real button, for forms and actions. */
export function Button({
  children,
  arrow,
  icon,
  lead,
  variant,
  size,
  wide,
  className,
  type = "button",
  ...rest
}: Common & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">) {
  return (
    <button type={type} className={buttonClass({ variant, size, arrow, wide, className })} {...rest}>
      <Inside arrow={arrow} icon={icon} lead={lead}>
        {children}
      </Inside>
    </button>
  );
}
