"use client";

import { Plus, type LucideIcon } from "lucide-react";
import { useId, type ReactNode } from "react";
import { LookingO } from "@/components/site/FallingO";
import { LogoFlow, WordmarkTrace } from "@/components/site/LogoMotion";
import { cn } from "@/lib/cn";
import { ALL_LANGUAGES } from "@/lib/languages";

/*
 * The dub app's three waiting pictures, error and empty drawn from the site's pale rings (globals.css, "Dub app states"):
 * - loading: the logo alone, with nothing round it: the whole word tracing itself while the app opens, and the mark with
 *   ink flowing through it for a wait inside a page (components/site/LogoMotion.tsx);
 * - error: the rings are broken, every one at the same place, like a crack running out from a dark centre;
 * - empty: the languages are written round the outer ring and turn slowly about an empty video frame.
 */

const C = 120;
const around = (r: number) => 2 * Math.PI * r;

/** The pale rings every state stands on. */
function Rings({ radii, className }: { radii: number[]; className?: string }) {
  return (
    <svg viewBox="0 0 240 240" aria-hidden className={cn("absolute inset-0 size-full", className)}>
      {radii.map((r) => (
        <circle key={r} cx={C} cy={C} r={r} fill="none" stroke="currentColor" strokeWidth="1" />
      ))}
    </svg>
  );
}

function Stage({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("dub-stage relative grid size-[14rem] place-items-center sm:size-60", className)}>
      {children}
    </div>
  );
}

/**
 * Waiting for the API: only the logo. `word` while the app opens (VOCTAN tracing itself), the mark with ink flowing
 * through it for a wait inside a page. The label is for screen readers.
 */
export function LoadingState({
  label,
  look = "flow",
  className,
}: {
  label: string;
  look?: "word" | "flow";
  className?: string;
}) {
  return (
    <div role="status" className={cn("grid place-items-center px-4 py-24 sm:py-32", className)}>
      {look === "word" ? (
        <WordmarkTrace className="w-[230px] max-w-full text-ink" />
      ) : (
        <LogoFlow className="w-24 text-ink sm:w-28" />
      )}
      <span className="sr-only">{label}</span>
    </div>
  );
}

/**
 * A list with nothing in it for you, such as a search that found nothing: the O of the wordmark drops into the list,
 * looks along each row and falls out of the bottom, a zero. A short title and one way out, nothing more.
 */
export function NoMatches({ title, action, className }: { title: string; action: ReactNode; className?: string }) {
  return (
    <div className={cn("grid justify-items-center px-4 py-10 text-center", className)}>
      <LookingO className="w-full max-w-[340px]" />
      <h2 className="mt-5 h-display text-h4 text-ink">{title}</h2>
      <div className="mt-4">{action}</div>
    </div>
  );
}

/** Something went wrong: the rings break, all at the same place, out from a dark middle. */
export function ErrorState({
  icon: Icon,
  title,
  body,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  body?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const radii = [46, 64, 82, 100, 116];
  return (
    <div className={cn("flex flex-col items-center px-4 py-14 text-center sm:py-16", className)}>
      <Stage>
        <svg viewBox="0 0 240 240" aria-hidden className="dub-crack absolute inset-0 size-full text-violet-300">
          {radii.map((r, n) => {
            // the gap grows with the ring, so it reads as one straight crack
            const gap = 18 + n * 6;
            const line = around(r);
            return (
              <circle
                key={r}
                cx={C}
                cy={C}
                r={r}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.75 - n * 0.12}
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeDasharray={`${line - gap} ${gap}`}
                strokeDashoffset={-gap / 2}
                transform={`rotate(-40 ${C} ${C})`}
              />
            );
          })}
        </svg>
        <span className="graphite relative grid size-16 place-items-center rounded-full bg-ink text-white shadow-soft">
          <Icon aria-hidden className="size-6" strokeWidth={1.75} />
        </span>
      </Stage>
      <h2 className="mt-4 h-display text-h4 text-ink">{title}</h2>
      {body ? <p className="mt-2 max-w-sm text-sm leading-relaxed text-pretty text-muted">{body}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

const NAMES = ALL_LANGUAGES.map((l) => ({ code: l.code, text: l.native }));
const NAME_R = 104;

/** Nothing yet: an empty video frame, with every language it could come back in written round it. */
export function EmptyState({
  title,
  body,
  action,
  className,
}: {
  title: string;
  body?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const ring = useId();
  return (
    <div className={cn("flex flex-col items-center px-4 py-14 text-center sm:py-16", className)}>
      <Stage>
        <Rings radii={[54, 74, 90, 118]} className="text-violet-300/45" />
        <svg viewBox="0 0 240 240" aria-hidden className="dub-names absolute inset-0 size-full text-ink-soft">
          <path
            id={ring}
            fill="none"
            d={`M ${C} ${C - NAME_R} a ${NAME_R} ${NAME_R} 0 1 1 0 ${2 * NAME_R} a ${NAME_R} ${NAME_R} 0 1 1 0 ${-2 * NAME_R}`}
          />
          {/* each name whole, at an even place round the ring */}
          <text fill="currentColor" fillOpacity="0.6" fontSize="12" dominantBaseline="middle" textAnchor="middle">
            {NAMES.map((n, i) => (
              <textPath
                key={n.code}
                href={`#${ring}`}
                startOffset={`${((i + 0.5) * 100) / NAMES.length}%`}
                lang={n.code}
              >
                {n.text}
              </textPath>
            ))}
          </text>
        </svg>
        <span className="dub-frame relative grid aspect-video w-[6.75rem] place-items-center rounded-xl border-[1.5px] border-dashed border-violet-300 bg-white shadow-soft">
          <span className="grid size-8 place-items-center rounded-full bg-violet-50 text-violet-600">
            <Plus aria-hidden className="size-4" strokeWidth={2.25} />
          </span>
        </span>
      </Stage>
      <h2 className="mt-4 h-display text-h4 text-ink">{title}</h2>
      {body ? <p className="mt-2 max-w-sm text-sm leading-relaxed text-pretty text-muted">{body}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
