"use client";

import {
  ArrowLeft,
  BookA,
  Library,
  LogOut,
  Mic,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useId, useState, useSyncExternalStore, type ReactNode } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { Mark, Wordmark } from "@/components/site/Logo";
import { logout } from "@/lib/api";
import { cn } from "@/lib/cn";
import { hasConsent, PREFS_KEY } from "@/lib/consent";
import { accountHref, adminHref, dubHref, glossaryHref, loginPath } from "@/lib/site";
import { SessionProvider, useMaybeSession } from "./Session";

/*
  The workspace frame for the product pages: a soft charcoal sidebar with the
  tools, your credits and your account, and the work area on the light page.
  It folds to a slim rail of icons.
  On phones the sidebar becomes a slim bar on top. It also holds the session
  (components/dub/Session), so every page inside knows who is signed in.
*/

const TOOLS: { label: string; icon: LucideIcon; href?: string }[] = [
  // My dubs is also where a new dub starts (1 January 2027)
  { label: "My dubs", icon: Library, href: dubHref },
  { label: "Voices", icon: Mic },
  // the saved glossary (page back on 1 January 2027; it went with the studio)
  { label: "Glossary", icon: BookA, href: glossaryHref },
  { label: "Account", icon: UserRound, href: accountHref },
];

/** Only admins see this one (the API refuses everyone else anyway). */
const ADMIN_TOOL = { label: "Admin", icon: ShieldCheck, href: adminHref };

function useTools() {
  const session = useMaybeSession();
  return session?.me.user.role === "admin" ? [...TOOLS, ADMIN_TOOL] : TOOLS;
}

/*
  Folded or not. Every page brings its own frame, so this lives outside React and stays the same from page to page.
  It is remembered for the next visit only if the visitor allows Functional storage.
*/
let isFolded: boolean | null = null;
const readFold = () => {
  if (isFolded === null) {
    try {
      isFolded =
        hasConsent("functional") &&
        JSON.parse(window.localStorage.getItem(PREFS_KEY) ?? "{}")?.isSidebarFolded === true;
    } catch {
      isFolded = false;
    }
  }
  return isFolded;
};
const watchers = new Set<() => void>();
const watchFold = (fn: () => void) => {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
};
const toggleFold = () => {
  isFolded = !readFold();
  try {
    if (hasConsent("functional")) window.localStorage.setItem(PREFS_KEY, JSON.stringify({ isSidebarFolded: isFolded }));
  } catch {
    // storage blocked: it still folds, and is forgotten on reload
  }
  watchers.forEach((fn) => fn());
};
const useIsFolded = () => useSyncExternalStore(watchFold, readFold, () => false);

/** Text in the sidebar that fades when it folds. It stays there for screen readers. */
const fade = (isHidden: boolean) =>
  cn("whitespace-nowrap transition-opacity duration-200", isHidden ? "opacity-0" : "opacity-100 delay-100");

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

function Credits({ isFolded }: { isFolded: boolean }) {
  const session = useMaybeSession();
  const balance = session?.me.credits.balance;
  const amount = balance === undefined ? "…" : balance.toLocaleString("en-IN");
  if (isFolded)
    return (
      <p
        title={`${amount} credits. 1 credit is 1 second of video in one language.`}
        className="rounded-2xl bg-white/[0.06] py-2.5 text-center font-mono text-[11px] text-white tabular-nums ring-1 ring-white/8"
      >
        {amount}
        <span className="sr-only"> credits</span>
      </p>
    );
  return (
    <div className="w-[228px] rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/8">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-caption font-medium text-white">Credits</p>
        <p className="font-mono text-title leading-none text-white tabular-nums">{amount}</p>
      </div>
      <p className="mt-2 text-caption leading-relaxed text-white/55">1 credit is 1 second of video in one language.</p>
    </div>
  );
}

