import { ArrowUpRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { SiteLink } from "@/components/site/Nav";
import { cn } from "@/lib/cn";
import { hueVars } from "@/lib/languages";

/* organic sticker outlines, one per tile in turn */
const SHAPES = [
  "58% 42% 55% 45% / 48% 60% 40% 52%",
  "45% 55% 40% 60% / 60% 45% 55% 40%",
  "62% 38% 48% 52% / 42% 56% 44% 58%",
  "40% 60% 58% 42% / 55% 40% 60% 45%",
  "52% 48% 38% 62% / 46% 62% 38% 54%",
];
const TILTS = [-8, 6, -4, 9, -10];

/**
 * A tile with a language sticker. On hover (mouse only), on keyboard focus or
 * while `active`, the sticker pops in with a springy overshoot, the tile takes
 * the language's tint and lifts, and the arrow appears (links only). On touch
 * the sticker shows statically at 70%. All CSS (globals.css, .sticker-tile).
 */
export function StickerTile({
  glyph,
  lang,
  index = 0,
  eyebrow,
  title,
  text,
  href,
  active,
  tone = "light",
  className,
  children,
}: {
  /** One or two letters of a script, e.g. "हि". */
  glyph: string;
  /** The glyph's language code: sets lang and picks the hue from the spectrum. */
  lang: string;
  /** Position in its group: picks the sticker's shape and tilt. */
  index?: number;
  eyebrow?: string;
  title: string;
  text: string;
  href?: string;
  /** Shows the hover state without a pointer (e.g. the step being explained). */
  active?: boolean;
  tone?: "light" | "dark";
  className?: string;
  children?: ReactNode;
}) {
  const style = {
    ...hueVars(lang),
    "--shape": SHAPES[index % SHAPES.length],
    "--tilt": `${TILTS[index % TILTS.length]}deg`,
  } as CSSProperties;
  return (
    <article
      className={cn("sticker-tile", tone === "dark" && "sticker-tile-dark", className)}
      style={style}
      data-on={active ? "1" : "0"}
    >
      <span aria-hidden className="sticker" lang={lang}>
        {glyph}
      </span>
      {eyebrow ? <p className="sticker-eyebrow font-mono text-xs tracking-[0.16em] uppercase">{eyebrow}</p> : null}
      <h3 className="mt-3 pr-16 text-title font-semibold tracking-[-0.01em]">
        {/* a link stretches over the whole tile (::after), so the tile is one target */}
        {href ? (
          <SiteLink href={href} className="tile-link">
            {title}
          </SiteLink>
        ) : (
          title
        )}
      </h3>
      <p className="sticker-text mt-2 leading-relaxed text-pretty">{text}</p>
      {children}
      {href ? <ArrowUpRight aria-hidden className="tile-arrow size-5" /> : null}
    </article>
  );
}
