"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { resendVerification, verifyEmailCode } from "@/lib/api";
import { ApiError, errorMessage } from "@/lib/api-error";
import { AuthCard, BackToLogin, Field, Notice, SubmitButton, useOnLeave } from "./shared";

const LENGTH = 6;

/**
 * The code from the sign-up email, typed on the page where the person signed up: they go on in this browser, whatever
 * device shows the email. It never says whether the address has an account.
 */
export function EnterCode({ sentTo, next }: { sentTo: string; next: string }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<"" | "checking" | "sending">("");
  const [error, setError] = useState("");
  const [isSentAgain, setIsSentAgain] = useState(false);

  useOnLeave(() => {
    setCode("");
    setBusy("");
    setError("");
    setIsSentAgain(false);
  });

  const check = async (typed: string) => {
    if (busy || typed.length !== LENGTH) return;
    setBusy("checking");
    setError("");
    setIsSentAgain(false);
    try {
      await verifyEmailCode(sentTo, typed);
      router.replace(next); // stays busy until the page is gone
    } catch (err) {
      if (err instanceof ApiError && err.code === "CODE_WRONG") setCode("");
      setError(errorMessage(err));
      setBusy("");
    }
  };

  /** A pasted code may have spaces. The sixth digit sends it. */
  const type = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, LENGTH);
    setCode(digits);
    if (digits !== code) void check(digits);
  };

  const resend = async () => {
    setBusy("sending");
    setError("");
    setIsSentAgain(false);
    try {
      await resendVerification(sentTo);
      setIsSentAgain(true);
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy("");
  };

  return (
    <AuthCard
      title="Enter the code"
      lead={
        <>
          We sent a 6-digit code to <span className="font-medium break-words text-ink">{sentTo}</span>. It works for 15
          minutes.
        </>
      }
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void check(code);
      }}
      foot={<BackToLogin />}
    >
      <Field
        label="Code"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        readOnly={busy === "checking"}
        value={code}
        onChange={type}
        className="mt-7"
      />
      {error ? <Notice>{error}</Notice> : null}
      <SubmitButton isBusy={busy === "checking"} busyText="Checking" isDisabled={code.length !== LENGTH}>
        Continue
      </SubmitButton>
      <p className="mt-5 text-center text-sm text-muted">
        Nothing there after a minute or two? Look in your spam folder.
      </p>
      <Button
        variant="ghost-dark"
        onClick={resend}
        disabled={busy !== ""}
        aria-busy={busy === "sending"}
        className="mt-4 w-full"
      >
        {busy === "sending" ? "Sending" : "Send a new code"}
      </Button>
      <p aria-live="polite" className="mt-3 min-h-5 text-center text-sm text-muted">
        {isSentAgain ? "Sent. Check your inbox." : null}
      </p>
    </AuthCard>
  );
}
