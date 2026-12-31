"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ApiError, AUTH_LOST, getLanguages, getMe, type Languages, type Me } from "@/lib/api";
import { loginHref } from "@/lib/site";
import { ErrorState, LoadingState } from "./States";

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
          <ErrorState
            icon={WifiOff}
            title="The dubbing service is not answering"
            body="Check your connection. If it keeps happening, the service may be down for a moment."
            action={
              <Button onClick={load} lead={<RefreshCw aria-hidden className="size-4" />}>
                Try again
              </Button>
            }
            className="py-20"
          />
        ) : (
          <LoadingState label="Opening your workspace" look="word" className="py-24" />
        ),
      )}
    </Ctx.Provider>
  );
}
