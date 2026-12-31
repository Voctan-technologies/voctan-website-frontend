"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { TurningO } from "@/components/site/LogoMotion";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Title } from "@/components/ui/Section";
import { changePassword, deleteMe, forgotPassword, logoutEverywhere } from "@/lib/api";
import { ApiError, errorMessage } from "@/lib/api-error";
import { accountDeletedPath, accountHref, loginPath } from "@/lib/site";
import { GoogleButton, MIN_PASSWORD, Notice, PasswordField, SubmitButton, useOnLeave } from "./auth/shared";
import { fmtDate } from "./format";
import { useSession } from "./Session";

/** One thing to see or do, on a white card like the steps of the new dub form. */
function Panel({ title, text, children }: { title: string; text?: ReactNode; children: ReactNode }) {
  return (
    <section className="card rounded-[28px] p-5 sm:p-7">
      <h2 className="h-display text-h4 text-ink">{title}</h2>
      {text ? <p className="mt-2 text-sm leading-relaxed text-pretty text-muted">{text}</p> : null}
      {children}
    </section>
  );
}

function Details() {
  const { me } = useSession();
  const { user, plan, endedPlan, credits } = me;
  const rows: [string, string][] = [["Name", user.name || "Not set"]];
  rows.push(["Email", user.email]);
  // an API older than plans sends none
  if (plan) rows.push(["Plan", plan.name], ["Plan ends", plan.endsAt ? fmtDate(plan.endsAt) : "No end date"]);
  rows.push(["Credits left", credits.balance.toLocaleString("en-IN")]);
  return (
    <Panel title="Your details">
      <dl className="mt-4 divide-y divide-line">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-6 py-3.5">
            <dt className="flex-none text-sm text-muted">{label}</dt>
            <dd className="min-w-0 text-right text-base font-medium break-words text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      {endedPlan ? (
        <div className="mt-3 rounded-2xl bg-violet-100 p-4">
          <p className="text-base text-ink">
            Your {endedPlan.name} plan ended on {fmtDate(endedPlan.endsAt)}.
          </p>
          <ButtonLink href="/pricing" size="sm" className="mt-3">
            See the plans
          </ButtonLink>
        </div>
      ) : null}
    </Panel>
  );
}

function ChangePassword({ email }: { email: string }) {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [isDone, setIsDone] = useState(false);

  useOnLeave(() => {
    setCurrent("");
    setNext("");
    setIsBusy(false);
    setError("");
    setIsDone(false);
  });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setIsBusy(true);
    setError("");
    setIsDone(false);
    try {
      await changePassword(current, next);
      setCurrent("");
      setNext("");
      setIsDone(true);
    } catch (err) {
      setError(errorMessage(err));
    }
    setIsBusy(false);
  };

  return (
    <Panel title="Change password" text="Your other devices are signed out.">
      <form onSubmit={submit}>
        {/* tells a password manager whose password this is */}
        <input type="email" autoComplete="username" value={email} readOnly hidden />
        <PasswordField label="Current password" value={current} onChange={setCurrent} className="mt-5" />
        <PasswordField label="New password" value={next} onChange={setNext} min={MIN_PASSWORD} />
        {error ? <Notice>{error}</Notice> : null}
        {isDone ? <Notice isQuiet>Your password is changed.</Notice> : null}
        <SubmitButton isBusy={isBusy} busyText="Saving">
          Change password
        </SubmitButton>
      </form>
    </Panel>
  );
}

/** For someone who only signs in with Google: the same email as for a lost password. */
function SetPassword({ email }: { email: string }) {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");

  useOnLeave(() => {
    setIsBusy(false);
    setError("");
    setSentTo("");
  });

  const send = async () => {
    setIsBusy(true);
    setError("");
    try {
      setSentTo((await forgotPassword(email)).sentTo);
    } catch (err) {
      setError(errorMessage(err));
    }
    setIsBusy(false);
  };

  return (
    <Panel title="Set a password" text="You sign in with Google. With a password you can also sign in without it.">
      {error ? <Notice>{error}</Notice> : null}
      {sentTo ? (
        <Notice isQuiet>
          Check your inbox. We sent a link to <span className="break-words">{sentTo}</span>. It works for 30 minutes.
        </Notice>
      ) : (
        <Button
          variant="ghost-dark"
          onClick={send}
          disabled={isBusy}
          aria-busy={isBusy}
          lead={isBusy ? <TurningO /> : null}
          className="mt-5"
        >
          {isBusy ? "Sending" : "Email me a link"}
        </Button>
      )}
    </Panel>
  );
}

