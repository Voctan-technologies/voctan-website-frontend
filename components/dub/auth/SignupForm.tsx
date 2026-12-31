"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { authMe, register, resendVerification } from "@/lib/api";
import { errorMessage } from "@/lib/api-error";
import { loginHref, safeNext } from "@/lib/site";
import { Tick } from "../Tick";
import {
  AuthCard,
  BackToLogin,
  CheckInbox,
  EmailField,
  Field,
  GoogleLogin,
  Notice,
  PasswordField,
  SubmitButton,
  TermsText,
  TextLink,
  useAuthOptions,
  useOnLeave,
} from "./shared";

/** Make an account: the form, then "Check your inbox". The person can sign in once they open the link we email. */
export function SignupForm() {
  const router = useRouter();
  const wanted = useSearchParams().get("next");
  const next = safeNext(wanted);
  const { options, error: optionsError, isSettled } = useAuthOptions();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [hasAgreed, setHasAgreed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  useOnLeave(() => {
    setPassword("");
    setHasAgreed(false);
    setIsBusy(false);
    setError("");
    setSentTo("");
  });

  // already signed in: straight through, as on the sign-in page
  useEffect(() => {
    if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_DUB_PREVIEW !== "off") return;
    authMe()
      .then(() => router.replace(next))
      .catch(() => {});
  }, [router, next]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (isBusy || !hasAgreed) return;
    setIsBusy(true);
    setError("");
    try {
      const sent = await register({
        email: email.trim(),
        password,
        ...(name.trim() ? { name: name.trim() } : {}),
        acceptsTerms: true,
      });
      setPassword("");
      setSentTo(sent.sentTo);
    } catch (err) {
      setError(errorMessage(err));
    }
    setIsBusy(false);
  };

  if (sentTo) return <CheckInbox sentTo={sentTo} lives="24 hours" onResend={() => resendVerification(sentTo)} />;

  if (!options?.canSignUp) {
    // the API did not answer: that is not the same as "closed"
    const isDown = Boolean(optionsError);
    return (
      <AuthCard
        title={isDown ? "Create an account" : "Early access"}
        lead={isDown ? undefined : "Voctan is in private beta and we make each account by hand."}
        isShown={isSettled}
        foot={<BackToLogin />}
      >
        {isDown ? <Notice>{optionsError}</Notice> : null}
        {isDown || options === undefined ? null : (
          <ButtonLink href="/contact" arrow wide className="mt-7">
            Ask for early access
          </ButtonLink>
        )}
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create an account"
      lead={
        options.freeCredits
          ? `You start with ${options.freeCredits} free credits. One credit dubs one second of video into one language.`
          : "to dub your videos in your own voice."
      }
      onSubmit={submit}
      foot={
        <>
          Have an account? <TextLink href={loginHref(wanted ? next : undefined)}>Sign in</TextLink>
        </>
      }
    >
      <EmailField value={email} onChange={setEmail} className="mt-7" />
      <PasswordField value={password} onChange={setPassword} min={options.minPasswordLength} />
      <Field label="Name" isOptional autoComplete="name" maxLength={100} value={name} onChange={setName} />
      <div className="mt-5">
        <Tick checked={hasAgreed} onChange={setHasAgreed} required>
          <TermsText text={options.termsText} />
        </Tick>
      </div>

      {error ? <Notice>{error}</Notice> : null}

      <SubmitButton isBusy={isBusy} busyText="Creating your account">
        Create account
      </SubmitButton>
      {options.canUseGoogle ? <GoogleLogin next={next} termsText={options.googleTermsText} /> : null}
    </AuthCard>
  );
}
