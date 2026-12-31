"use client";

import { Eye, EyeOff, MailCheck } from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";
import { Wordmark } from "@/components/site/Logo";
import { TurningO } from "@/components/site/LogoMotion";
import { Button, buttonClass } from "@/components/ui/Button";
import { ApiError, errorMessage } from "@/lib/api-error";
import { getAuthOptions, googleHref, type AuthOptions } from "@/lib/api";
import { cn } from "@/lib/cn";
import { legal, loginPath, safeDubNext } from "@/lib/site";

/*
  What the sign-in pages share (sign in, sign up, confirm the email, a lost password): the card, the fields, the
  Google button and the "Check your inbox" card. The account page uses the fields too.
*/

export const MIN_PASSWORD = 10; // used until the API has said its own number

// ---------- what the API offers ----------

/** Asked once; the other sign-in pages know it at once. */
let known: AuthOptions | null | undefined;
/** After this long a page shows without waiting for the answer. */
const PATIENCE_MS = 1200;

/**
 * What the API offers people who are not signed in. `options` is undefined until it answers, and null when the API is
 * older than sign-up. `isSettled`: answered, failed, or slow, so the page can show.
 */
export function useAuthOptions() {
  const [options, setOptions] = useState(known);
  const [error, setError] = useState("");
  const [isLate, setIsLate] = useState(false);

  useEffect(() => {
    getAuthOptions().then(
      (o) => setOptions((known = o)),
      (e) => (e instanceof ApiError && e.status === 404 ? setOptions((known = null)) : setError(errorMessage(e))),
    );
    const timer = window.setTimeout(() => setIsLate(true), PATIENCE_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return { options, error, isSettled: options !== undefined || Boolean(error) || isLate };
}

// ---------- small helpers ----------

/**
 * Next keeps a page alive, hidden, after you leave it, with what was typed in it. This runs as the page is hidden, so
 * nobody comes back to an old password or a button that still turns.
 */
export function useOnLeave(reset: () => void) {
  const latest = useRef(reset);
  useEffect(() => {
    latest.current = reset;
  });
  useLayoutEffect(() => () => latest.current(), []);
}

/**
 * The secret part of a link from an email. It stands after "#", so no server sees it. It is read once, kept in memory
 * only, and taken out of the address bar. undefined: not read yet. null: the link has none.
 */
export function useLinkToken() {
  const [token, setToken] = useState<string | null>();
  useEffect(() => {
    const read = () => {
      const found = new URLSearchParams(window.location.hash.slice(1)).get("token");
      setToken((old) => found || old || null);
      if (found) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    };
    // after Next has set up its own address handling, so it does not put the token back
    const timer = window.setTimeout(read);
    // a second link opened in the same tab
    window.addEventListener("hashchange", read);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", read);
      setToken(undefined); // the page is left: forget it
    };
  }, []);
  return token;
}

// ---------- the card ----------

/**
 * The form side of a sign-in page: the wordmark (phones only; the panel beside it carries it from 1024 px up), the title,
 * the form on the page itself with no box round it, and a line under it. With `onSubmit` it is a form.
 */
export function AuthCard({
  title,
  lead,
  foot,
  onSubmit,
  isShown = true,
  children,
}: {
  title: string;
  lead?: ReactNode;
  foot?: ReactNode;
  onSubmit?: (e: FormEvent) => void;
  /** false: keeps its place but waits, so the card does not jump when the API has answered */
  isShown?: boolean;
  children?: ReactNode;
}) {
  const Tag = onSubmit ? "form" : "section";
  return (
    <main
      className={cn(
        "flex min-h-dvh flex-col items-center justify-center px-5 py-16 lg:h-full lg:min-h-0 lg:px-8 lg:py-10",
        !isShown && "invisible",
      )}
      aria-busy={!isShown}
    >
      <Link href="/" aria-label="Voctan home" className="text-ink lg:hidden">
        <Wordmark className="h-6 w-auto" />
      </Link>

      <Tag onSubmit={onSubmit} className="mt-10 w-full max-w-[25rem] lg:mt-0 lg:max-w-[22rem]">
        <h1 className="h-display text-center text-h4 text-ink">{title}</h1>
        {lead ? <p className="mx-auto mt-3 max-w-[22rem] text-center text-base text-pretty text-muted">{lead}</p> : null}
        {children}
      </Tag>

      {foot ? <p className="mt-6 max-w-[26.25rem] text-center text-sm leading-relaxed text-muted">{foot}</p> : null}
    </main>
  );
}

const link = "font-medium text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink";

export function TextLink({ href, children, isNewTab }: { href: string; children: ReactNode; isNewTab?: boolean }) {
  return (
    <Link href={href} target={isNewTab ? "_blank" : undefined} className={link}>
      {children}
    </Link>
  );
}

export const BackToLogin = () => <TextLink href={loginPath}>Back to sign in</TextLink>;

/** While sign-up is closed: we make the accounts, so new people are pointed to the contact page. */
export const EarlyAccess = () => (
  <>
    Voctan is in private beta and we make each account by hand.{" "}
    <TextLink href="/contact">Ask for early access</TextLink>
  </>
);

/** What went wrong, or `isQuiet` for something that is only good to know. */
export function Notice({ children, isQuiet }: { children: ReactNode; isQuiet?: boolean }) {
  return (
    <div
      role={isQuiet ? "status" : "alert"}
      className={cn(
        "mt-4 rounded-2xl px-4 py-3 text-sm ring-1",
        isQuiet ? "bg-violet-50 text-ink-soft ring-violet-200" : "bg-rose-50 text-rose-700 ring-rose-200",
      )}
    >
      {children}
    </div>
  );
}

// ---------- fields ----------

const field =
  "mt-2 h-12 w-full rounded-2xl border border-ink/10 bg-white px-4 text-base text-ink placeholder:text-faint focus:border-violet-400 focus:ring-4 focus:ring-violet-200/60 focus:outline-none";

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function Field({
  label,
  isOptional,
  className = "mt-4",
  onChange,
  ...input
}: FieldProps & { isOptional?: boolean }) {
  return (
    <label className={cn("block text-sm font-medium text-ink", className)}>
      {label} {isOptional ? <span className="font-normal text-faint">optional</span> : null}
      <input {...input} required={!isOptional} onChange={(e) => onChange(e.target.value)} className={field} />
    </label>
  );
}

export const EmailField = (props: Omit<FieldProps, "label">) => (
  <Field label="Email" type="email" autoComplete="email" maxLength={254} {...props} />
);

/** `min`: a new password, with how long it has to be. `aside`: a link on the label's line. */
export function PasswordField({
  label = "Password",
  min,
  aside,
  className = "mt-4",
  onChange,
  ...input
}: Omit<FieldProps, "label"> & { label?: string; min?: number; aside?: ReactNode }) {
  const id = useId();
  const [isShown, setIsShown] = useState(false);
  return (
    <div className={cn("relative text-sm font-medium text-ink", className)}>
      <label htmlFor={id} className="block">
        {label}
      </label>
      <span className="relative block">
        <input
          id={id}
          type={isShown ? "text" : "password"}
          autoComplete={min ? "new-password" : "current-password"}
          required
          minLength={min}
          maxLength={200}
          aria-describedby={min ? `${id}-min` : undefined}
          {...input}
          onChange={(e) => onChange(e.target.value)}
          className={cn(field, "pr-12")}
        />
        <button
          type="button"
          onClick={() => setIsShown((s) => !s)}
          aria-label={isShown ? "Hide password" : "Show password"}
          className="absolute top-1/2 right-2 mt-1 grid size-9 -translate-y-1/2 place-items-center rounded-full text-faint hover:text-ink"
        >
          {isShown ? <EyeOff aria-hidden className="size-4" /> : <Eye aria-hidden className="size-4" />}
        </button>
      </span>
      {min ? (
        <p id={`${id}-min`} className="mt-2 text-caption font-normal text-muted">
          At least {min} characters.
        </p>
      ) : null}
      {/* last, so Tab goes from the email straight to the password */}
      {aside ? <span className="absolute top-0 right-0 font-normal">{aside}</span> : null}
    </div>
  );
}

export function SubmitButton({
  isBusy,
  busyText,
  isDisabled,
  children,
}: {
  isBusy: boolean;
  busyText: string;
  isDisabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      type="submit"
      disabled={isBusy || isDisabled}
      aria-busy={isBusy}
      arrow
      wide
      icon={isBusy ? <TurningO /> : undefined}
      className="mt-6"
    >
      {isBusy ? busyText : children}
    </Button>
  );
}

// ---------- the terms, and Google ----------

/** The API's sentence word for word, with our two policies as links. They open beside the form, so nothing typed is lost. */
export function TermsText({ text }: { text: string }) {
  return text.split(/(Terms of Service|Privacy Policy)/).map((part, i) =>
    i % 2 ? (
      <TextLink key={i} href={part === "Privacy Policy" ? legal.privacy : legal.terms} isNewTab>
        {part}
      </TextLink>
    ) : (
      part
    ),
  );
}

/** Google's own mark, in Google's colours (their brand rules allow no others). */
const GoogleMark = () => (
  <svg viewBox="0 0 48 48" aria-hidden className="size-5 flex-none">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);

/** A plain link, not a call: the browser goes to Google and comes back signed in, on `next`. */
export function GoogleButton({ next, className }: { next: string | null; className?: string }) {
  return (
    <a href={googleHref(safeDubNext(next))} className={buttonClass({ variant: "ghost-dark", wide: true, className })}>
      <GoogleMark />
      Continue with Google
    </a>
  );
}

/** Under a form: "or", the Google button, and what you agree to by using it. */
export function GoogleLogin({ next, termsText }: { next: string | null; termsText: string }) {
  return (
    <>
      <p aria-hidden className="mt-5 flex items-center gap-4 text-caption text-faint">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </p>
      <GoogleButton next={next} className="mt-4" />
      <p className="mt-3 text-center text-caption leading-relaxed text-balance text-muted">
        <TermsText text={termsText} />
      </p>
    </>
  );
}

// ---------- check your inbox ----------

/** Every email we send ends here. It never says whether the address has an account. */
export function CheckInbox({
  sentTo,
  lives,
  onResend,
}: {
  sentTo: string;
  /** how long the link works */
  lives: string;
  onResend: () => Promise<unknown>;
}) {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [isSentAgain, setIsSentAgain] = useState(false);

  const resend = async () => {
    setIsBusy(true);
    setError("");
    setIsSentAgain(false);
    try {
      await onResend();
      setIsSentAgain(true);
    } catch (e) {
      setError(errorMessage(e));
    }
    setIsBusy(false);
  };

  return (
    <AuthCard title="Check your inbox" foot={<BackToLogin />}>
      <div role="status" className="mt-5 flex items-start gap-3.5 rounded-2xl bg-violet-100 p-4">
        <MailCheck aria-hidden className="mt-0.5 size-5 flex-none text-violet-700" />
        <p className="min-w-0 text-base text-ink-soft">
          Open the link in our email to <span className="font-medium break-words text-ink">{sentTo}</span>. It works for{" "}
          {lives}.
        </p>
      </div>
      <p className="mt-4 text-sm text-muted">Nothing there after a minute or two? Look in your spam folder.</p>
      {error ? <Notice>{error}</Notice> : null}
      <Button variant="ghost-dark" onClick={resend} disabled={isBusy} aria-busy={isBusy} className="mt-5 w-full">
        {isBusy ? "Sending" : "Send the email again"}
      </Button>
      <p aria-live="polite" className="mt-3 min-h-5 text-center text-sm text-muted">
        {isSentAgain ? "Sent again." : null}
      </p>
    </AuthCard>
  );
}
