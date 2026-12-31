"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { resetPassword } from "@/lib/api";
import { ApiError, errorMessage } from "@/lib/api-error";
import { dubHref, forgotPath } from "@/lib/site";
import {
  AuthCard,
  BackToLogin,
  MIN_PASSWORD,
  Notice,
  PasswordField,
  SubmitButton,
  useAuthOptions,
  useLinkToken,
  useOnLeave,
} from "./shared";

/** Where the link in the "Set a new password" email leads: the new password, then straight into the workspace. */
export function ResetForm() {
  const router = useRouter();
  const token = useLinkToken();
  const { options } = useAuthOptions();
  const [password, setPassword] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  /** the link that turned out to be too old or used; a newer one in the same tab starts fresh */
  const [spentToken, setSpentToken] = useState("");

  useOnLeave(() => {
    setPassword("");
    setIsBusy(false);
    setError("");
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!token || isBusy) return;
    setIsBusy(true);
    setError("");
    try {
      await resetPassword(token, password);
      router.replace(dubHref);
    } catch (err) {
      if (err instanceof ApiError && err.code === "LINK_EXPIRED") setSpentToken(token);
      setError(errorMessage(err));
      setIsBusy(false);
    }
  };

  if (token === null || (token && token === spentToken))
    return (
      <AuthCard title="Get a new link" foot={<BackToLogin />}>
        <Notice isQuiet={token === null}>
          {error || "This page needs the link from our email. Open it there again, or ask for a new one."}
        </Notice>
        <ButtonLink href={forgotPath} arrow wide className="mt-6">
          Ask for a new link
        </ButtonLink>
      </AuthCard>
    );

  return (
    <AuthCard
      title="New password"
      lead="Choose one you don’t use anywhere else. Your other devices are signed out."
      onSubmit={submit}
      foot={<BackToLogin />}
    >
      <PasswordField
        label="New password"
        value={password}
        onChange={setPassword}
        min={options?.minPasswordLength ?? MIN_PASSWORD}
        className="mt-7"
      />
      {error ? <Notice>{error}</Notice> : null}
      <SubmitButton isBusy={isBusy} busyText="Saving" isDisabled={!token}>
        Save and sign in
      </SubmitButton>
    </AuthCard>
  );
}
