"use client";

import { Check, Copy, LoaderCircle, X, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/cn";
import { loginPath } from "@/lib/site";

/*
  What the admin screens share: error text, numbers and dates, the password
  maker, the sign-in note to hand over, and the small parts every panel uses.
*/

/** The API's own words; a server bug also carries its request ID, so it can be found in the logs. */
export function errorText(e: unknown, fallback: string) {
  if (!(e instanceof ApiError)) return fallback;
  return e.code === "INTERNAL" && e.requestId ? `${e.message} Request ID: ${e.requestId}` : e.message;
}

/** Every /admin route answers 404 to someone who is not an admin. */
export const isDenied = (e: unknown) => e instanceof ApiError && e.code === "NOT_FOUND";

export const num = (n: number) => n.toLocaleString("en-IN");

export const when = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
    : "never";

export const day = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short" });

/** Seconds of video as "45 s" or "12.5 min". */
export const minutes = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${num(Math.round(s / 6) / 10)} min`);

/** 12 letters and digits without look-alikes (0/O, 1/l/I), as xxxx-xxxx-xxxx: easy to read out or type. */
export function newPassword(): string {
  const abc = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const limit = Math.floor(0x1_0000_0000 / abc.length) * abc.length; // no bias from the modulo
  const out: string[] = [];
  const buf = new Uint32Array(1);
  while (out.length < 12) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) out.push(abc[buf[0] % abc.length]);
  }
  const s = out.join("");
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}

export type Handover = { email: string; text: string };

/** The message to send a tester: where to sign in, the password, and what their credits buy. */
export function handover(
  email: string,
  password: string,
  credits: number | null,
  limits: { maxVideoSeconds: number; retentionHours: number },
): Handover {
  const lines = [
    "Voctan beta access",
    `Sign in: ${window.location.origin}${loginPath}`,
    `Email: ${email}`,
    `Password: ${password}`,
  ];
  if (credits !== null)
    lines.push(`Credits: ${num(credits)} (1 credit = 1 second of video in 1 language, so about ${minutes(credits)})`);
  lines.push(
    `Videos up to ${minutes(limits.maxVideoSeconds)}. Finished dubs are deleted after ${Math.round(limits.retentionHours / 24)} days, so download them.`,
  );
  return { email, text: lines.join("\n") };
}

/** The password exists only here: the API keeps a hash. Shown once, with a Copy button. */
export function HandoverCard({
  note,
  onClose,
  className,
}: {
  note: Handover;
  onClose: () => void;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(note.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // no clipboard (an insecure page): the text can still be selected
    }
  };
  return (
    <section
      aria-label={`Sign-in note for ${note.email}`}
      className={cn("rounded-[24px] bg-violet-50 p-5 ring-1 ring-violet-200 sm:p-6", className)}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium text-ink">Send this to {note.email}</p>
          <p className="mt-1 text-sm text-muted">
            The password is shown only now. Send it in a private message, not a group chat.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-9 flex-none place-items-center rounded-full text-muted hover:bg-white hover:text-ink"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <pre className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-ink ring-1 ring-ink/[0.07] select-all">
        {note.text}
      </pre>
      <button
        type="button"
        onClick={copy}
        className="btn-charcoal mt-4 inline-flex h-10 items-center gap-2 rounded-full px-5 text-ui font-medium"
      >
        {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
        {copied ? "Copied" : "Copy message"}
      </button>
    </section>
  );
}

export const field =
  "h-10 w-full rounded-xl bg-white px-3.5 text-ui text-ink ring-1 ring-ink/12 outline-none placeholder:text-faint focus:ring-2 focus:ring-ink/40 disabled:bg-sunken disabled:text-muted";

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block min-w-0">
      <span className="text-sm font-medium text-ink">{label}</span>
      {hint ? <span className="ml-1.5 text-caption text-faint">{hint}</span> : null}
      <span className="mt-1.5 block">{children}</span>
    </label>
  );
}

/** A quiet outlined button for row actions. */
export const quiet =
  "inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-medium text-ink ring-1 ring-ink/10 transition-colors hover:bg-ink/[0.04] disabled:opacity-50";

export const solid =
  "btn-charcoal inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-medium disabled:opacity-60";

export function Tag({ children, tone = "soft" }: { children: ReactNode; tone?: "ink" | "soft" | "violet" | "rose" }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-full px-2 text-[12px] leading-none font-medium whitespace-nowrap",
        tone === "ink" && "bg-charcoal text-white",
        tone === "soft" && "bg-sunken text-muted",
        tone === "violet" && "bg-violet-100 text-violet-800",
        tone === "rose" && "bg-rose-100 text-rose-700",
      )}
    >
      {children}
    </span>
  );
}

export function Alert({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      role="alert"
      className={cn("rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 ring-1 ring-rose-200", className)}
    >
      {children}
    </p>
  );
}

export function Loading({ children }: { children: ReactNode }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2.5 py-20 text-sm text-muted">
      <LoaderCircle aria-hidden className="size-4 animate-spin" />
      {children}
    </div>
  );
}

export function Empty({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[24px] border border-dashed border-ink/12 bg-white/60 px-6 py-14 text-center">
      <span className="charcoal grid size-12 place-items-center rounded-2xl">
        <Icon aria-hidden className="size-5" />
      </span>
      <p className="mt-4 font-medium text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{children}</p>
    </div>
  );
}

export type Result = { ok: boolean; text: string } | null;

/** How a panel's last action went, under its button. */
export function ResultLine({ result }: { result: Result }) {
  if (!result) return null;
  return (
    <p
      role={result.ok ? "status" : "alert"}
      className={cn("mt-3 text-sm", result.ok ? "text-violet-800" : "text-rose-700")}
    >
      {result.text}
    </p>
  );
}

/** A white block inside an opened row: a title, then its controls. */
export function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-[20px] bg-white p-4 ring-1 ring-ink/[0.06] sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-ui font-semibold text-ink">{title}</h3>
        {aside}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** Two-way switch, as used for give / take back. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-sunken p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-8 rounded-full px-3.5 text-sm font-medium transition-colors",
            value === o.value ? "bg-white text-ink shadow-[0_1px_3px_rgb(30_29_40/0.12)]" : "text-muted hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
