"use client";

import { ArrowUpRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { Wordmark } from "@/components/site/Logo";
import { ApiError, authMe, login } from "@/lib/api";
import { dubHref } from "@/lib/site";

/** Only paths on this site, so a link can never bounce someone elsewhere after signing in. */
function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : dubHref;
}

const field =
  "mt-2 h-12 w-full rounded-2xl border border-ink/10 bg-white px-4 text-base text-ink placeholder:text-faint focus:border-violet-400 focus:ring-4 focus:ring-violet-200/60 focus:outline-none";

/**
 * Sign in to the workspace. There is no sign-up during the beta: the Voctan
 * team makes each account, so new people are pointed to the contact page.
 */
export function LoginForm() {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // already signed in: straight through
  useEffect(() => {
    authMe()
      .then(() => router.replace(next))
      .catch(() => {});
  }, [router, next]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await login(email.trim(), password);
      router.replace(next);
    } catch (err) {
      setBusy(false);
      if (!(err instanceof ApiError)) return setError("Something went wrong. Please try again.");
      if (err.code === "VALIDATION_FAILED") return setError("Enter your email and password.");
      setError(err.message);
    }
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-16">
      <Link href="/" aria-label="Voctan home" className="text-ink">
        <Wordmark className="h-6 w-auto" />
      </Link>

      <form
        onSubmit={submit}
        className="mt-10 w-full max-w-[420px] rounded-[28px] border border-white bg-white/80 p-6 shadow-[0_30px_70px_-40px_rgb(40_40_80/0.5)] backdrop-blur-xl sm:p-8"
      >
        <h1 className="h-display text-h4 text-ink">Sign in</h1>
        <p className="mt-2 text-base text-muted">to dub your videos in your own voice.</p>

        <label className="mt-7 block text-sm font-medium text-ink">
          Email
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
          />
        </label>

        <label className="mt-4 block text-sm font-medium text-ink">
          Password
          <span className="relative block">
            <input
              type={show ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`${field} pr-12`}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 mt-1 grid size-9 -translate-y-1/2 place-items-center rounded-full text-faint hover:text-ink"
            >
              {show ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
            </button>
          </span>
        </label>

        {error ? (
          <p role="alert" className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy}
          className="btn-charcoal group mt-6 inline-flex h-12 w-full items-center justify-between rounded-full pr-1.5 pl-5 text-base font-medium disabled:opacity-60"
        >
          {busy ? "Signing in" : "Sign in"}
          <span className="grid size-9 place-items-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:rotate-45">
            {busy ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <ArrowUpRight aria-hidden strokeWidth={2.2} className="size-4" />
            )}
          </span>
        </button>
      </form>

      <p className="mt-6 max-w-[420px] text-center text-sm leading-relaxed text-muted">
        Voctan is in private beta and we make each account by hand.{" "}
        <Link
          href="/contact"
          className="font-medium text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
        >
          Ask for early access
        </Link>
      </p>
    </main>
  );
}