function LogOutEverywhere() {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const leave = async () => {
    setIsBusy(true);
    setError("");
    try {
      await logoutEverywhere();
      // a full page load, so nothing of this account stays in memory
      window.location.assign(loginPath);
    } catch (err) {
      setError(errorMessage(err));
      setIsBusy(false);
    }
  };
  return (
    <Panel title="Log out everywhere" text="Every phone and computer you are signed in on, this one too.">
      {error ? <Notice>{error}</Notice> : null}
      <Button variant="ghost-dark" onClick={leave} disabled={isBusy} aria-busy={isBusy} className="mt-5">
        {isBusy ? "Logging out" : "Log out everywhere"}
      </Button>
    </Panel>
  );
}

/** Asks twice: first what will be lost, then the password (or, with Google only, once more). */
function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const [step, setStep] = useState<"closed" | "sure" | "last">("closed");
  const [password, setPassword] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const [mustSignIn, setMustSignIn] = useState(false);

  const close = () => {
    setStep("closed");
    setPassword("");
    setIsBusy(false);
    setError("");
    setMustSignIn(false);
  };
  useOnLeave(close);

  const remove = async (e: FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    setIsBusy(true);
    setError("");
    try {
      await deleteMe(hasPassword ? password : undefined);
      window.location.assign(accountDeletedPath);
    } catch (err) {
      setMustSignIn(err instanceof ApiError && err.code === "LOGIN_AGAIN");
      setError(errorMessage(err));
      setIsBusy(false);
    }
  };

  // the safe answer gets the focus, so a second Enter by mistake deletes nothing
  const keep = (
    <Button variant="ghost-dark" onClick={close} disabled={isBusy} autoFocus={step === "sure" || !hasPassword}>
      Keep my account
    </Button>
  );

  if (step === "closed")
    return (
      <Panel title="Delete my account" text="Your account and everything in it, for good.">
        <Button variant="ghost-dark" onClick={() => setStep("sure")} className="mt-5">
          Delete my account
        </Button>
      </Panel>
    );

  if (step === "sure")
    return (
      <Panel
        title="Are you sure?"
        text="All your dubs, their files and the credits you have left are gone for good. We can’t bring them back."
      >
        <div className="mt-5 flex flex-wrap gap-2.5">
          {keep}
          <Button variant="danger" onClick={() => setStep("last")}>
            Yes, delete it
          </Button>
        </div>
      </Panel>
    );

  return (
    <Panel
      title="Last step"
      text={hasPassword ? "Type your password to delete your account for good." : "This deletes your account for good."}
    >
      <form onSubmit={remove}>
        {hasPassword ? <PasswordField value={password} onChange={setPassword} autoFocus className="mt-5" /> : null}
        {error ? <Notice>{error}</Notice> : null}
        {mustSignIn ? (
          <GoogleButton next={accountHref} className="mt-5" />
        ) : (
          <div className="mt-5 flex flex-wrap gap-2.5">
            {keep}
            <Button type="submit" variant="danger" disabled={isBusy} aria-busy={isBusy}>
              {isBusy ? "Deleting" : "Delete for good"}
            </Button>
          </div>
        )}
      </form>
    </Panel>
  );
}

/**
 * My account: the details, the password, and the ways out. An API older than sign-up (it sends no plan) can only
 * change the password, so the rest stays away until it is there.
 */
export function AccountPage() {
  const { me } = useSession();
  const { user } = me;
  const hasPassword = user.hasPassword !== false;
  const hasAccountCalls = Boolean(me.plan);
  return (
    <>
      <Title as="h1" lines={["Your account."]} reveal={false} className="drop-in mb-8 text-hero text-ink sm:mb-10" />
      <div className="drop-in grid items-start gap-6 [animation-delay:80ms] lg:gap-8 xl:grid-cols-2">
        <div className="space-y-6 lg:space-y-8">
          <Details />
          {hasAccountCalls ? <LogOutEverywhere /> : null}
        </div>
        <div className="space-y-6 lg:space-y-8">
          {hasPassword ? <ChangePassword email={user.email} /> : <SetPassword email={user.email} />}
          {hasAccountCalls && user.role !== "admin" ? <DeleteAccount hasPassword={hasPassword} /> : null}
        </div>
      </div>
    </>
  );
}
