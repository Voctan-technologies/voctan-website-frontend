"use client";

import {
  Ban,
  ChevronDown,
  CircleCheck,
  KeyRound,
  LoaderCircle,
  LogOut,
  Search,
  ShieldCheck,
  ShieldMinus,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import {
  adminAddCredits,
  adminCreateUser,
  adminDeleteUser,
  adminPlans,
  adminSignOutEverywhere,
  adminUpdateUser,
  ApiError,
  type AccountPlan,
  type AdminPlans,
  type AdminUser,
  type PlanId,
  type UserChange,
} from "@/lib/api";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { useSession } from "../Session";
import {
  Alert,
  Empty,
  errorText,
  Field,
  field,
  handover,
  HandoverCard,
  Loading,
  minutes,
  newPassword,
  num,
  Panel,
  quiet,
  ResultLine,
  Segmented,
  solid,
  Tag,
  when,
  day,
  type Handover,
  type Result,
} from "./shared";
import { hasPlan, PlanPanel } from "./PlanPanel";

/*
  Accounts: add a tester and hand over their sign-in, then find anyone and
  open their row to put them on a plan, give credits, edit details, reset the password, sign them
  out, disable or delete. The API refuses an admin locking themselves out; the
  screen does not offer it either.
*/

const DEFAULT_CREDITS = 120;
const MAX_CREDITS = 10_000_000;

/** What the sign-in note promises: this account's own limits, not the admin's. An API without plans has one set for all. */
const limitsOf = (u: Partial<AccountPlan>, forAll: { maxVideoSeconds: number; retentionHours: number }) =>
  u.limits ? { maxVideoSeconds: u.limits.maxVideoSeconds, retentionHours: u.limits.retentionDays * 24 } : forAll;

type Filter = "all" | "testers" | "admins" | "disabled";

const FILTERS: { value: Filter; label: string; test: (u: AdminUser) => boolean }[] = [
  { value: "all", label: "All", test: () => true },
  { value: "testers", label: "Testers", test: (u) => u.role === "user" },
  { value: "admins", label: "Admins", test: (u) => u.role === "admin" },
  { value: "disabled", label: "Disabled", test: (u) => u.disabled },
];

const displayName = (u: { name: string | null; email: string }) => u.name || u.email.split("@")[0];

/** Account, credits, dubs, dubbed, at once, last sign-in, the chevron. */
const COLS =
  "lg:grid-cols-[minmax(0,2.6fr)_minmax(0,0.9fr)_minmax(0,0.6fr)_minmax(0,0.8fr)_minmax(0,0.6fr)_minmax(0,1.1fr)_20px]";

export function Accounts({
  users,
  error,
  selfId,
  reload,
  adding,
  onCloseAdd,
}: {
  users: AdminUser[] | null;
  error: string;
  selfId: string;
  reload: () => Promise<void>;
  adding: boolean;
  onCloseAdd: () => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [note, setNote] = useState<Handover | null>(null);
  const [plans, setPlans] = useState<AdminPlans | null>(null);

  // No plans (an API older than them): the page works as before, without the plan parts.
  useEffect(() => {
    adminPlans().then(setPlans, () => setPlans(null));
  }, []);

  const q = query.trim().toLowerCase();
  const test = FILTERS.find((f) => f.value === filter)!.test;
  const shown =
    users?.filter(
      (u) =>
        test(u) &&
        (!q || u.email.includes(q) || u.name?.toLowerCase().includes(q) || u.label?.toLowerCase().includes(q)),
    ) ?? [];

  return (
    <div>
      {note ? <HandoverCard note={note} onClose={() => setNote(null)} className="mb-5" /> : null}

      {adding ? (
        <AddTester
          plans={plans}
          onClose={onCloseAdd}
          onCreated={(n) => {
            setNote(n);
            onCloseAdd();
            void reload();
          }}
        />
      ) : null}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full sm:max-w-xs">
          <span className="sr-only">Find an account</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-faint"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find by name, email or label"
            className="h-10 w-full rounded-full bg-white pr-4 pl-10 text-ui text-ink ring-1 ring-ink/10 outline-none placeholder:text-faint focus:ring-2 focus:ring-ink/30"
          />
        </label>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const count = users?.filter(f.test).length ?? 0;
            const on = filter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                aria-pressed={on}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors",
                  on ? "bg-charcoal text-white" : "bg-white text-ink-soft ring-1 ring-ink/10 hover:text-ink",
                )}
              >
                {f.label}
                <span className={cn("font-mono text-[12px] tabular-nums", on ? "text-white/60" : "text-faint")}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error ? <Alert className="mb-4">{error}</Alert> : null}
      {users === null && !error ? <Loading>Loading accounts</Loading> : null}

      {users && !shown.length ? (
        <Empty icon={Users} title={users.length ? "No account matches" : "No accounts yet"}>
          {users.length ? "Try another name, or show all accounts." : "Add a tester to make the first one."}
        </Empty>
      ) : null}

      {shown.length ? (
        <div className="overflow-hidden rounded-[24px] border border-ink/[0.07] bg-white">
          <div
            aria-hidden
            className={cn(
              "hidden gap-x-4 border-b border-ink/[0.06] px-6 py-2.5 text-caption text-faint lg:grid",
              COLS,
            )}
          >
            <span>Account</span>
            <span>Credits left</span>
            <span>Dubs</span>
            <span>Dubbed</span>
            <span>At once</span>
            <span>Last sign-in</span>
          </div>
          <ul className="divide-y divide-ink/[0.06]">
            {shown.map((u) => (
              <AccountRow
                key={u.id}
                u={u}
                plans={plans}
                self={u.id === selfId}
                open={openId === u.id}
                onToggle={() => setOpenId((o) => (o === u.id ? null : u.id))}
                reload={reload}
              />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

// ---------- add a tester ----------

function AddTester({
  plans,
  onCreated,
  onClose,
}: {
  plans: AdminPlans | null;
  onCreated: (n: Handover) => void;
  onClose: () => void;
}) {
  const { me } = useSession();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [credits, setCredits] = useState(String(DEFAULT_CREDITS));
  const [plan, setPlan] = useState<PlanId>("creator");
  const [maxJobs, setMaxJobs] = useState("1");
  const [label, setLabel] = useState("beta");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const c = Number(credits.trim());
    const j = Number(maxJobs.trim());
    if (!Number.isInteger(c) || c < 0 || c > MAX_CREDITS) return setError("Credits must be a whole number, 0 or more.");
    if (!Number.isInteger(j) || j < 1 || j > 20) return setError("Dubs at once must be between 1 and 20.");
    setBusy(true);
    setError("");
    const password = newPassword();
    const mail = email.trim().toLowerCase();
    try {
      const { user } = await adminCreateUser({
        email: mail,
        password,
        credits: c,
        maxActiveJobs: j,
        role: "user",
        ...(plans ? { plan } : {}),
        ...(name.trim() ? { name: name.trim() } : {}),
        ...(label.trim() ? { label: label.trim() } : {}),
      });
      onCreated(handover(mail, password, c, limitsOf(user, me.limits)));
    } catch (err) {
      setError(
        err instanceof ApiError && err.code === "CONFLICT"
          ? "This email already has an account. Find it in the list below."
          : errorText(err, "The account could not be made."),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mb-5 rounded-[24px] border border-ink/[0.07] bg-white p-5 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="charcoal grid size-9 flex-none place-items-center rounded-xl">
            <UserPlus aria-hidden className="size-4" />
          </span>
          <div>
            <h2 className="text-title font-semibold text-ink">Add a tester</h2>
            <p className="text-sm text-muted">A strong password is made for them and shown to you once.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="grid size-9 flex-none place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,1fr)]">
        <Field label="Email" hint="their sign-in name">
          <input
            type="email"
            required
            maxLength={254}
            autoComplete="off"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="friend@example.com"
            className={field}
          />
        </Field>
        <Field label="Name" hint="optional">
          <input value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className={field} />
        </Field>
        <Field label="Credits" hint="1 = 1 second">
          <input
            inputMode="numeric"
            value={credits}
            onChange={(e) => setCredits(e.target.value)}
            className={cn(field, "font-mono tabular-nums")}
          />
        </Field>
        <Field label="Dubs at once">
          <input
            inputMode="numeric"
            value={maxJobs}
            onChange={(e) => setMaxJobs(e.target.value)}
            className={cn(field, "font-mono tabular-nums")}
          />
        </Field>
        <Field label="Label" hint="a group">
          <input value={label} maxLength={100} onChange={(e) => setLabel(e.target.value)} className={field} />
        </Field>
        {plans ? (
          <Field label="Plan" hint="no end date">
            <Select<PlanId>
              label="Plan"
              value={plan}
              onChange={setPlan}
              options={plans.items.map((p) => ({ value: p.id, label: p.name }))}
              className={field}
            />
          </Field>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-sm text-rose-700">
          {error}
        </p>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" disabled={busy} className={cn(solid, "h-11 px-5 text-ui")}>
          {busy ? (
            <LoaderCircle aria-hidden className="size-4 animate-spin" />
          ) : (
            <UserPlus aria-hidden className="size-4" />
          )}
          Make the account
        </button>
        <p className="text-caption text-faint">
          {Number(credits) > 0
            ? `${num(Number(credits) || 0)} credits is about ${minutes(Number(credits) || 0)} of video in one language.`
            : "Nothing is emailed: you send the sign-in yourself."}
        </p>
      </div>
    </form>
  );
}

// ---------- one account ----------

function Avatar({ u }: { u: AdminUser }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-9 flex-none place-items-center rounded-full text-sm font-semibold uppercase",
        u.role === "admin" ? "bg-charcoal text-white" : "bg-sunken text-ink-soft",
        u.disabled && "opacity-50",
      )}
    >
      {displayName(u).slice(0, 1)}
    </span>
  );
}

/** A number in the row: its own column on wide screens, "label value" on small ones. */
function Cell({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-sm text-ink", className)}>
      <span className="text-faint lg:hidden">{label} </span>
      {children}
    </p>
  );
}

function AccountRow({
  u,
  plans,
  self,
  open,
  onToggle,
  reload,
}: {
  u: AdminUser;
  plans: AdminPlans | null;
  self: boolean;
  open: boolean;
  onToggle: () => void;
  reload: () => Promise<void>;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className={cn(
          "grid w-full grid-cols-[minmax(0,1fr)_20px] items-center gap-x-4 gap-y-2.5 px-5 py-4 text-left transition-colors hover:bg-sunken/50 sm:px-6",
          COLS,
          open && "bg-sunken/50",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <Avatar u={u} />
          <div className="min-w-0">
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <span className={cn("truncate font-medium", u.disabled ? "text-muted" : "text-ink")}>
                {displayName(u)}
              </span>
              {self ? <Tag tone="violet">You</Tag> : null}
              {u.role === "admin" ? <Tag tone="ink">Admin</Tag> : null}
              {u.plan && u.role !== "admin" ? <Tag tone="violet">{u.plan.name}</Tag> : null}
              {u.endedPlan ? <Tag tone="rose">{u.endedPlan.name} ended</Tag> : null}
              {u.label ? <Tag>{u.label}</Tag> : null}
              {u.disabled ? <Tag tone="rose">Disabled</Tag> : null}
            </div>
            <p className="truncate text-sm text-muted">{u.email}</p>
          </div>
        </div>

        <div className="col-span-2 flex flex-wrap gap-x-5 gap-y-1 pl-12 lg:contents">
          <Cell label="Credits" className="tabular-nums">
            {num(u.balance)}
          </Cell>
          <Cell label="Dubs" className="tabular-nums">
            {num(u.jobs)}
          </Cell>
          <Cell label="Dubbed" className="tabular-nums">
            {minutes(u.secondsDubbed)}
          </Cell>
          <Cell label="At once" className="tabular-nums">
            {u.maxActiveJobs}
          </Cell>
          <Cell label="Last sign-in" className={u.lastLoginAt ? "text-ink-soft" : "text-faint"}>
            {when(u.lastLoginAt)}
          </Cell>
        </div>

        <ChevronDown
          aria-hidden
          className={cn(
            "col-start-2 row-start-1 size-4 text-faint transition-transform lg:col-start-auto lg:row-start-auto",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? <Manage u={u} plans={plans} self={self} reload={reload} /> : null}
    </li>
  );
}

function Manage({
  u,
  plans,
  self,
  reload,
}: {
  u: AdminUser;
  plans: AdminPlans | null;
  self: boolean;
  reload: () => Promise<void>;
}) {
  const [note, setNote] = useState<Handover | null>(null);
  return (
    <div className="border-t border-ink/[0.06] bg-sunken/50 px-3 pt-3 pb-4 sm:px-6 sm:pb-6">
      {plans && hasPlan(u) ? <PlanPanel u={u} plans={plans} reload={reload} /> : null}
      <div className="grid gap-3 lg:grid-cols-3">
        <CreditsPanel u={u} reload={reload} />
        {/* a new plan can change "at once": start the form again, so Save does not put the old number back */}
        <DetailsPanel key={`${u.plan?.id} ${u.plan?.endsAt}`} u={u} reload={reload} />
        <AccessPanel u={u} self={self} reload={reload} onHandover={setNote} />
      </div>
      {note ? <HandoverCard note={note} onClose={() => setNote(null)} className="mt-3" /> : null}
    </div>
  );
}

// ---------- credits ----------

const PRESETS = [60, 300, 600, 1800];

function CreditsPanel({ u, reload }: { u: AdminUser; reload: () => Promise<void> }) {
  const [mode, setMode] = useState<"give" | "take">("give");
  const [amount, setAmount] = useState("60");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const n = Number(amount.trim());
    if (!Number.isInteger(n) || n <= 0 || n > MAX_CREDITS)
      return setResult({ ok: false, text: "Enter a whole number of credits, 1 or more." });
    if (mode === "take" && n > u.balance)
      return setResult({
        ok: false,
        text: u.balance
          ? `They have ${num(u.balance)} credits, so you can take back at most ${num(u.balance)}.`
          : "They have no credits to take back.",
      });
    setBusy(true);
    setResult(null);
    try {
      const r = await adminAddCredits(u.id, mode === "give" ? n : -n, note.trim() || "Admin page");
      setResult({
        ok: true,
        text: `${mode === "give" ? "Gave" : "Took back"} ${num(n)}. New balance: ${num(r.balance)}.`,
      });
      setNote("");
      await reload();
    } catch (err) {
      setResult({ ok: false, text: errorText(err, "The credits could not be changed.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel
      title="Credits"
      aside={<span className="font-mono text-sm text-ink tabular-nums">{num(u.balance)} left</span>}
    >
      <form onSubmit={submit}>
        <Segmented
          label="Give or take back"
          value={mode}
          onChange={(m) => {
            setMode(m);
            setResult(null);
          }}
          options={[
            { value: "give", label: "Give" },
            { value: "take", label: "Take back" },
          ]}
        />
        <div className="mt-3 grid grid-cols-[88px_minmax(0,1fr)] gap-2">
          <input
            inputMode="numeric"
            aria-label="Credits"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={cn(field, "font-mono tabular-nums")}
          />
          <input
            aria-label="Note"
            value={note}
            maxLength={200}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Note, optional"
            className={field}
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setAmount(String(p))}
              className={cn(
                "h-7 rounded-full px-2.5 font-mono text-[12px] tabular-nums transition-colors",
                amount === String(p) ? "bg-charcoal text-white" : "bg-sunken text-muted hover:text-ink",
              )}
            >
              {num(p)}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={busy} className={solid}>
            {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            {mode === "give" ? "Give credits" : "Take back"}
          </button>
          <span className="text-caption text-faint">60 is one minute of video in one language.</span>
        </div>
        <ResultLine result={result} />
      </form>
    </Panel>
  );
}

// ---------- name, label, dubs at once ----------

function DetailsPanel({ u, reload }: { u: AdminUser; reload: () => Promise<void> }) {
  const [name, setName] = useState(u.name ?? "");
  const [label, setLabel] = useState(u.label ?? "");
  const [maxJobs, setMaxJobs] = useState(String(u.maxActiveJobs));
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const change: UserChange = {};
  if (name.trim() !== (u.name ?? "")) change.name = name.trim() || null;
  if (label.trim() !== (u.label ?? "")) change.label = label.trim() || null;
  if (maxJobs.trim() !== String(u.maxActiveJobs)) change.maxActiveJobs = Number(maxJobs.trim());
  const dirty = Object.keys(change).length > 0;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const j = change.maxActiveJobs;
    if (j !== undefined && (!Number.isInteger(j) || j < 1 || j > 20))
      return setResult({ ok: false, text: "Dubs at once must be between 1 and 20." });
    setBusy(true);
    setResult(null);
    try {
      await adminUpdateUser(u.id, change);
      setResult({ ok: true, text: "Saved." });
      await reload();
    } catch (err) {
      setResult({ ok: false, text: errorText(err, "The changes could not be saved.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Panel title="Details">
      <form onSubmit={save} className="space-y-3">
        <Field label="Name">
          <input
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            placeholder={u.email.split("@")[0]}
            className={field}
          />
        </Field>
        <div className="grid grid-cols-[minmax(0,1fr)_96px] gap-3">
          <Field label="Label">
            <input
              value={label}
              maxLength={100}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="none"
              className={field}
            />
          </Field>
          <Field label="At once">
            <input
              inputMode="numeric"
              // an ended plan: the account counts as Free, so its own number does nothing
              disabled={Boolean(u.endedPlan)}
              value={maxJobs}
              onChange={(e) => setMaxJobs(e.target.value)}
              className={cn(field, "font-mono tabular-nums")}
            />
          </Field>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <button type="submit" disabled={busy || !dirty} className={solid}>
            {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
            Save
          </button>
          <span className="text-caption text-faint">Account made {day(u.createdAt)}.</span>
        </div>
        <ResultLine result={result} />
      </form>
    </Panel>
  );
}

// ---------- password, sessions, role, disable, delete ----------

function AccessPanel({
  u,
  self,
  reload,
  onHandover,
}: {
  u: AdminUser;
  self: boolean;
  reload: () => Promise<void>;
  onHandover: (n: Handover) => void;
}) {
  const { me } = useSession();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [confirm, setConfirm] = useState<"role" | "delete" | null>(null);

  const run = async (fn: () => Promise<unknown>, done: string, fallback: string) => {
    setBusy(true);
    setResult(null);
    try {
      await fn();
      setConfirm(null);
      setResult(done ? { ok: true, text: done } : null);
      await reload();
    } catch (err) {
      setResult({ ok: false, text: errorText(err, fallback) });
    } finally {
      setBusy(false);
    }
  };

  const resetPassword = () => {
    const password = newPassword();
    void run(
      async () => {
        await adminUpdateUser(u.id, { password });
        onHandover(handover(u.email, password, null, limitsOf(u, me.limits)));
      },
      "New password set. They were signed out everywhere; send them the note below.",
      "The password could not be changed.",
    );
  };

  const makeAdmin = u.role === "user";

  if (self)
    return (
      <Panel title="Access">
        <p className="text-sm leading-relaxed text-muted">
          This is your account. Disabling, deleting, the role and a new password are left out here, so you cannot lock
          yourself out.
        </p>
        <p className="mt-3 text-caption text-faint">Last sign-in {when(u.lastLoginAt)}.</p>
      </Panel>
    );

  return (
    <Panel title="Access">
      {confirm === "delete" ? (
        <div className="rounded-2xl bg-rose-50 p-4 ring-1 ring-rose-200">
          <p className="text-sm font-medium text-rose-800">Delete {u.email}?</p>
          <p className="mt-1 text-sm text-rose-700">
            Their account, {u.jobs === 1 ? "their dub" : `all ${num(u.jobs)} dubs`} and every file go for good. This
            cannot be undone.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => void run(() => adminDeleteUser(u.id), "", "The account could not be deleted.")}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-rose-600 px-4 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50"
            >
              {busy ? (
                <LoaderCircle aria-hidden className="size-4 animate-spin" />
              ) : (
                <Trash2 aria-hidden className="size-4" />
              )}
              Delete account and dubs
            </button>
            <button type="button" className={quiet} onClick={() => setConfirm(null)}>
              Keep it
            </button>
          </div>
        </div>
      ) : confirm === "role" ? (
        <div className="rounded-2xl bg-violet-50 p-4 ring-1 ring-violet-200">
          <p className="text-sm font-medium text-ink">
            {makeAdmin ? `Make ${u.email} an admin?` : `Make ${u.email} a tester?`}
          </p>
          <p className="mt-1 text-sm text-muted">
            {makeAdmin
              ? "They will see this page and can manage every account and credit. They are signed out once."
              : "They lose this page and go back to a normal account. They are signed out once."}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void run(
                  () => adminUpdateUser(u.id, { role: makeAdmin ? "admin" : "user" }),
                  makeAdmin ? "They are an admin now." : "They are a tester now.",
                  "The role could not be changed.",
                )
              }
              className={solid}
            >
              {busy ? <LoaderCircle aria-hidden className="size-4 animate-spin" /> : null}
              {makeAdmin ? "Make admin" : "Make tester"}
            </button>
            <button type="button" className={quiet} onClick={() => setConfirm(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={quiet} disabled={busy} onClick={resetPassword}>
            <KeyRound aria-hidden className="size-4" />
            New password
          </button>
          <button
            type="button"
            className={quiet}
            disabled={busy}
            onClick={() =>
              void run(
                () => adminSignOutEverywhere(u.id),
                "Signed out on every device.",
                "They could not be signed out.",
              )
            }
          >
            <LogOut aria-hidden className="size-4" />
            Sign out everywhere
          </button>
          <button
            type="button"
            className={quiet}
            disabled={busy}
            onClick={() =>
              void run(
                () => adminUpdateUser(u.id, { disabled: !u.disabled }),
                u.disabled
                  ? "Enabled. They can sign in again."
                  : "Disabled. Their sessions ended and sign-in is refused.",
                "The account could not be changed.",
              )
            }
          >
            {u.disabled ? <CircleCheck aria-hidden className="size-4" /> : <Ban aria-hidden className="size-4" />}
            {u.disabled ? "Enable" : "Disable"}
          </button>
          <button type="button" className={quiet} disabled={busy} onClick={() => setConfirm("role")}>
            {makeAdmin ? (
              <ShieldCheck aria-hidden className="size-4" />
            ) : (
              <ShieldMinus aria-hidden className="size-4" />
            )}
            {makeAdmin ? "Make admin" : "Make tester"}
          </button>
          <button
            type="button"
            className={cn(quiet, "text-rose-700")}
            disabled={busy}
            onClick={() => setConfirm("delete")}
          >
            <Trash2 aria-hidden className="size-4" />
            Delete
          </button>
          {busy ? <LoaderCircle aria-label="Working" className="size-4 animate-spin self-center text-muted" /> : null}
        </div>
      )}
      <ResultLine result={result} />
      <p className="mt-3 text-caption text-faint">Last sign-in {when(u.lastLoginAt)}.</p>
    </Panel>
  );
}
