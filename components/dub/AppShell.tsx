"use client";

import { ArrowLeft, BookA, Clapperboard, Library, LogOut, Mic, Plus, ShieldCheck, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Wordmark } from "@/components/site/Logo";
import { logout } from "@/lib/api";
import { cn } from "@/lib/cn";
import { adminHref, dubHref, jobsHref, loginPath } from "@/lib/site";
import { SessionProvider, useMaybeSession } from "./Session";

/*
  The workspace frame for the product pages: a soft charcoal sidebar with the
  tools, your credits and your account, and the work area on the light page.
  On phones the sidebar becomes a slim bar on top. It also holds the session
  (components/dub/Session), so every page inside knows who is signed in.
*/

const TOOLS: { label: string; icon: LucideIcon; href?: string }[] = [
  { label: "New dub", icon: Clapperboard, href: dubHref },
  { label: "My dubs", icon: Library, href: jobsHref },
  { label: "Voices", icon: Mic },
  { label: "Glossary", icon: BookA },
];

/** Only admins see this one (the API refuses everyone else anyway). */
const ADMIN_TOOL = { label: "Admin", icon: ShieldCheck, href: adminHref };

function useTools() {
  const session = useMaybeSession();
  return session?.me.user.role === "admin" ? [...TOOLS, ADMIN_TOOL] : TOOLS;
}

function Soon() {
  return (
    <span className="ml-auto rounded-full bg-white/8 px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-white/45 uppercase">
      Soon
    </span>
  );
}

function useSignOut() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return {
    busy,
    signOut: async () => {
      setBusy(true);
      try {
        await logout();
      } catch {
        // the cookie may already be gone; go to sign in either way
      }
      router.replace(loginPath);
    },
  };
}

function Credits() {
  const session = useMaybeSession();
  const balance = session?.me.credits.balance;
  return (
    <div className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/8">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-caption font-medium text-white">Credits</p>
        <p className="font-mono text-title leading-none text-white tabular-nums">
          {balance === undefined ? "…" : balance.toLocaleString("en-IN")}
        </p>
      </div>
      <p className="mt-2 text-caption leading-relaxed text-white/55">1 credit is 1 second of video in one language.</p>
    </div>
  );
}

function Account() {
  const session = useMaybeSession();
  const { busy, signOut } = useSignOut();
  if (!session) return null;
  const { user } = session.me;
  return (
    <div className="flex items-center gap-3 px-1">
      <span className="grid size-9 flex-none place-items-center rounded-full bg-white/12 text-sm font-semibold text-white uppercase">
        {(user.name || user.email).slice(0, 1)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-white">{user.name || user.email.split("@")[0]}</p>
        <p className="truncate text-caption text-white/50">{user.email}</p>
      </div>
      <button
        type="button"
        onClick={signOut}
        disabled={busy}
        aria-label="Sign out"
        title="Sign out"
        className="grid size-9 flex-none place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
      >
        <LogOut aria-hidden className="size-4" />
      </button>
    </div>
  );
}

function Sidebar() {
  const path = usePathname();
  const tools = useTools();
  return (
    <div className="hidden bg-[#25242c] lg:block">
      {/* the column keeps the gradient's last tone, so the sidebar never ends early on a long page */}
      <aside className="charcoal sticky top-0 flex h-dvh flex-col px-4 pt-6 pb-5">
        <Link href="/" aria-label="Voctan home" className="px-3 text-white">
          <Wordmark className="h-[18px] w-auto" />
        </Link>

        <Link
          href={dubHref}
          className="mt-8 flex h-11 items-center gap-2 rounded-full bg-white pr-4 pl-1.5 text-ui font-medium text-ink transition-transform hover:-translate-y-px"
        >
          <span className="grid size-8 place-items-center rounded-full bg-charcoal text-white">
            <Plus aria-hidden className="size-4" />
          </span>
          New dub
        </Link>

        <nav aria-label="Workspace" className="mt-7">
          <ul className="space-y-1">
            {tools.map((t) => (
              <li key={t.label}>
                {t.href ? (
                  <Link
                    href={t.href}
                    aria-current={path === t.href ? "page" : undefined}
                    className={cn(
                      "flex h-10 items-center gap-3 rounded-xl px-3 text-ui transition-colors",
                      path === t.href
                        ? "bg-white/10 text-white"
                        : "text-white/70 hover:bg-white/[0.06] hover:text-white",
                    )}
                  >
                    <t.icon aria-hidden className="size-[18px]" />
                    {t.label}
                  </Link>
                ) : (
                  <span
                    aria-disabled
                    className="flex h-10 cursor-default items-center gap-3 rounded-xl px-3 text-ui text-white/50"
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
          <Credits />
          <Account />
          <Link
            href="/"
            className="flex items-center gap-2 px-3 text-sm text-white/55 transition-colors hover:text-white"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Back to voctan.com
          </Link>
        </div>
      </aside>
    </div>
  );
}

/** Phones and tablets: a slim bar instead of the sidebar. */
function TopBar() {
  const path = usePathname();
  const session = useMaybeSession();
  const tools = useTools();
  const { busy, signOut } = useSignOut();
  return (
    <div className="charcoal sticky top-0 z-40 flex h-14 items-center gap-2 px-4 lg:hidden">
      <Link href="/" aria-label="Voctan home" className="mr-auto text-white">
        <Wordmark className="h-4 w-auto" />
      </Link>
      {session ? (
        <span className="rounded-full bg-white/10 px-2.5 py-1 font-mono text-caption text-white tabular-nums">
          {session.me.credits.balance.toLocaleString("en-IN")} cr
        </span>
      ) : null}
      {tools
        .filter((t) => t.href)
        .map((t) => (
          <Link
            key={t.label}
            href={t.href!}
            aria-label={t.label}
            aria-current={path === t.href ? "page" : undefined}
            className={cn(
              "grid size-9 place-items-center rounded-full text-white transition-colors",
              path === t.href ? "bg-white/15" : "hover:bg-white/10",
            )}
          >
            <t.icon aria-hidden className="size-4" />
          </Link>
        ))}
      {session ? (
        <button
          type="button"
          onClick={signOut}
          disabled={busy}
          aria-label="Sign out"
          className="grid size-9 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white"
        >
          <LogOut aria-hidden className="size-4" />
        </button>
      ) : null}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SessionProvider
      frame={(inner) => (
        <div className="min-h-dvh lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
          <Sidebar />
          <TopBar />
          <div className="min-w-0">{inner}</div>
          {/* preview mode (lib/preview.ts): written out so a production build drops it */}
          {process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DUB_PREVIEW !== "off" ? (
            <p
              title="next dev shows sample data. Put NEXT_PUBLIC_DUB_PREVIEW=off in .env.local to use the real API."
              className="fixed right-3 bottom-3 z-40 rounded-full bg-amber-50 px-3 py-1.5 text-caption font-medium text-amber-900 shadow-sm ring-1 ring-amber-200"
            >
              Sample data, dev only
            </p>
          ) : null}
        </div>
      )}
    >
      {children}
    </SessionProvider>
  );
}
