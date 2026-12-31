import { cn } from "@/lib/cn";
import { socials, type SocialId } from "@/lib/site";

/** The signs of other companies, which our icon set does not have. All in a 24 by 24 box. */
const SIGNS: Record<SocialId, string> = {
  x: "M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.68l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z",
  linkedin:
    "M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13Zm1.78 13.02H3.55V9h3.57v11.45ZM20 0H4a4 4 0 0 0-4 4v16a4 4 0 0 0 4 4h16a4 4 0 0 0 4-4V4a4 4 0 0 0-4-4Z",
  instagram:
    "M7 0h10a7 7 0 0 1 7 7v10a7 7 0 0 1-7 7H7a7 7 0 0 1-7-7V7a7 7 0 0 1 7-7Zm0 2.2A4.8 4.8 0 0 0 2.2 7v10A4.8 4.8 0 0 0 7 21.8h10a4.8 4.8 0 0 0 4.8-4.8V7A4.8 4.8 0 0 0 17 2.2H7Zm5 3.65a6.15 6.15 0 1 1 0 12.3 6.15 6.15 0 0 1 0-12.3Zm0 2.2a3.95 3.95 0 1 0 0 7.9 3.95 3.95 0 0 0 0-7.9Zm6.4-3.9a1.45 1.45 0 1 1 0 2.9 1.45 1.45 0 0 1 0-2.9Z",
};

export function SocialSign({ id, className }: { id: SocialId; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("flex-none overflow-visible", className)}>
      <path d={SIGNS[id]} fillRule="evenodd" />
    </svg>
  );
}

/** Voctan on X, Instagram and LinkedIn, as round buttons on a dark surface. */
export function Socials({ className }: { className?: string }) {
  return (
    <ul className={cn("flex gap-2", className)}>
      {socials.map((s) => (
        <li key={s.id}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Voctan on ${s.name}, opens in a new tab`}
            title={s.name}
            className="grid size-11 place-items-center rounded-full border border-white/25 fill-white transition-colors hover:border-white hover:bg-white hover:fill-ink"
          >
            <SocialSign id={s.id} className="size-4" />
          </a>
        </li>
      ))}
    </ul>
  );
}
