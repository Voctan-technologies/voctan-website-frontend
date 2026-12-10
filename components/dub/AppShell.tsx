import { ArrowLeft, BookA, Clapperboard, Library, Mic, Plus } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/site/Logo";
import { cn } from "@/lib/cn";

/*
  The workspace frame for the product pages: a soft charcoal sidebar with the
  tools, and the work area on the light page. On phones the sidebar becomes a
  slim bar on top. Only "New dub" exists so far; the rest are marked Soon.
*/

const TOOLS = [
  { label: "New dub", icon: Clapperboard, href: "/dub", ready: true },
  { label: "My dubs", icon: Library, ready: false },
  { label: "Voices", icon: Mic, ready: false },
  { label: "Glossary", icon: BookA, ready: false },
];

function Soon() {
  return (
    <span className="ml-auto rounded-full bg-white/8 px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-white/45 uppercase">
      Soon
    </span>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      {/* the column keeps the gradient's last tone, so the sidebar never ends early on a long page */}
      <div className="hidden bg-[#25242c] lg:block">
        <aside className="charcoal sticky top-0 flex h-dvh flex-col px-4 pt-6 pb-5">
          <Link href="/" aria-label="Voctan home" className="px-3 text-white">
            <Wordmark className="h-[18px] w-auto" />
          </Link>

          <Link
            href="/dub"
            className="mt-8 flex h-11 items-center gap-2 rounded-full bg-white pr-4 pl-1.5 text-[0.92rem] font-medium text-ink transition-transform hover:-translate-y-px"
          >
            <span className="grid size-8 place-items-center rounded-full bg-charcoal text-white">
              <Plus aria-hidden className="size-4" />
            </span>
            New dub
          </Link>

          <nav aria-label="Workspace" className="mt-7">
            <ul className="space-y-1">
              {TOOLS.map((t) => (
                <li key={t.label}>
                  {t.ready ? (
                    <Link
                      href={t.href!}
                      aria-current="page"
                      className="flex h-10 items-center gap-3 rounded-xl bg-white/10 px-3 text-[0.92rem] text-white"
                    >
                      <t.icon aria-hidden className="size-[18px]" />
                      {t.label}
                    </Link>
                  ) : (
                    <span
                      aria-disabled
                      className="flex h-10 cursor-default items-center gap-3 rounded-xl px-3 text-[0.92rem] text-white/50"
                    >
                      <t.icon aria-hidden className="size-[18px]" />
                      {t.label}
                      <Soon />
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-auto space-y-4">
            <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/8">
              <p className="text-[0.82rem] font-medium text-white">Credits</p>
              <p className="mt-1 text-[0.8rem] leading-relaxed text-white/55">
                1 credit is 1 second of video in one language. Your balance shows here once you sign in.
              </p>
            </div>
            <Link
              href="/"
              className="flex items-center gap-2 px-3 text-[0.85rem] text-white/55 transition-colors hover:text-white"
            >
              <ArrowLeft aria-hidden className="size-4" />
              Back to voctan.com
            </Link>
          </div>
        </aside>
      </div>

      {/* phones and tablets: a slim bar instead of the sidebar */}
      <div className="charcoal sticky top-0 z-40 flex h-14 items-center justify-between px-4 lg:hidden">
        <Link href="/" aria-label="Voctan home" className="text-white">
          <Wordmark className="h-4 w-auto" />
        </Link>
        <span className={cn("flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[0.82rem] text-white")}>
          <Clapperboard aria-hidden className="size-4" />
          New dub
        </span>
      </div>

      <div className="min-w-0">{children}</div>
    </div>
  );
}
