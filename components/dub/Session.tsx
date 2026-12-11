"use client";

import { LoaderCircle, RefreshCw, WifiOff } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { ApiError, AUTH_LOST, getLanguages, getMe, type Languages, type Me } from "@/lib/api";
import { loginHref } from "@/lib/site";

type Session = {
  me: Me;
  languages: Languages;
  /** Reload the balance and limits, after a dub starts or ends. */
  refresh: () => Promise<void>;
};

const Ctx = createContext<Session | null>(null);

export function useSession(): Session {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSession is used outside the workspace");
  return s;
}

/** The signed-in account for the workspace, when there is one (the sidebar renders before it loads). */
export const useMaybeSession = () => useContext(Ctx);

/**
 * Loads who is signed in, their credits and limits, and the languages. Not
 * signed in, or signed out mid-visit: off to the sign-in page, which brings
 * them back here after.
 */
export function SessionProvider({ children, frame }: { children: ReactNode; frame: (inner: ReactNode) => ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [me, setMe] = useState<Me | null>(null);
  const [languages, setLanguages] = useState<Languages | null>(null);
  const [failed, setFailed] = useState(false);

  const toLogin = useCallback(() => {
    router.replace(loginHref(`${path}${window.location.search}`));
  }, [router, path]);

  // who is signed in and the languages; state is only set when the answers arrive
  const fetchAll = useCallback(
    () =>
      Promise.all([getMe(), getLanguages()]).then(
        ([m, l]) => {
          setMe(m);
          setLanguages(l);
        },
        (e) => (e instanceof ApiError && e.code === "UNAUTHENTICATED" ? toLogin() : setFailed(true)),
      ),
    [toLogin],
  );

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  const load = () => {
    setFailed(false);
    void fetchAll();
  };

  useEffect(() => {
    window.addEventListener(AUTH_LOST, toLogin);
    return () => window.removeEventListener(AUTH_LOST, toLogin);
  }, [toLogin]);

  const refresh = useCallback(async () => {
    try {
      setMe(await getMe());
    } catch {
      // the balance stays as it was; AUTH_LOST handles an ended session
    }
  }, []);

  const value = me && languages ? { me, languages, refresh } : null;

  return (
    <Ctx.Provider value={value}>
      {frame(
        value ? (
          children
        ) : failed ? (
          <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-white text-ink-soft ring-1 ring-ink/10">
              <WifiOff aria-hidden className="size-5" />
            </span>
            <h1 className="mt-5 text-title font-semibold text-ink">The dubbing service is not answering</h1>
            <p className="mt-2 text-base leading-relaxed text-muted">
              Check your connection. If it keeps happening, the service may be down for a moment.
            </p>
            <button
              type="button"
              onClick={load}
              className="btn-charcoal mt-6 inline-flex h-11 items-center gap-2 rounded-full px-5 text-ui font-medium"
            >
              <RefreshCw aria-hidden className="size-4" />
              Try again
            </button>
          </div>
        ) : (
          <div role="status" className="flex items-center justify-center gap-2.5 py-32 text-sm text-muted">
            <LoaderCircle aria-hidden className="size-4 animate-spin" />
            Opening your workspace
          </div>
        ),
      )}
    </Ctx.Provider>
  );
}
