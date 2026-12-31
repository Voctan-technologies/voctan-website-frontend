"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { resendVerification, verifyEmail } from "@/lib/api";
import { ApiError, errorMessage } from "@/lib/api-error";
import { dubHref } from "@/lib/site";
import {
  AuthCard,
  BackToLogin,
  CheckInbox,
  EmailField,
  Notice,
  SubmitButton,
  useLinkToken,
  useOnLeave,
} from "./shared";

/**
 * Where the link in the sign-up email leads. The link works once, and mail scanners and React's development mode
 * open pages too, so nothing is confirmed until the person presses the button.
 */
export function VerifyEmail() {
  const router = useRouter();
  const token = useLinkToken();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  /** the link that turned out to be too old or used; a newer one in the same tab starts fresh */
  const [spentToken, setSpentToken] = useState("");
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState("");

  useOnLeave(() => {
    setIsBusy(false);
    setError("");
    setSentTo("");
  });

  const confirm = async () => {
    if (!token || isBusy) return;
    setIsBusy(true);
    setError("");
    try {
      await verifyEmail(token);
      router.replace(dubHref);
    } catch (err) {
      if (err instanceof ApiError && err.code === "LINK_EXPIRED") setSpentToken(token);
      setError(errorMessage(err));
      setIsBusy(false);
    }
  };

  const sendNew = async (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setIsBusy(true);
    setError("");
    try {
      setSentTo((await resendVerification(email.trim())).sentTo);
    } catch (err) {
      setError(errorMessage(err));
    }
    setIsBusy(false);
  };

  if (sentTo) return <CheckInbox sentTo={sentTo} lives="24 hours" onResend={() => resendVerification(sentTo)} />;

  if (token === null || (token && token === spentToken))
    return (
      <AuthCard title="Get a new link" onSubmit={sendNew} foot={<BackToLogin />}>
        <Notice isQuiet={token === null}>
          {error || "This page needs the link from our email. Open it there again, or ask for a new one here."}
        </Notice>
        <EmailField value={email} onChange={setEmail} className="mt-5" />
        <SubmitButton isBusy={isBusy} busyText="Sending">
          Send a new link
        </SubmitButton>
      </AuthCard>
    );

  return (
    <AuthCard title="Confirm your email" lead="One press, and your account is open." foot={<BackToLogin />}>
      {error ? <Notice>{error}</Notice> : null}
      <Button
        onClick={confirm}
        disabled={isBusy || !token}
        aria-busy={isBusy}
        arrow
        wide
        icon={isBusy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : undefined}
        className="mt-7"
      >
        {isBusy ? "Confirming" : "Confirm my email"}
      </Button>
    </AuthCard>
  );
}
