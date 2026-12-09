"use client";

import { Cookie, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { pauseScroll } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/cn";
import {
  ALL,
  CATEGORIES,
  CONSENT_EVENT,
  NONE,
  OPEN_PREFERENCES_EVENT,
  readConsent,
  saveConsent,
  type Category,
  type Choices,
} from "@/lib/consent";
import { legal } from "@/lib/site";

/** "unset" until the browser has been checked, so the server renders nothing. */
function useStoredConsent() {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener(CONSENT_EVENT, onChange);
      window.addEventListener("storage", onChange);
      return () => {
        window.removeEventListener(CONSENT_EVENT, onChange);
        window.removeEventListener("storage", onChange);
      };
    },
    () => (readConsent() ? "saved" : "none"),
    () => "unset" as const,
  );
}

const btn =
  "inline-flex h-10 items-center justify-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors";

function PolicyLinks() {
  return (
    <>
      <Link
        href={legal.cookies}
        className="font-medium text-ink underline decoration-ink/25 underline-offset-2 hover:decoration-ink"
      >
        Cookie Policy
      </Link>{" "}
      and{" "}
      <Link
        href={legal.privacy}
        className="font-medium text-ink underline decoration-ink/25 underline-offset-2 hover:decoration-ink"
      >
        Privacy Policy
      </Link>
    </>
  );
}

export function CookieConsent() {
  const stored = useStoredConsent();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState<Choices>(NONE);

  const openPreferences = useCallback(() => {
    setDraft(readConsent()?.choices ?? NONE);
    dialog.current?.showModal();
    pauseScroll(true);
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_PREFERENCES_EVENT, openPreferences);
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, openPreferences);
  }, [openPreferences]);

  const decide = (choices: Choices) => {
    saveConsent(choices);
    dialog.current?.close();
  };

  return (
    <>
      {stored === "none" ? (
        <section
          aria-label="Cookie consent"
          className="drop-in fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-[440px] rounded-[22px] border border-ink/[0.06] bg-white p-5 shadow-[0_30px_60px_-24px_rgb(30_30_60/0.45)] sm:right-auto sm:bottom-5 sm:left-5"
          style={{ animationDelay: "0.8s" }}
        >
          <div className="flex items-center gap-2.5">
            <span className="grid size-8 place-items-center rounded-full bg-violet-100 text-violet-800">
              <Cookie aria-hidden className="size-4" />
            </span>
            <h2 className="text-[0.98rem] font-semibold text-ink">Cookies on Voctan</h2>
          </div>
          <p className="mt-3 text-[0.88rem] leading-relaxed text-muted">
            We use essential cookies to make voctan.com and voctan.in work securely. With your consent, we may also use
            non-essential cookies to improve user experience and analyze website traffic. By clicking “Allow All,” you
            agree to our website’s cookie use as described in our <PolicyLinks />. You can change your cookie settings
            at any time by clicking “Preferences.”
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openPreferences}
              className={cn(btn, "px-2 text-ink-soft underline decoration-ink/25 underline-offset-4 hover:text-ink")}
            >
              Preferences
            </button>
            <span className="flex-1" />
            <button
              type="button"
              onClick={() => decide(NONE)}
              className={cn(btn, "border border-ink/15 text-ink hover:bg-ink/5")}
            >
              Decline All
            </button>
            <button type="button" onClick={() => decide(ALL)} className={cn(btn, "btn-charcoal")}>
              Allow All
            </button>
          </div>
        </section>
      ) : null}

      <dialog
        ref={dialog}
        aria-labelledby="cookie-prefs-title"
        data-lenis-prevent
        onClose={() => pauseScroll(false)}
        className="cookie-dialog m-auto max-h-[min(88dvh,760px)] w-[min(94vw,620px)] overflow-hidden rounded-[26px] bg-white p-0 text-ink shadow-[0_40px_90px_-30px_rgb(20_20_50/0.6)]"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="flex max-h-[min(88dvh,760px)] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-ink/[0.07] p-5 sm:p-6">
            <div>
              <p className="eyebrow text-faint">Cookie preference center</p>
              <h2 id="cookie-prefs-title" className="h-display mt-2 text-2xl">
                Choose your cookies
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
              className="grid size-9 flex-none place-items-center rounded-full bg-sunken text-ink hover:bg-violet-100"
            >
              <X aria-hidden className="size-4" />
            </button>
          </header>

          <div className="overflow-y-auto p-5 sm:p-6">
            <p className="text-[0.9rem] leading-relaxed text-muted">
              We use different types of cookies to optimize your experience on voctan.com and voctan.in. Choose which
              ones to allow; you can change this at any time. Your choices are kept in this browser only, for up to 12
              months. Turning cookies off may affect parts of the site, such as studio previews and account sessions.
              Learn more in our <PolicyLinks />.
            </p>

            <ul className="mt-5 space-y-2.5">
              {CATEGORIES.map((c) => {
                const essential = c.id === "essential";
                const on = essential || draft[c.id as Category];
                return (
                  <li key={c.id} className="flex items-start gap-4 rounded-[18px] bg-sunken p-4">
                    <div className="min-w-0 flex-1">
                      <p className="flex flex-wrap items-center gap-2 text-[0.95rem] font-semibold">
                        {c.name}
                        {essential ? (
                          <span className="eyebrow rounded-full bg-violet-100 px-2 py-0.5 text-violet-800">
                            Always active
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-1 text-[0.86rem] leading-relaxed text-muted">{c.text}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={c.name}
                      disabled={essential}
                      onClick={() =>
                        setDraft((d) => ({
                          ...d,
                          [c.id]: !d[c.id as Category],
                        }))
                      }
                      className="switch mt-0.5"
                    />
                  </li>
                );
              })}
            </ul>
          </div>

          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-ink/[0.07] p-4 sm:p-5">
            <button
              type="button"
              onClick={() => decide(NONE)}
              className={cn(btn, "border border-ink/15 text-ink hover:bg-ink/5")}
            >
              Decline All
            </button>
            <button
              type="button"
              onClick={() => decide(draft)}
              className={cn(btn, "border border-ink/15 text-ink hover:bg-ink/5")}
            >
              Save My Preferences
            </button>
            <button type="button" onClick={() => decide(ALL)} className={cn(btn, "btn-charcoal")}>
              Allow All
            </button>
          </footer>
        </div>
      </dialog>
    </>
  );
}

/** Opens the preference center from anywhere, such as the footer. */
export function CookiePreferencesButton({ className }: { className?: string }) {
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT))}>
      Cookie preferences
    </button>
  );
}
