"use client";

import { useState, type FormEvent } from "react";
import { forgotPassword } from "@/lib/api";
import { errorMessage } from "@/lib/api-error";
import { AuthCard, BackToLogin, CheckInbox, EmailField, Notice, SubmitButton, useOnLeave } from "./shared";

/** Forgot the password: an email in, "Check your inbox" out, whether or not that email has an account. */
export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  useOnLeave(() => {
    setIsBusy(false);
    setError("");
    setSentTo("");
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setIsBusy(true);
    setError("");
    try {
      setSentTo((await forgotPassword(email.trim())).sentTo);
    } catch (err) {
      setError(errorMessage(err));
    }
    setIsBusy(false);
  };

  if (sentTo) return <CheckInbox sentTo={sentTo} lives="30 minutes" onResend={() => forgotPassword(sentTo)} />;

  return (
    <AuthCard
      title="Forgot password"
      lead="Type your email. We send you a link to choose a new one."
      onSubmit={submit}
      foot={<BackToLogin />}
    >
      <EmailField value={email} onChange={setEmail} className="mt-7" />
      {error ? <Notice>{error}</Notice> : null}
      <SubmitButton isBusy={isBusy} busyText="Sending">
        Send the link
      </SubmitButton>
    </AuthCard>
  );
}