function Account({ isFolded }: { isFolded: boolean }) {
  const session = useMaybeSession();
  const { busy, signOut } = useSignOut();
  if (!session) return null;
  const { user } = session.me;
  const name = user.name || user.email.split("@")[0];
  return (
    <div className={cn("flex items-center gap-3", isFolded ? "flex-col" : "w-[228px] px-1")}>
      <span
        title={isFolded ? `${name}, ${user.email}` : undefined}
        className="grid size-9 flex-none place-items-center rounded-full bg-white/12 text-sm font-semibold text-white uppercase"
      >
        {(user.name || user.email).slice(0, 1)}
      </span>
      {isFolded ? null : (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-white">{name}</p>
          <p className="truncate text-caption text-white/50">{user.email}</p>
        </div>
      )}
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

function Sidebar({ isFolded }: { isFolded: boolean }) {
  const path = usePathname();
  const tools = useTools();
  // Next keeps the last page in the document, hidden, so a fixed id would be there twice
  const id = useId();
  // 44 px is what the folded sidebar has inside its padding, so an icon stands in the same place in both
  const item = "flex h-[44px] items-center gap-3 px-[13px] text-ui transition-[background-color,color,border-radius]";
  return (
    <div className="graphite hidden bg-[#25242c] lg:block">
      {/* the column keeps the gradient's last tone, so the sidebar never ends early on a long page */}
      <aside
        id={id}
        data-sidebar
        className="charcoal sticky top-0 flex h-dvh flex-col overflow-x-hidden overflow-y-auto px-[14px] pt-6 pb-5 [scrollbar-width:none]"
      >
        <div className={cn("flex items-center", isFolded ? "flex-col gap-4" : "justify-between pl-3")}>
          <Link href="/" aria-label="Voctan home" className="text-white">
            {isFolded ? <Mark className="block w-7" /> : <Wordmark className="block h-[18px] w-auto" />}
          </Link>
          <button
            type="button"
            onClick={toggleFold}
            aria-expanded={!isFolded}
            aria-controls={id}
            aria-label={isFolded ? "Open the sidebar" : "Fold the sidebar"}
            title={isFolded ? "Open the sidebar" : "Fold the sidebar"}
            className="grid size-[44px] flex-none place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            {isFolded ? (
              <PanelLeftOpen aria-hidden className="size-[18px]" />
            ) : (
              <PanelLeftClose aria-hidden className="size-[18px]" />
            )}
          </button>
        </div>

        {/* folded, the first tool below does the same */}
        {isFolded ? null : (
          <ButtonLink
            href={dubHref}
            variant="light"
            size="sm"
            arrow
            wide
            icon={<Plus aria-hidden strokeWidth={2.5} className="size-4" />}
            className="mt-6 w-[228px] flex-none"
          >
            New dub
          </ButtonLink>
        )}

        <nav aria-label="Workspace" className={isFolded ? "mt-4" : "mt-6"}>
          <ul className={isFolded ? "space-y-2" : "space-y-0.5"}>
            {tools.map((t) => {
              const inside = (
                <>
                  <t.icon aria-hidden className="size-[18px] flex-none" />
                  <span className={fade(isFolded)}>{t.label}</span>
                </>
              );
              return (
                <li key={t.label} title={isFolded ? (t.href ? t.label : `${t.label}, soon`) : undefined}>
                  {t.href ? (
                    <Link
                      href={t.href}
                      aria-current={path === t.href ? "page" : undefined}
                      className={cn(
                        item,
                        isFolded ? "overflow-hidden rounded-[22px]" : "rounded-xl",
                        path !== t.href
                          ? "text-white/70 hover:bg-white/[0.06] hover:text-white"
                          : isFolded
                            ? "bg-white text-ink"
                            : "bg-white/10 text-white",
                      )}
                    >
                      {inside}
                    </Link>
                  ) : (
                    <span aria-disabled className={cn(item, "cursor-default overflow-hidden text-white/50")}>
                      {inside}
                      {isFolded ? null : <Soon />}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="mt-auto space-y-4 pt-6">
          <Credits isFolded={isFolded} />
          <Account isFolded={isFolded} />
          <Link
            href="/"
            title={isFolded ? "Back to voctan.com" : undefined}
            className="flex items-center gap-2 px-[14px] text-sm text-white/55 transition-colors hover:text-white"
          >
            <ArrowLeft aria-hidden className="size-4 flex-none" />
            <span className={fade(isFolded)}>Back to voctan.com</span>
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
    <div className="charcoal sticky top-0 z-40 flex h-14 items-center gap-0.5 px-4 sm:gap-2 lg:hidden">
      <Link href="/" aria-label="Voctan home" className="mr-auto text-white">
        <Wordmark className="h-4 w-auto" />
      </Link>
      {session ? (
        <span className="mr-1 rounded-full bg-white/10 px-2.5 py-1 font-mono text-caption whitespace-nowrap text-white tabular-nums max-[24rem]:hidden">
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

/** The sidebar beside the page. The page takes the room when the sidebar folds. */
function Frame({ children }: { children: ReactNode }) {
  const isFolded = useIsFolded();
  return (
    <div
      className={cn(
        // app-frame: its white cards are plain white (globals.css)
        "app-frame min-h-dvh transition-[grid-template-columns] duration-300 ease-out-soft motion-reduce:transition-none lg:grid",
        isFolded ? "lg:grid-cols-[72px_minmax(0,1fr)]" : "lg:grid-cols-[256px_minmax(0,1fr)]",
      )}
    >
      <Sidebar isFolded={isFolded} />
      {children}
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SessionProvider
      frame={(inner) => (
        <Frame>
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
        </Frame>
      )}
    >
      {children}
    </SessionProvider>
  );
}
