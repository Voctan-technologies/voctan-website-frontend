"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { authMe, login, resendVerification } from "@/lib/api";
import { ApiError, errorMessage } from "@/lib/api-error";
import { forgotPath, safeNext, signupPath } from "@/lib/site";
import {
  AuthCard,
  CheckInbox,
  EarlyAccess,
  EmailField,
  GoogleLogin,
  Notice,
  PasswordField,
  SubmitButton,
  TextLink,
  useAuthOptions,
  useOnLeave,
} from "./auth/shared";

/** Why the Google login did not work (`?error=`, set by the API). */
const GOOGLE_PROBLEMS: Record<string, string> = {
  googleCancelled: "You cancelled the Google login.",
  googleFailed: "Google login did not work. Please try again.",
  usePassword: "This email already has an account. Log in with your password.",
  signUpClosed: "Sign-up is not open yet.",
  accountDisabled: "This account is disabled. Contact support@voctan.com.",
};

/**
 * Sign in to the workspace. While the API has no sign-up (or it is closed) the Voctan team makes each account, so new
 * people are pointed to the contact page.
 */
export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { options, isSettled } = useAuthOptions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  // null: nothing tried yet, so a problem from the address bar still shows
  const [error, setError] = useState<string | null>(null);
  const [isUnverified, setIsUnverified] = useState(false);
  const [sentTo, setSentTo] = useState("");

  const linkError = GOOGLE_PROBLEMS[params.get("error") ?? ""] ?? "";
  const isDeleted = params.get("notice") === "accountDeleted";

  useOnLeave(() => {
    setPassword("");
    setIsBusy(false);
    setError(null);
    setIsUnverified(false);
    setSentTo("");
  });

  // already signed in: straight through. Sample data is always signed in, so there it would hide this page
  useEffect(() => {
    if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DUB_PREVIEW !== "off") return;
    authMe()
      .then(() => router.replace(next))
      .catch(() => {});
  }, [router, next]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setIsBusy(true);
    setError("");
    setIsUnverified(false);
    try {
      await login(email.trim(), password);
      router.replace(next);
    } catch (err) {
      setIsBusy(false);
      const code = err instanceof ApiError ? err.code : "";
      setIsUnverified(code === "EMAIL_NOT_VERIFIED");
      setError(code === "VALIDATION_FAILED" ? "Enter your email and password." : errorMessage(err));
    }
  };

  const sendAgain = async () => {
    setIsBusy(true);
    try {
      setSentTo((await resendVerification(email.trim())).sentTo);
    } catch (err) {
      setIsUnverified(false);
      setError(errorMessage(err));
    }
    setIsBusy(false);
  };

  if (sentTo) return <CheckInbox sentTo={sentTo} lives="24 hours" onResend={() => resendVerification(sentTo)} />;

  const shownError = error ?? linkError;
  return (
    <AuthCard
      title="Sign in"
      lead="to dub your videos in your own voice."
      onSubmit={submit}
      isShown={isSettled}
      foot={
        options?.canSignUp ? (
          <>
            New here?{" "}
            <TextLink href={next === safeNext(null) ? signupPath : `${signupPath}?next=${encodeURIComponent(next)}`}>
              Create an account
            </TextLink>
          </>
        ) : (
          <EarlyAccess />
        )
      }
    >
      <EmailField value={email} onChange={setEmail} className="mt-7" />
      <PasswordField
        value={password}
        onChange={setPassword}
        aside={options ? <TextLink href={forgotPath}>Forgot password?</TextLink> : null}
      />

      {isDeleted && error === null ? <Notice isQuiet>Your account and everything in it is deleted.</Notice> : null}
      {shownError ? (
        <Notice isQuiet={error === null && params.get("error") === "googleCancelled"}>
          {shownError}
          {isUnverified ? (
            <button
              type="button"
              onClick={sendAgain}
              disabled={isBusy}
              className="mt-2 block font-medium underline underline-offset-4 disabled:opacity-60"
            >
              Send the email again
            </button>
          ) : null}
        </Notice>
      ) : null}

      <SubmitButton isBusy={isBusy} busyText={isUnverified ? "Sending" : "Signing in"}>
        Sign in
      </SubmitButton>
      {options?.canUseGoogle ? <GoogleLogin next={next} termsText={options.googleTermsText} /> : null}
    </AuthCard>
  );
}
