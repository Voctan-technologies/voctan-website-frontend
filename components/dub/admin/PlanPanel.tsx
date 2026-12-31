"use client";

import { Check, LoaderCircle } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";
import {
  adminActivatePlan,
  adminUpdateUser,
  type AccountPlan,
  type AdminPlans,
  type AdminUser,
  type PlanFeatures,
  type PlanId,
} from "@/lib/api";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { errorText, Field, field, num, Panel, quiet, ResultLine, Segmented, solid, Tag, type Result } from "./shared";

/*
  The plan of one account, in two halves. "Plan" is for when somebody has paid:
  the plan, its end date and its credits go on in one step. "Permissions" is
  everything the pricing page sells, to give (or take) one at a time, whatever
  the plan. The API decides what each plan has; nothing about plans is written
  down here except their words.
*/

type PlannedUser = AdminUser & AccountPlan;

/** False while the API is older than plans. */
export const hasPlan = (u: AdminUser): u is PlannedUser => Boolean(u.plan && u.limits && u.features);

const fullDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function PlanPanel({ u, plans, reload }: { u: PlannedUser; plans: AdminPlans; reload: () => Promise<void> }) {
  if (u.role === "admin")
    return (
      <div className="mb-3">
        <Panel title="Plan">
          <p className="text-sm leading-relaxed text-muted">
            Admins can use everything this server allows, so a plan changes nothing here.
          </p>
        </Panel>
      </div>
    );
  return (
    <div className="mb-3 grid items-start gap-3 lg:grid-cols-2">
      <ActivatePanel u={u} plans={plans} reload={reload} />
      <PermissionsPanel u={u} plans={plans} reload={reload} />
    </div>
  );
}

// ---------- they paid ----------

type Term = "month" | "year" | "open";
const MONTHS: Record<Term, number | null> = { month: 1, year: 12, open: null };

function ActivatePanel({ u, plans, reload }: { u: PlannedUser; plans: AdminPlans; reload: () => Promise<void> }) {
  const last = u.endedPlan ?? u.plan;
  const [planId, setPlanId] = useState<PlanId>(last.id === "free" ? "starter" : last.id);
  const [term, setTerm] = useState<Term>("month");
  /** null: the plan's own number, until somebody types another. */
  const [typedCredits, setTypedCredits] = useState<string | null>(null);
  const [paymentRef, setPaymentRef] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const plan = plans.items.find((p) => p.id === planId)!;
  const isFree = planId === "free";
  const months = isFree ? null : MONTHS[term];
  const planCredits = plan.monthlyCredits === null ? "" : String(plan.monthlyCredits * (months ?? 0));
  const credits = isFree ? "0" : (typedCredits ?? planCredits);

  // The API's rule: the same plan again, after a paid one, is a renewal and keeps the account's own permissions.
  const isRenewal = last.id === planId && Boolean(last.endsAt);
  const planAtOnce = plans.items.find((p) => p.id === u.plan.id)!.limits.maxActiveJobs;
  const hasOwn = Boolean(u.featureOverrides || u.limitOverrides) || u.limits.maxActiveJobs !== planAtOnce;
  const effects = [
    isRenewal && !u.endedPlan && months ? "The time left stays: this adds to it." : null,
    !isRenewal && u.plan.endsAt ? `${u.plan.name} stops now, and the time left on it is lost.` : null,
    !isRenewal && hasOwn ? "Permissions set by hand go back to the plan’s." : null,
    isFree ? "Their credits stay." : null,
  ].filter(Boolean);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = Number(credits.trim());
    if (!credits.trim() || !Number.isInteger(n) || n < 0 || n > 10_000_000)
      return setResult({ ok: false, text: `Enter the credits they get with ${plan.name}: a whole number, 0 or more.` });
    setBusy(true);
    setResult(null);
    try {
      const r = await adminActivatePlan(u.id, {
        plan: planId,
        months,
        credits: n,
        ...(!isFree && paymentRef.trim() ? { paymentRef: paymentRef.trim() } : {}),
        ...(note.trim() ? { note: note.trim() } : {}),
      });
      const until = r.user.plan?.endsAt;
      setResult({
        ok: true,
        text: `On ${plan.name}${until ? ` until ${fullDay(until)}` : ""}. ${n ? `${num(n)} credits added, ` : ""}${num(r.balance)} in total. It works on their next click.`,
      });
      setPaymentRef("");
      setNote("");
      setTypedCredits(null);
      await reload();
    } catch (err) {
      setResult({ ok: false, text: errorText(err, "The plan could not be changed.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title="Plan"
      aside={
        <span className="text-right text-sm text-ink">
          {u.plan.name}
          <span className="text-muted">
            {u.endedPlan
              ? `, ${u.endedPlan.name} ended ${fullDay(u.endedPlan.endsAt)}`
              : u.plan.endsAt
                ? ` until ${fullDay(u.plan.endsAt)}`
                : u.plan.id === "free"
                  ? ""
                  : ", no end date"}
          </span>
        </span>
      }
    >
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-[minmax(0,1fr)_120px] gap-3">
          <Field label="Put them on">
            <Select<PlanId>
              label="Plan"
              value={planId}
              onChange={(id) => {
                setPlanId(id);
                setTypedCredits(null);
                setResult(null);
              }}
              options={plans.items.map((p) => ({ value: p.id, label: p.name }))}
              className={field}
            />
          </Field>
          <Field label="Credits">
            <input
              inputMode="numeric"
              value={credits}
              disabled={isFree}
              placeholder="agreed"
              onChange={(e) => setTypedCredits(e.target.value)}
              className={cn(field, "font-mono tabular-nums")}
            />
          </Field>
        </div>

        {isFree ? null : (
          <>
            <Segmented
              label="Paid for"
              value={term}
              onChange={(t) => {
                setTerm(t);
                setTypedCredits(null);
              }}
              options={[
                { value: "month", label: "A month" },
                { value: "year", label: "A year" },
                { value: "open", label: "No end date" },
              ]}
            />
            <Field label="Payment ID" hint="so one payment never counts twice">
              <input
                value={paymentRef}
                maxLength={100}
                autoComplete="off"
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="UPI or bank reference"
                className={field}
              />
            </Field>
          </>
        )}
        <Field label="Note" hint="optional">
          <input value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} className={field} />
        </Field>

        {effects.length ? <p className="text-sm text-muted">{effects.join(" ")}</p> : null}
        <button type="submit" disabled={busy} className={solid}>
          {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
          {isFree ? "Move to Free" : isRenewal ? `Renew ${plan.name}` : `Put on ${plan.name}`}
        </button>
        <ResultLine result={result} />
      </form>
    </Panel>
  );
}

// ---------- one permission at a time ----------

/** In the order of the pricing page. `isSoon`: sold there, not built yet, so the tick waits for it. */
const FEATURES: { id: keyof PlanFeatures; label: string; isSoon?: boolean; isInverted?: boolean }[] = [
  { id: "hasWatermark", label: "No watermark", isInverted: true },
  { id: "hasCaptions", label: "Word-by-word captions", isSoon: true },
  { id: "hasGlossary", label: "Glossary" },
  { id: "hasLineEditor", label: "Edit any line for free" },
  { id: "hasSavedVoices", label: "Saved voices", isSoon: true },
  { id: "hasPriorityQueue", label: "First in the queue" },
  { id: "hasEmailSupport", label: "Email support" },
  { id: "hasTeamSeats", label: "Team seats", isSoon: true },
  { id: "hasReservedServers", label: "Servers set aside", isSoon: true },
];

type LimitId = "maxVideoSeconds" | "maxLanguagesPerJob" | "retentionDays";

function PermissionsPanel({ u, plans, reload }: { u: PlannedUser; plans: AdminPlans; reload: () => Promise<void> }) {
  // Only what was changed and not saved yet; everything else shows what the API says.
  const [ticks, setTicks] = useState<Partial<PlanFeatures>>({});
  const [typed, setTyped] = useState<Partial<Record<LimitId, string>>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const base = plans.items.find((p) => p.id === u.plan.id)!;
  const features: PlanFeatures = { ...u.features, ...ticks };
  const limits: { id: LimitId; label: string; unit: number; max: number }[] = [
    { id: "maxVideoSeconds", label: "Longest video, min", unit: 60, max: plans.serverCaps.maxVideoSeconds / 60 },
    { id: "maxLanguagesPerJob", label: "Languages", unit: 1, max: plans.serverCaps.maxLanguagesPerJob },
    { id: "retentionDays", label: "Files kept, days", unit: 1, max: 365 },
  ];
  const shown = (l: (typeof limits)[number]) => typed[l.id] ?? String(u.limits[l.id] / l.unit);
  const isDirty = Object.keys(ticks).length > 0 || Object.keys(typed).length > 0;
  const hasOwn = Boolean(u.featureOverrides || u.limitOverrides);
  const isOff = Boolean(u.endedPlan);

  const save = async (change: Parameters<typeof adminUpdateUser>[1], done: string) => {
    setBusy(true);
    setResult(null);
    try {
      await adminUpdateUser(u.id, change);
      await reload();
      setTicks({});
      setTyped({});
      setResult({ ok: true, text: done });
    } catch (err) {
      setResult({ ok: false, text: errorText(err, "The permissions could not be saved.") });
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // An account keeps only what differs from its plan, so a later change to the plan reaches it too.
    const ownLimits: Partial<Record<LimitId, number>> = {};
    for (const l of limits) {
      const value = Math.round(Number(shown(l).trim()) * l.unit);
      const isWhole = Number.isInteger(Number(shown(l).trim())) || l.unit > 1;
      if (!shown(l).trim() || !isWhole || !(value >= 1) || value > l.max * l.unit)
        return setResult({ ok: false, text: `${l.label}: enter a number up to ${num(l.max)}.` });
      if (value !== base.limits[l.id]) ownLimits[l.id] = value;
    }
    const ownFeatures = Object.fromEntries(
      FEATURES.filter((f) => features[f.id] !== base.features[f.id]).map((f) => [f.id, features[f.id]]),
    );
    void save(
      {
        limitOverrides: Object.keys(ownLimits).length ? ownLimits : null,
        featureOverrides: Object.keys(ownFeatures).length ? ownFeatures : null,
      },
      "Saved. It works on their next click.",
    );
  };

  return (
    <Panel
      title="Permissions"
      aside={
        <span className="text-caption text-faint">
          {hasOwn && !isOff ? `${base.name}, changed by hand` : `as in ${base.name}`}
        </span>
      }
    >
      <form onSubmit={submit}>
        <fieldset disabled={busy || isOff} className="min-w-0 disabled:opacity-60">
          <legend className="sr-only">What this account can do</legend>
          <div className="grid gap-x-5 gap-y-2.5 sm:grid-cols-2">
            {FEATURES.map((f) => {
              const isOn = f.isInverted ? !features[f.id] : features[f.id];
              return (
                <Tick
                  key={f.id}
                  isOn={isOn}
                  onChange={(on) => {
                    setTicks((t) => ({ ...t, [f.id]: f.isInverted ? !on : on }));
                    setResult(null);
                  }}
                >
                  {f.label}
                  {f.isSoon ? <Tag>Soon</Tag> : null}
                  {features[f.id] !== base.features[f.id] ? <Tag tone="violet">Own</Tag> : null}
                </Tick>
              );
            })}
          </div>
          <div className="mt-4 grid grid-cols-3 items-end gap-3">
            {limits.map((l) => (
              <Field key={l.id} label={l.label}>
                <input
                  inputMode="decimal"
                  value={shown(l)}
                  onChange={(e) => {
                    const { value } = e.target;
                    setTyped((t) => ({ ...t, [l.id]: value }));
                    setResult(null);
                  }}
                  className={cn(
                    field,
                    "font-mono tabular-nums",
                    u.limits[l.id] !== base.limits[l.id] && "ring-violet-300",
                  )}
                />
              </Field>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="submit" disabled={busy || isOff || !isDirty} className={solid}>
            {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            Save permissions
          </button>
          {hasOwn && !isOff ? (
            <button
              type="button"
              disabled={busy}
              className={quiet}
              onClick={() =>
                void save({ limitOverrides: null, featureOverrides: null }, `Back to what ${base.name} has.`)
              }
            >
              Back to the plan’s
            </button>
          ) : null}
        </div>
        <p className="mt-3 text-caption text-faint">
          {isOff
            ? `Their ${u.endedPlan!.name} plan ended. Put them on a plan first, then change permissions.`
            : "“Soon” is sold on the pricing page but not built yet: the tick starts to count when it is."}
        </p>
        <ResultLine result={result} />
      </form>
    </Panel>
  );
}

function Tick({ isOn, onChange, children }: { isOn: boolean; onChange: (on: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink">
      <input type="checkbox" checked={isOn} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className={cn(
          "grid size-5 flex-none place-items-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-violet-400 peer-focus-visible:ring-offset-2",
          isOn ? "border-violet-700 bg-violet-700 text-white" : "border-faint bg-white",
        )}
      >
        {isOn ? <Check strokeWidth={3} className="size-3.5" /> : null}
      </span>
      <span className="flex min-w-0 flex-wrap items-center gap-1.5">{children}</span>
    </label>
  );
}
